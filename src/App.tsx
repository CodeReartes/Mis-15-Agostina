import { useState } from 'react';
import { StarsBackground } from './components/StarsBackground';
import { Hero } from './components/Hero';
import { MainSection } from './components/MainSection';
import { Gallery } from './components/Gallery';
import { Messages } from './components/Messages';
import { AuthStatus } from './components/AuthStatus';

export default function App() {
  const [showContent, setShowContent] = useState(false);

  const handleEnter = () => {
    setShowContent(true);
    setTimeout(() => {
      document.getElementById('main')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  return (
    <div className="relative min-h-screen bg-galactic-900 text-white font-sans selection:bg-gold-500/30">
      <StarsBackground />
      <AuthStatus />
      
      <main className="relative z-10">
        <Hero onEnter={handleEnter} />
        
        {showContent && (
          <div className="animate-in fade-in duration-1000">
            <MainSection />
            <div className="h-px w-full max-w-4xl mx-auto bg-gradient-to-r from-transparent via-gold-400/20 to-transparent" />
            <Gallery />
            <div className="h-px w-full max-w-4xl mx-auto bg-gradient-to-r from-transparent via-gold-400/20 to-transparent" />
            <Messages />
            
            <footer className="py-12 text-center text-gray-500 text-sm">
              <p>Agostina Funes • Mis 15 Años</p>
              <p className="mt-2">24 de Mayo</p>
            </footer>
          </div>
        )}
      </main>
    </div>
  );
}
