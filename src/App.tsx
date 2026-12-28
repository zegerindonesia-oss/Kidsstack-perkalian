import { useState, useEffect, useCallback, useRef } from 'react';
import type { User } from '@supabase/supabase-js';
import { LandingPage } from './components/LandingPage';
import { KidStackApp } from './components/KidStackApp';
import { LoginPage } from './components/LoginPage';
import { CheckoutModal } from './components/CheckoutModal';
import { OnboardingScreen } from './components/OnboardingScreen';
import { loadStore, saveStore, type KidStackStore, type MasteryGrid } from './lib/storage';
import {
  supabase,
  checkKidStackAccess,
  loadCloudKidStackState,
  saveCloudKidStackState,
  getMayarCheckoutUrl,
} from './lib/supabase';
import { newEventId, trackInitiateCheckout, trackMemberAppOpen } from './lib/metaPixel';
import { captureAttribution, postCheckoutIntent } from './lib/attribution';

export function App() {
  const [view, setView] = useState<'landing' | 'login' | 'app'>('landing');
  const [store, setStore] = useState<KidStackStore>(() => loadStore());
  const [showCheckout, setShowCheckout] = useState<boolean>(false);

  // Strict SaaS Auth & Entitlement state
  const [user, setUser] = useState<User | null>(null);
  const [hasAccess, setHasAccess] = useState<boolean>(false);
  const [checkingAccess, setCheckingAccess] = useState<boolean>(false);
  const [cloudHydrated, setCloudHydrated] = useState<boolean>(false);
  const hydratedUserIdRef = useRef<string | null>(null);
  const viewedMemberAppRef = useRef<boolean>(false);

  const verifyEntitlementAndSync = useCallback(async (currentUser: User | null, forceHydrate = false) => {
    if (!currentUser) {
      setHasAccess(false);
      setCloudHydrated(false);
      hydratedUserIdRef.current = null;
      return false;
    }

    setCheckingAccess(true);
    const identifier = currentUser.email || currentUser.phone || '';
    const allowed = await checkKidStackAccess(identifier);
    setHasAccess(allowed);

    // Only hydrate from cloud once per user session (never overwrite active edits on TOKEN_REFRESHED)
    if (allowed && (forceHydrate || hydratedUserIdRef.current !== currentUser.id)) {
      const cloud = await loadCloudKidStackState(currentUser.id);
      if (cloud) {
        setStore(cloud);
      }
      hydratedUserIdRef.current = currentUser.id;
      setCloudHydrated(true);
    }
    setCheckingAccess(false);
    return allowed;
  }, []);

  useEffect(() => {
    captureAttribution();
  }, []);

  useEffect(() => {
    if (!supabase) return;

    supabase.auth.getSession().then(({ data }) => {
      const u = data.session?.user ?? null;
      setUser(u);
      if (u) {
        verifyEntitlementAndSync(u, true).then((allowed) => {
          if (allowed) setView('app');
        });
      }
    });

    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      const u = session?.user ?? null;
      setUser(u);
      if (event === 'SIGNED_OUT' || !u) {
        setHasAccess(false);
        setCloudHydrated(false);
        hydratedUserIdRef.current = null;
        if (event === 'SIGNED_OUT') setView('login');
        return;
      }

      if (event === 'SIGNED_IN') {
        verifyEntitlementAndSync(u, false).then((allowed) => {
          if (allowed) setView('app');
          else setView('login');
        });
      }
    });

    return () => {
      sub.subscription.unsubscribe();
    };
  }, [verifyEntitlementAndSync]);

  // Persist locally & sync to Supabase cloud whenever store changes
  useEffect(() => {
    saveStore(store);
    if (user && hasAccess && cloudHydrated) {
      saveCloudKidStackState(user.id, store).catch(() => {});
    }
  }, [store, user, hasAccess, cloudHydrated]);

  const handleOpenCheckout = () => {
    if (getMayarCheckoutUrl()) {
      trackInitiateCheckout(newEventId('ic'));
      void postCheckoutIntent(user?.email ?? null);
    }
    setShowCheckout(true);
  };

  useEffect(() => {
    if (view === 'app' && user && hasAccess && !viewedMemberAppRef.current) {
      viewedMemberAppRef.current = true;
      trackMemberAppOpen();
    }
  }, [view, user, hasAccess]);

  const handleOpenLogin = () => {
    if (user && hasAccess) {
      setView('app');
    } else {
      setView('login');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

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

    if (!user || !hasAccess) {
      setView('login');
      window.scrollTo({ top: 0, behavior: 'smooth' });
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
    setCloudHydrated(false);
    hydratedUserIdRef.current = null;
    viewedMemberAppRef.current = false;
    setView('login');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (view === 'app' && user && hasAccess) {
    if (!store.onboardingCompleted) {
      const firstProfile = store.profiles[0];
      return (
        <OnboardingScreen
          initialParentName={store.parentName}
          initialChildName={firstProfile?.name}
          initialGrade={firstProfile?.grade}
          userEmail={user.email ?? null}
          onComplete={({ parentName, childName, grade, age, goal, avatarColor }) => {
            setStore((prev) => {
              const updatedProfiles = prev.profiles.map((p, idx) =>
                idx === 0
                  ? { ...p, name: childName, grade, age, goal, avatarColor }
                  : p
              );
              return {
                ...prev,
                parentName,
                onboardingCompleted: true,
                profiles: updatedProfiles,
              };
            });
          }}
        />
      );
    }

    return (
      <KidStackApp
        store={store}
        onUpdateStore={setStore}
        userEmail={user.email ?? user.phone ?? null}
        onSignOut={handleSignOut}
        onBackToLanding={() => {
          setView('landing');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    );
  }

  if (view === 'login') {
    return (
      <>
        <LoginPage
          userEmail={user?.email ?? null}
          userPhone={user?.phone ?? null}
          hasAccess={hasAccess}
          checkingAccess={checkingAccess}
          onBackToLanding={() => {
            setView('landing');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenCheckout={handleOpenCheckout}
          onRecheckAccess={async () => {
            const allowed = await verifyEntitlementAndSync(user, true);
            if (allowed) {
              setView('app');
            }
          }}
          onSignOut={handleSignOut}
        />
        <CheckoutModal
          open={showCheckout}
          prefillEmail={user?.email ?? null}
          onClose={() => setShowCheckout(false)}
          onAfterPayment={async () => {
            if (user) {
              const allowed = await verifyEntitlementAndSync(user, true);
              if (allowed) setView('app');
            } else {
              setView('login');
            }
          }}
        />
      </>
    );
  }

  return (
    <>
      <LandingPage
        isLoggedIn={Boolean(user && hasAccess)}
        onOpenLogin={handleOpenLogin}
        onOpenCheckout={handleOpenCheckout}
        onOpenFullApp={handleOpenFullApp}
      />
      <CheckoutModal
        open={showCheckout}
        prefillEmail={user?.email ?? null}
        onClose={() => setShowCheckout(false)}
        onAfterPayment={async () => {
          if (user) {
            const allowed = await verifyEntitlementAndSync(user, true);
            if (allowed) {
              setView('app');
              return;
            }
          }
          setView('login');
        }}
      />
    </>
  );
}

export default App;
