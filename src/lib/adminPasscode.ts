import type { User } from 'firebase/auth';

export interface PasscodeStatus {
  envConfigured: boolean;
  needsClaim: boolean;
}

async function authHeaders(user: User): Promise<Record<string, string>> {
  const token = await user.getIdToken();
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
}

export async function fetchPasscodeStatus(user: User): Promise<PasscodeStatus> {
  const res = await fetch('/api/admin/passcode/status', {
    headers: await authHeaders(user),
  });
  const body = (await res.json()) as Partial<PasscodeStatus> & { error?: string };
  if (!res.ok) {
    throw new Error(body.error || 'Could not check admin passcode status.');
  }
  return {
    envConfigured: Boolean(body.envConfigured),
    needsClaim: Boolean(body.needsClaim),
  };
}

export async function claimAdminPasscode(user: User, passcode: string): Promise<string> {
  const res = await fetch('/api/admin/passcode/claim', {
    method: 'POST',
    headers: await authHeaders(user),
    body: JSON.stringify({ passcode }),
  });
  const body = (await res.json()) as { unlockToken?: string; error?: string };
  if (!res.ok || !body.unlockToken) {
    throw new Error(body.error || 'Could not set admin passcode.');
  }
  return body.unlockToken;
}

export async function verifyAdminPasscode(user: User, passcode: string): Promise<string> {
  const res = await fetch('/api/admin/passcode/verify', {
    method: 'POST',
    headers: await authHeaders(user),
    body: JSON.stringify({ passcode }),
  });
  const body = (await res.json()) as { unlockToken?: string; error?: string };
  if (!res.ok || !body.unlockToken) {
    throw new Error(body.error || 'Incorrect admin passcode.');
  }
  return body.unlockToken;
}

export async function changeAdminPasscode(
  user: User,
  currentPasscode: string,
  newPasscode: string,
): Promise<string> {
  const res = await fetch('/api/admin/passcode/change', {
    method: 'POST',
    headers: await authHeaders(user),
    body: JSON.stringify({ currentPasscode, newPasscode }),
  });
  const body = (await res.json()) as { unlockToken?: string; error?: string };
  if (!res.ok || !body.unlockToken) {
    throw new Error(body.error || 'Could not update admin passcode.');
  }
  return body.unlockToken;
}
