import { useState, useEffect, useCallback } from 'react';
import type { User } from '@supabase/supabase-js';
import { LandingPage } from './components/LandingPage';
import { KidStackApp } from './components/KidStackApp';
import { AuthGateModal } from './components/AuthGateModal';
import { loadStore, saveStore, type KidStackStore, type MasteryGrid } from './lib/storage';
import {
  supabase,
  isSupabaseConfigured,
  checkKidStackAccess,
  loadCloudKidStackState,
  saveCloudKidStackState,
} from './lib/supabase';

export function App() {
  const [view, setView] = useState<'landing' | 'app'>('landing');
  const [store, setStore] = useState<KidStackStore>(() => loadStore());

  // Supabase Auth & Entitlement state
  const [user, setUser] = useState<User | null>(null);
  const [hasAccess, setHasAccess] = useState<boolean>(() => !isSupabaseConfigured());
  const [checkingAccess, setCheckingAccess] = useState<boolean>(false);
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [cloudHydrated, setCloudHydrated] = useState<boolean>(false);

  const verifyEntitlementAndSync = useCallback(async (currentUser: User | null) => {
    if (!isSupabaseConfigured()) {
      setHasAccess(true);
      return true;
    }
    if (!currentUser?.email) {
      setHasAccess(false);
      setCloudHydrated(false);
      return false;
    }

    setCheckingAccess(true);
    const allowed = await checkKidStackAccess(currentUser.email);
    setHasAccess(allowed);

    if (allowed) {
      const cloud = await loadCloudKidStackState(currentUser.id);
      if (cloud) {
        setStore(cloud);
      }
      setCloudHydrated(true);
    }
    setCheckingAccess(false);
    return allowed;
  }, []);

  // Listen to Supabase Auth session (including Magic Link redirect)
  useEffect(() => {
    if (!supabase) return;

    supabase.auth.getSession().then(({ data }) => {
      const u = data.session?.user ?? null;
      setUser(u);
      if (u) {
        verifyEntitlementAndSync(u).then((allowed) => {
          if (allowed) setView('app');
        });
      }
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      const u = session?.user ?? null;
      setUser(u);
      if (u) {
        verifyEntitlementAndSync(u).then((allowed) => {
          if (allowed) {
            setShowAuthModal(false);
            setView('app');
          } else {
            setShowAuthModal(true);
          }
        });
      } else {
        setHasAccess(false);
        setCloudHydrated(false);
        setView('landing');
      }
    });

    return () => {
      sub.subscription.unsubscribe();
    };
  }, [verifyEntitlementAndSync]);

  // Persist locally & sync to Supabase cloud when authorized
  useEffect(() => {
    saveStore(store);
    if (user && hasAccess && cloudHydrated) {
      saveCloudKidStackState(user.id, store).catch(() => {});
    }
  }, [store, user, hasAccess, cloudHydrated]);

  const handleOpenFullApp = (grade?: number, demoGrid?: MasteryGrid) => {
    if (grade || demoGrid) {
      setStore((prev) => {
        const updatedProfiles = prev.profiles.map((p) => {
          if (p.id !== prev.activeProfileId) return p;
          return {
            ...p,
            grade: grade ?? p.grade,
            day0Grid: demoGrid ? demoGrid : p.day0Grid,
            currentGrid: demoGrid ? demoGrid : p.currentGrid,
          };
        });
        return { ...prev, profiles: updatedProfiles };
      });
    }

    if (isSupabaseConfigured() && (!user || !hasAccess)) {
      setShowAuthModal(true);
      return;
    }

    setView('app');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSignOut = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
    setHasAccess(false);
    setShowAuthModal(false);
    setView('landing');
  };

  return (
    <>
      {view === 'app' && (!isSupabaseConfigured() || hasAccess) ? (
        <KidStackApp
          store={store}
          onUpdateStore={setStore}
          userEmail={user?.email ?? null}
          onSignOut={user ? handleSignOut : undefined}
          onBackToLanding={() => {
            setView('landing');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      ) : (
        <LandingPage onOpenFullApp={handleOpenFullApp} />
      )}

      <AuthGateModal
        open={showAuthModal}
        userEmail={user?.email ?? null}
        hasAccess={hasAccess}
        checkingAccess={checkingAccess}
        onClose={() => setShowAuthModal(false)}
        onRecheckAccess={async () => {
          const allowed = await verifyEntitlementAndSync(user);
          if (allowed) {
            setShowAuthModal(false);
            setView('app');
          }
        }}
        onSignOut={handleSignOut}
      />
    </>
  );
}

export default App;
