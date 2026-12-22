import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Layout } from './components/Layout';
import { HomeAboutRegistrationPage } from './components/HomeAboutRegistrationPage';
import { LeadershipPage } from './components/LeadershipPage';
import { GalleryPage } from './components/GalleryPage';
import { OpportunitiesPage } from './components/OpportunitiesPage';
import { EventsPage } from './components/EventsPage';
import { ContactPartnersPage } from './components/ContactPartnersPage';
import { FormsModal, type ModalState } from './components/FormsModal';
import { AdminDashboard } from './components/AdminDashboard';
import {
  DEFAULT_ANNOUNCEMENTS,
  DEFAULT_EVENTS,
  DEFAULT_LEADERSHIP,
  DEFAULT_OPPORTUNITIES,
  DEFAULT_PARTNERS,
  DEFAULT_PROGRAMMES,
  DEFAULT_PROJECTS,
  DEFAULT_SITE_CONFIG,
} from './data/defaultContent';
import { auth, testConnection } from './lib/firebase';
import { checkIsAdmin, loadPublicBundle, type PublicBundle } from './lib/firestoreService';
import type { PageRoute } from './types';

function readRouteFromHash(): PageRoute {
  const hash = window.location.hash.replace('#', '').toLowerCase();
  if (!hash || hash === 'home' || hash === 'about') return 'home';
  const valid: PageRoute[] = [
    'events',
    'gallery',
    'leadership',
    'opportunities',
    'contact',
    'admin',
  ];
  return valid.includes(hash as PageRoute) ? (hash as PageRoute) : 'home';
}

const INITIAL_BUNDLE: PublicBundle = {
  siteConfig: DEFAULT_SITE_CONFIG,
  programmes: DEFAULT_PROGRAMMES,
  projects: DEFAULT_PROJECTS,
  opportunities: DEFAULT_OPPORTUNITIES,
  events: DEFAULT_EVENTS,
  announcements: DEFAULT_ANNOUNCEMENTS,
  leadership: DEFAULT_LEADERSHIP,
  partners: DEFAULT_PARTNERS,
  isFromDatabase: false,
};

export default function App() {
  const [route, setRoute] = useState<PageRoute>(readRouteFromHash);
  const [bundle, setBundle] = useState<PublicBundle>(INITIAL_BUNDLE);
  const [modal, setModal] = useState<ModalState>({ type: 'none' });
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authReady, setAuthReady] = useState(false);

  const navigate = useCallback((next: PageRoute) => {
    const normalized = next === 'about' ? 'home' : next;
    setRoute(normalized);
    window.location.hash = normalized === 'home' ? '' : normalized;
  }, []);

  const refreshPublicBundle = useCallback(async () => {
    const next = await loadPublicBundle();
    setBundle(next);
  }, []);

  useEffect(() => {
    testConnection();
    refreshPublicBundle();

    const onHashChange = () => setRoute(readRouteFromHash());
    window.addEventListener('hashchange', onHashChange);

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const admin = await checkIsAdmin(
          currentUser.uid,
          currentUser.email,
          currentUser.emailVerified,
        );
        setIsAdmin(admin);
      } else {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });

    return () => {
      window.removeEventListener('hashchange', onHashChange);
      unsubscribe();
    };
  }, [refreshPublicBundle]);

  if (route === 'admin') {
    return (
      <ErrorBoundary>
        <AdminDashboard
          user={user}
          isAdmin={isAdmin}
          authReady={authReady}
          onExit={() => navigate('home')}
          onPublicDataChanged={refreshPublicBundle}
        />
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <Layout
        route={route}
        onNavigate={navigate}
        onOpenJoin={() => {
          if (route === 'home' || route === 'about') {
            document
              .getElementById('member-registration')
              ?.scrollIntoView({ behavior: 'smooth' });
          } else {
            setModal({ type: 'join' });
          }
        }}
        onOpenSubmissions={() => setModal({ type: 'mySubmissions' })}
        siteConfig={bundle.siteConfig}
        user={user}
        isAdmin={isAdmin}
      >
        {(route === 'home' || route === 'about') && (
          <HomeAboutRegistrationPage
            siteConfig={bundle.siteConfig}
            user={user}
          />
        )}
        {route === 'events' && (
          <EventsPage
            events={bundle.events}
            announcements={bundle.announcements}
            onRegister={(event) => setModal({ type: 'rsvpEvent', event })}
          />
        )}
        {route === 'gallery' && <GalleryPage items={bundle.projects} />}
        {route === 'leadership' && (
          <LeadershipPage
            leadership={bundle.leadership}
            onOpenJoin={() => setModal({ type: 'join' })}
          />
        )}
        {route === 'opportunities' && (
          <OpportunitiesPage
            opportunities={bundle.opportunities}
            onApply={(opportunity) => setModal({ type: 'applyOpportunity', opportunity })}
            onSubmitNew={() => setModal({ type: 'submitOpportunity' })}
          />
        )}
        {route === 'contact' && (
          <ContactPartnersPage
            siteConfig={bundle.siteConfig}
            partners={bundle.partners}
            user={user}
          />
        )}
      </Layout>

      <FormsModal
        modal={modal}
        user={user}
        onClose={() => setModal({ type: 'none' })}
      />
    </ErrorBoundary>
  );
}
