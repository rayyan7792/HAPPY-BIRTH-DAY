import React, { useState } from 'react';
import LoginGate from './components/LoginGate';
import BirthdayCelebration from './components/BirthdayCelebration';
import EmptyPage from './components/EmptyPage';
import { RaynexPortal } from './components/RaynexPortal';

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [view, setView] = useState<'birthday' | 'empty' | 'portal'>('birthday');

  const handleAccessGranted = () => {
    setIsAuthenticated(true);
  };

  return (
    <div className="w-full min-h-screen">
      {!isAuthenticated ? (
        <LoginGate onAccessGranted={handleAccessGranted} />
      ) : (
        <>
          {view === 'birthday' && (
             <BirthdayCelebration onOpenGift={() => setView('empty')} />
          )}
          {view === 'empty' && (
             <EmptyPage onOpenPortal={() => setView('portal')} />
          )}
          {view === 'portal' && (
            <RaynexPortal onLogout={() => setView('birthday')} />
          )}
        </>
      )}
    </div>
  );
};

export default App;