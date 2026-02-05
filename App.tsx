
import React, { useState, useEffect } from 'react';
import FrontEnd from './components/FrontEnd';
import BackEnd from './components/BackEnd';
import { AppRoute } from './types';
import { Settings, Home } from 'lucide-react';

const App: React.FC = () => {
  const [currentRoute, setCurrentRoute] = useState<AppRoute>(AppRoute.HOME);

  // Simple Hash Routing Simulation
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '');
      if (hash === 'admin') {
        setCurrentRoute(AppRoute.ADMIN);
      } else {
        setCurrentRoute(AppRoute.HOME);
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    handleHashChange(); // Initial check

    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  return (
    <div className="relative">
      {/* Navigation Toggle for Demo (Floating button) */}
      <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-3">
        {currentRoute === AppRoute.HOME ? (
          <button
            onClick={() => window.location.hash = 'admin'}
            className="w-12 h-12 bg-gray-800 text-white rounded-full shadow-2xl flex items-center justify-center hover:scale-110 transition-transform active:scale-95"
            title="进入后台"
          >
            <Settings size={20} />
          </button>
        ) : (
          <button
            onClick={() => window.location.hash = 'home'}
            className="w-12 h-12 purple-gradient text-white rounded-full shadow-2xl flex items-center justify-center hover:scale-110 transition-transform active:scale-95"
            title="回到前台"
          >
            <Home size={20} />
          </button>
        )}
      </div>

      {currentRoute === AppRoute.HOME ? <FrontEnd /> : <BackEnd />}
    </div>
  );
};

export default App;
