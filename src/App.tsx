import { lazy, Suspense, useState, useEffect, useCallback, useRef } from 'react';
import type { User } from '@supabase/supabase-js';
import { LandingPage } from './components/LandingPage';
import { CheckoutModal } from './components/CheckoutModal';
import { UpsellModal } from './components/UpsellModal';
import { loadStore, saveStore, type KidStackStore, type MasteryGrid } from './lib/storage';
import {
  supabase,
  checkKidStackAccess,
  loadCloudKidStackState,
  loadModuleEntitlements,
  saveCloudKidStackState,
} from './lib/supabase';
import { newEventId, trackInitiateCheckout, trackMemberAppOpen } from './lib/metaPixel';
import { captureAttribution, postCheckoutIntent } from './lib/attribution';
import { ALL_MODULES, hasAllModules, type ModuleKey } from './lib/modules';
import {
  getCheckoutUrlForOffer,
  getOfferLabel,
  getOfferPrice,
  isUpsellOfferEnabled,
  type OfferKey,
} from './lib/offers';

const KidStackApp = lazy(() =>
  import('./components/KidStackApp').then((m) => ({ default: m.KidStackApp }))
);
const LoginPage = lazy(() =>
  import('./components/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const OnboardingScreen = lazy(() =>
  import('./components/OnboardingScreen').then((m) => ({ default: m.OnboardingScreen }))
);

function ViewFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center text-sm text-slate-500">
      Memuat KidStack...
    </div>
  );
}

export function App() {
  const [view, setView] = useState<'landing' | 'login' | 'app'>('landing');
  const [store, setStore] = useState<KidStackStore>(() => loadStore());
  const [showCheckout, setShowCheckout] = useState<boolean>(false);
  const [checkoutOffer, setCheckoutOffer] = useState<OfferKey>('front');
  const [showUpsell, setShowUpsell] = useState<boolean>(false);

  const [user, setUser] = useState<User | null>(null);
  const [hasAccess, setHasAccess] = useState<boolean>(false);
  const [modules, setModules] = useState<ModuleKey[]>([]);
  const [checkingAccess, setCheckingAccess] = useState<boolean>(false);
  const [cloudHydrated, setCloudHydrated] = useState<boolean>(false);
  const hydratedUserIdRef = useRef<string | null>(null);
  const viewedMemberAppRef = useRef<boolean>(false);

  const verifyEntitlementAndSync = useCallback(async (currentUser: User | null, forceHydrate = false) => {
    if (!currentUser) {
      setHasAccess(false);
      setModules([]);
      setCloudHydrated(false);
      hydratedUserIdRef.current = null;
      return false;
    }

    setCheckingAccess(true);
    const identifier = currentUser.email || currentUser.phone || '';
    const allowed = await checkKidStackAccess(identifier);
    const unlocked = allowed ? await loadModuleEntitlements(identifier) : [];
    setHasAccess(allowed);
    setModules(unlocked.length > 0 ? unlocked : allowed ? [...ALL_MODULES] : []);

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
        setModules([]);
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

  useEffect(() => {
    saveStore(store);
    if (user && hasAccess && cloudHydrated) {
      saveCloudKidStackState(user.id, store).catch(() => {});
    }
  }, [store, user, hasAccess, cloudHydrated]);

  const handleOpenCheckout = (offer: OfferKey = 'front') => {
    const url = getCheckoutUrlForOffer(offer);
    if (url) {
      trackInitiateCheckout(newEventId('ic'), {
        value: getOfferPrice(offer),
        content_name: getOfferLabel(offer),
        content_ids: [offer],
      });
      void postCheckoutIntent(user?.email ?? null, offer);
    }
    setCheckoutOffer(offer);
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
    setModules([]);
    setCloudHydrated(false);
    hydratedUserIdRef.current = null;
    viewedMemberAppRef.current = false;
    setView('login');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const afterPayment = async () => {
    if (user) {
      const allowed = await verifyEntitlementAndSync(user, true);
      if (allowed) {
        setView('app');
        const unlocked = await loadModuleEntitlements(user.email || user.phone || '');
        if (isUpsellOfferEnabled() && !hasAllModules(unlocked)) {
          setShowUpsell(true);
        }
        return;
      }
    }
    setView('login');
  };

  const checkoutUi = (
    <>
      <CheckoutModal
        open={showCheckout}
        offer={checkoutOffer}
        prefillEmail={user?.email ?? null}
        onClose={() => setShowCheckout(false)}
        onAfterPayment={() => {
          void afterPayment();
        }}
      />
      <UpsellModal
        open={showUpsell}
        onSkip={() => setShowUpsell(false)}
        onAccept={() => {
          setShowUpsell(false);
          handleOpenCheckout('upsell');
        }}
      />
    </>
  );

  if (view === 'app' && user && hasAccess) {
    if (!store.onboardingCompleted) {
      const firstProfile = store.profiles[0];
      return (
        <Suspense fallback={<ViewFallback />}>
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
        </Suspense>
      );
    }

    return (
      <Suspense fallback={<ViewFallback />}>
        <KidStackApp
          store={store}
          onUpdateStore={setStore}
          userEmail={user.email ?? user.phone ?? null}
          unlockedModules={modules}
          onOpenCheckout={handleOpenCheckout}
          onSignOut={handleSignOut}
          onBackToLanding={() => {
            setView('landing');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
        {checkoutUi}
      </Suspense>
    );
  }

  if (view === 'login') {
    return (
      <Suspense fallback={<ViewFallback />}>
        <LoginPage
          userEmail={user?.email ?? null}
          userPhone={user?.phone ?? null}
          hasAccess={hasAccess}
          checkingAccess={checkingAccess}
          onBackToLanding={() => {
            setView('landing');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenCheckout={() => handleOpenCheckout('front')}
          onRecheckAccess={async () => {
            const allowed = await verifyEntitlementAndSync(user, true);
            if (allowed) {
              setView('app');
            }
          }}
          onSignOut={handleSignOut}
        />
        {checkoutUi}
      </Suspense>
    );
  }

  return (
    <>
      <LandingPage
        isLoggedIn={Boolean(user && hasAccess)}
        onOpenLogin={handleOpenLogin}
        onOpenCheckout={(offer) => handleOpenCheckout(offer ?? 'front')}
        onOpenFullApp={handleOpenFullApp}
      />
      {checkoutUi}
    </>
  );
}

export default App;
