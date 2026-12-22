import { useState, type ReactNode } from 'react';
import { Menu, X } from 'lucide-react';
import type { User } from 'firebase/auth';
import type { PageRoute, SiteConfig } from '../types';

interface LayoutProps {
  route: PageRoute;
  onNavigate: (route: PageRoute) => void;
  onOpenJoin: () => void;
  onOpenSubmissions: () => void;
  siteConfig: SiteConfig;
  user: User | null;
  isAdmin: boolean;
  children: ReactNode;
}

const NAV_LINKS: { route: PageRoute; label: string }[] = [
  { route: 'home', label: 'Home' },
  { route: 'events', label: 'Events' },
  { route: 'gallery', label: 'Gallery' },
  { route: 'leadership', label: 'Leadership' },
  { route: 'opportunities', label: 'Opportunities' },
  { route: 'contact', label: 'Contact' },
];

function FalconEmblem() {
  return (
    <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-navy-900 border-2 border-gold-500 shrink-0" aria-hidden="true">
      <svg viewBox="0 0 24 24" className="w-5 h-5 fill-none stroke-gold-500" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 17l7-5 2 3 7-8" />
        <path d="M16 7h4v4" />
        <path d="M7 19h10" />
      </svg>
    </span>
  );
}

export function Layout({
  route,
  onNavigate,
  onOpenJoin,
  onOpenSubmissions,
  siteConfig,
  user,
  isAdmin,
  children,
}: LayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navigateAndClose = (target: PageRoute) => {
    setMobileOpen(false);
    onNavigate(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const whatsappClean = siteConfig.officialWhatsapp.replace(/[^\d]/g, '');
  const hasRealWhatsapp = whatsappClean.length >= 10 && whatsappClean !== '254700000000';

  return (
    <div className="min-h-screen flex flex-col bg-white text-ink-700">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-white border-b border-paper-200">
        <div className="max-w-7xl mx-auto px-5 lg:px-8 h-16 flex items-center justify-between gap-6">
          {/* Zone 1: Single-line brand wordmark with Falcon emblem */}
          <button
            type="button"
            onClick={() => navigateAndClose('home')}
            className="inline-flex items-center gap-2.5 font-display text-lg font-extrabold tracking-tight text-navy-900 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-civic-800 focus-visible:outline-offset-4"
          >
            <FalconEmblem />
            <span>Falcon Pacific</span>
          </button>

          {/* Zone 2: Exact 7 requested single-line navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-5 text-[13px] font-semibold text-ink-700"
          >
            {NAV_LINKS.map((item) => {
              const active = route === item.route;
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => navigateAndClose(item.route)}
                  className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-civic-800 ${
                    active
                      ? 'text-civic-800'
                      : 'text-ink-700 hover:text-civic-800'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute left-0 right-0 -bottom-0.5 h-0.5 bg-civic-800 rounded-full" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action (+ mobile menu trigger) */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenJoin}
              className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 rounded-md text-sm font-bold bg-civic-800 text-white hover:bg-civic-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-civic-800"
            >
              Join Us
            </button>
            <button
              type="button"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              onClick={() => setMobileOpen((prev) => !prev)}
              className="lg:hidden inline-flex items-center justify-center w-11 h-11 text-navy-900 hover:bg-paper-50 transition-colors cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden bg-white border-t border-paper-200 px-6 py-5 space-y-1">
            {NAV_LINKS.map((item) => {
              const active = route === item.route;
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => navigateAndClose(item.route)}
                  className={`block w-full text-left py-2.5 text-sm font-semibold border-b border-paper-100 cursor-pointer ${
                    active ? 'text-civic-800' : 'text-ink-700'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <div className="pt-4 flex flex-col gap-3">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenJoin();
                }}
                className="w-full py-3 px-4 rounded-md text-sm font-bold bg-civic-800 text-white cursor-pointer"
              >
                Join Us
              </button>
              <button
                type="button"
                onClick={() => navigateAndClose('admin')}
                className="w-full py-2.5 px-4 rounded-md text-sm font-semibold border border-paper-300 text-navy-900 cursor-pointer"
              >
                {isAdmin ? 'Admin Dashboard' : 'Admin Portal'}
              </button>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      {/* Brand Navy Footer (#0a1429) */}
      <footer className="bg-navy-950 text-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-white/15">
            <div className="md:col-span-5 space-y-3.5">
              <div className="inline-flex items-center gap-2.5">
                <FalconEmblem />
                <p className="font-display text-lg font-extrabold text-white tracking-tight">
                  {siteConfig.organizationName}
                </p>
              </div>
              <p className="text-sm text-slate-300 leading-relaxed max-w-md">
                {siteConfig.tagline}
              </p>
              <p className="text-xs text-slate-400">
                {siteConfig.officeLocation}
              </p>
            </div>

            <div className="md:col-span-3 space-y-3">
              <h2 className="text-xs font-bold tracking-wider text-gold-500">
                Navigate
              </h2>
              <ul className="space-y-2 text-sm">
                {NAV_LINKS.map((item) => (
                  <li key={item.route}>
                    <button type="button" onClick={() => navigateAndClose(item.route)} className="text-slate-300 hover:text-white transition-colors cursor-pointer">
                      {item.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-4 space-y-3">
              <h2 className="text-xs font-bold tracking-wider text-gold-500">
                Official Channels
              </h2>
              <div className="space-y-2 text-sm text-slate-300">
                <p>{siteConfig.officialEmail}</p>
                <p>Phone: {siteConfig.officialPhone}</p>
                {hasRealWhatsapp ? (
                  <a
                    href={`https://wa.me/${whatsappClean}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-block underline underline-offset-4 text-white hover:text-gold-500"
                  >
                    Message on WhatsApp
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => navigateAndClose('contact')}
                    className="underline underline-offset-4 text-slate-300 hover:text-white cursor-pointer"
                  >
                    Contact &amp; WhatsApp Desk
                  </button>
                )}
              </div>
              <div className="pt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-400">
                {user && (
                  <button
                    type="button"
                    onClick={onOpenSubmissions}
                    className="hover:text-white underline underline-offset-4 cursor-pointer"
                  >
                    My Submissions
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => navigateAndClose('admin')}
                  className="hover:text-gold-500 underline underline-offset-4 cursor-pointer"
                >
                  {isAdmin ? 'Admin Dashboard' : 'Admin Portal'}
                </button>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-400">
            <p>© {new Date().getFullYear()} Falcon Pacific Migori County Youth Movement. All rights reserved.</p>
            <p>{siteConfig.languageNote}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
