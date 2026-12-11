import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { ArrowUp, Heart, Sparkles } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';

const MARATHON_COLORS = ['#6B1D2F', '#F4CFD5', '#E87990', '#FDE68A', '#FFFFFF'];

const CuteFloatingWidget = () => {
  const [showTop, setShowTop] = useState(false);
  const [cheerCount, setCheerCount] = useState(0);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        setShowTop(window.scrollY > 360);
        ticking = false;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const popCheerConfetti = () => {
    setCheerCount((c) => c + 1);
    confetti({
      particleCount: 28,
      spread: 60,
      origin: { x: 0.9, y: 0.88 },
      colors: MARATHON_COLORS,
      ticks: 110,
      scalar: 0.85,
      disableForReducedMotion: true
    });
  };

  const handleQuickRegister = () => {
    if (location.pathname !== '/') {
      navigate('/register');
      return;
    }
    const el = document.getElementById('register');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="fixed bottom-4 right-4 z-40 flex items-center gap-2 no-print">
      {/* Cute Cheer Confetti Widget */}
      <button
        type="button"
        onClick={popCheerConfetti}
        title="Send a cheer to the runners!"
        className="group inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-full bg-white border border-maroon-200 shadow-maroon-md hover:border-maroon-400 active:scale-95 transition-transform text-xs font-bold text-maroon-800"
      >
        <Heart className="w-4 h-4 text-rose-500 fill-rose-400 group-hover:scale-110 transition-transform" />
        <span className="hidden sm:inline">Cheer</span>
        {cheerCount > 0 && (
          <span className="px-1.5 py-0.5 rounded-full bg-maroon-100 text-maroon-800 text-[10px] tabular-nums">
            +{cheerCount}
          </span>
        )}
      </button>

      {/* Quick Register Pill when scrolled down */}
      {showTop && location.pathname === '/' && (
        <button
          type="button"
          onClick={handleQuickRegister}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-maroon-700 hover:bg-maroon-800 text-white shadow-maroon-md active:scale-95 transition-transform text-xs font-bold"
        >
          <Sparkles className="w-3.5 h-3.5 text-blush-200" />
          <span>Register</span>
        </button>
      )}

      {/* Smooth Back to Top */}
      {showTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Back to top"
          className="w-10 h-10 rounded-full bg-white border border-maroon-200 shadow-maroon-md flex items-center justify-center text-maroon-800 hover:bg-maroon-50 active:scale-95 transition-transform"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};

export default CuteFloatingWidget;
