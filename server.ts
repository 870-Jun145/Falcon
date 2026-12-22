import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type Request, type Response } from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface FirebaseWebConfig {
  projectId: string;
  apiKey: string;
  firestoreDatabaseId: string;
}

const configPath = path.resolve(__dirname, 'firebase-applet-config.json');
const firebaseConfig: FirebaseWebConfig = JSON.parse(
  fs.readFileSync(configPath, 'utf-8'),
);

const BOOTSTRAPPED_ADMIN_EMAIL = 'bajonbrown@gmail.com';
const TOKEN_TTL_MS = 8 * 60 * 60 * 1000;
const TOKEN_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length > 0
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

interface StoredPasscodeHash {
  salt: string;
  hash: string;
}

// In-memory fallback hash set by first-run admin claim when ADMIN_PASSCODE is unset.
// A configured process.env.ADMIN_PASSCODE always takes precedence over this fallback.
let claimedPasscodeHash: StoredPasscodeHash | null = null;

interface RateLimitEntry {
  count: number;
  resetAt: number;
}
const verifyAttempts = new Map<string, RateLimitEntry>();
const RATE_LIMIT_WINDOW_MS = 5 * 60 * 1000;
const RATE_LIMIT_MAX_ATTEMPTS = 8;

function getEnvPasscode(): string {
  return (process.env.ADMIN_PASSCODE ?? '').trim();
}

function hashPasscode(passcode: string, saltHex?: string): StoredPasscodeHash {
  const salt = saltHex ?? crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(passcode, salt, 64).toString('hex');
  return { salt, hash };
}

function verifyAgainstHash(passcode: string, stored: StoredPasscodeHash): boolean {
  const candidate = crypto.scryptSync(passcode, stored.salt, 64);
  const expected = Buffer.from(stored.hash, 'hex');
  if (candidate.length !== expected.length) return false;
  return crypto.timingSafeEqual(candidate, expected);
}

function verifyAgainstEnvPasscode(passcode: string, envPasscode: string): boolean {
  const candidateDigest = crypto.createHash('sha256').update(passcode).digest();
  const expectedDigest = crypto.createHash('sha256').update(envPasscode).digest();
  return crypto.timingSafeEqual(candidateDigest, expectedDigest);
}

function signUnlockToken(uid: string): string {
  const expiresAt = Date.now() + TOKEN_TTL_MS;
  const payload = Buffer.from(JSON.stringify({ uid, exp: expiresAt })).toString(
    'base64url',
  );
  const signature = crypto
    .createHmac('sha256', TOKEN_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${signature}`;
}

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const existing = verifyAttempts.get(ip);
  if (!existing || now > existing.resetAt) {
    verifyAttempts.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }
  if (existing.count >= RATE_LIMIT_MAX_ATTEMPTS) {
    return false;
  }
  existing.count += 1;
  return true;
}

function clearRateLimit(ip: string): void {
  verifyAttempts.delete(ip);
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (typeof header !== 'string' || !header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  return token.length > 0 ? token : null;
}

interface VerifiedAdmin {
  uid: string;
  email: string;
}

async function verifyFirebaseAdmin(req: Request): Promise<VerifiedAdmin | null> {
  const idToken = extractBearerToken(req);
  if (!idToken) return null;

  try {
    const lookupRes = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(firebaseConfig.apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      },
    );
    if (!lookupRes.ok) return null;
    const lookupData = (await lookupRes.json()) as {
      users?: Array<{
        localId?: string;
        email?: string;
        emailVerified?: boolean;
      }>;
    };
    const user = lookupData.users?.[0];
    if (!user?.localId || !user.email || !user.emailVerified) return null;

    if (user.email === BOOTSTRAPPED_ADMIN_EMAIL) {
      return { uid: user.localId, email: user.email };
    }

    const dbId = firebaseConfig.firestoreDatabaseId || '(default)';
    const adminDocRes = await fetch(
      `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(firebaseConfig.projectId)}/databases/${encodeURIComponent(dbId)}/documents/admins/${encodeURIComponent(user.localId)}`,
      {
        headers: { Authorization: `Bearer ${idToken}` },
      },
    );
    if (adminDocRes.ok) {
      return { uid: user.localId, email: user.email };
    }
    return null;
  } catch {
    return null;
  }
}

function isValidPasscodeInput(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length >= 6 && value.length <= 128;
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '16kb' }));

  app.get('/api/admin/passcode/status', async (req: Request, res: Response) => {
    const admin = await verifyFirebaseAdmin(req);
    if (!admin) {
      res.status(401).json({ error: 'Authorized administrator sign-in required.' });
      return;
    }
    const envConfigured = getEnvPasscode().length > 0;
    res.json({
      envConfigured,
      needsClaim: !envConfigured && claimedPasscodeHash === null,
    });
  });

  app.post('/api/admin/passcode/claim', async (req: Request, res: Response) => {
    const admin = await verifyFirebaseAdmin(req);
    if (!admin) {
      res.status(401).json({ error: 'Authorized administrator sign-in required.' });
      return;
    }
    if (getEnvPasscode().length > 0) {
      res.status(409).json({
        error: 'An admin passcode is already configured via environment secrets.',
      });
      return;
    }
    if (claimedPasscodeHash !== null) {
      res.status(409).json({
        error: 'Admin passcode has already been claimed. Please enter it to unlock.',
      });
      return;
    }
    const passcode = (req.body as { passcode?: unknown } | undefined)?.passcode;
    if (!isValidPasscodeInput(passcode)) {
      res.status(400).json({ error: 'Passcode must be between 6 and 128 characters.' });
      return;
    }
    claimedPasscodeHash = hashPasscode(passcode.trim());
    const unlockToken = signUnlockToken(admin.uid);
    res.json({ ok: true, unlockToken });
  });

  app.post('/api/admin/passcode/verify', async (req: Request, res: Response) => {
    const admin = await verifyFirebaseAdmin(req);
    if (!admin) {
      res.status(401).json({ error: 'Authorized administrator sign-in required.' });
      return;
    }
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(ip)) {
      res.status(429).json({
        error: 'Too many passcode attempts. Please wait a few minutes and try again.',
      });
      return;
    }
    const passcode = (req.body as { passcode?: unknown } | undefined)?.passcode;
    if (typeof passcode !== 'string' || passcode.trim().length === 0 || passcode.length > 128) {
      res.status(400).json({ error: 'Please enter your admin passcode.' });
      return;
    }

    const envPasscode = getEnvPasscode();
    let matched = false;
    if (envPasscode.length > 0) {
      matched = verifyAgainstEnvPasscode(passcode.trim(), envPasscode);
    } else if (claimedPasscodeHash !== null) {
      matched = verifyAgainstHash(passcode.trim(), claimedPasscodeHash);
    } else {
      res.status(409).json({
        error: 'No admin passcode has been set yet. Create one using the setup form.',
      });
      return;
    }

    if (!matched) {
      res.status(403).json({ error: 'Incorrect admin passcode.' });
      return;
    }

    clearRateLimit(ip);
    const unlockToken = signUnlockToken(admin.uid);
    res.json({ ok: true, unlockToken });
  });

  app.post('/api/admin/passcode/change', async (req: Request, res: Response) => {
    const admin = await verifyFirebaseAdmin(req);
    if (!admin) {
      res.status(401).json({ error: 'Authorized administrator sign-in required.' });
      return;
    }
    if (getEnvPasscode().length > 0) {
      res.status(409).json({
        error:
          'ADMIN_PASSCODE is managed in Settings → Secrets. Update the secret there to change it.',
      });
      return;
    }
    if (claimedPasscodeHash === null) {
      res.status(409).json({ error: 'No admin passcode is currently set.' });
      return;
    }
    const body = (req.body as { currentPasscode?: unknown; newPasscode?: unknown } | undefined) ?? {};
    if (typeof body.currentPasscode !== 'string' || !verifyAgainstHash(body.currentPasscode.trim(), claimedPasscodeHash)) {
      res.status(403).json({ error: 'Current passcode is incorrect.' });
      return;
    }
    if (!isValidPasscodeInput(body.newPasscode)) {
      res.status(400).json({ error: 'New passcode must be between 6 and 128 characters.' });
      return;
    }
    claimedPasscodeHash = hashPasscode(body.newPasscode.trim());
    const unlockToken = signUnlockToken(admin.uid);
    res.json({ ok: true, unlockToken });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
