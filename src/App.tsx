import { useState, useEffect } from 'react';
import { LandingPage } from './components/LandingPage';
import { KidStackApp } from './components/KidStackApp';
import { loadStore, saveStore, type KidStackStore, type MasteryGrid } from './lib/storage';

export function App() {
  const [view, setView] = useState<'landing' | 'app'>('landing');
  const [store, setStore] = useState<KidStackStore>(() => loadStore());

  useEffect(() => {
    saveStore(store);
  }, [store]);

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
    setView('app');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (view === 'app') {
    return (
      <KidStackApp
        store={store}
        onUpdateStore={setStore}
        onBackToLanding={() => {
          setView('landing');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    );
  }

  return <LandingPage onOpenFullApp={handleOpenFullApp} />;
}

export default App;
