import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Eye, Image as ImageIcon, Mail, Menu, MessageCircle, Shield, X } from 'lucide-react';
import { useEventData } from '../hooks/useEventData';
import { analyticsApi } from '../services/api';
import { SkylineSilhouette } from '../components/PosterLogos';
import PosterModal from '../components/PosterModal';
import CuteFloatingWidget from '../components/CuteFloatingWidget';

const PublicLayout = ({ children }) => {
  const { event } = useEventData();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [posterOpen, setPosterOpen] = useState(false);
  const [visitCount, setVisitCount] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    let mounted = true;
    analyticsApi
      .getPublicVisits()
      .then((data) => {
        if (mounted && typeof data.totalVisits === 'number') {
          setVisitCount(data.totalVisits);
        }
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, [location.pathname]);

  const scrollToSection = (id) => {
    setMobileMenuOpen(false);
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 150);
    } else {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const whatsappHref = event?.whatsappNumber
    ? `https://wa.me/${event.whatsappNumber.replace(/[^\d]/g, '')}`
    : null;

  return (
    <div className="min-h-screen flex flex-col poster-canvas text-maroon-950">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 nav-glass">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-18 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-xl bg-maroon-700 text-white flex items-center justify-center font-display font-bold text-lg shadow-maroon-sm group-hover:scale-105 transition-transform">
              M
            </div>
            <div className="leading-tight">
              <span className="font-display font-bold text-base sm:text-lg tracking-wider text-maroon-900 block">
                {event?.eventName || 'MARATHON'}
              </span>
              <span className="text-[10px] sm:text-[11px] font-medium text-maroon-600 block">
                {event?.collaborators?.primaryName || 'weserveas.oneee'} ×{' '}
                {event?.collaborators?.secondaryName || 'Hopesforall'}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-maroon-800">
            <button
              type="button"
              onClick={() => scrollToSection('hero')}
              className="hover:text-maroon-600 transition-colors"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('about')}
              className="hover:text-maroon-600 transition-colors"
            >
              About
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('highlights')}
              className="hover:text-maroon-600 transition-colors"
            >
              Highlights
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('guests')}
              className="hover:text-maroon-600 transition-colors"
            >
              Guests
            </button>
            <button
              type="button"
              onClick={() => setPosterOpen(true)}
              className="inline-flex items-center gap-1.5 text-maroon-700 hover:text-maroon-900 transition-colors"
            >
              <ImageIcon className="w-4 h-4" />
              <span>Official Poster</span>
            </button>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              to="/register"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 sm:px-5 sm:py-2.5 rounded-full bg-maroon-700 hover:bg-maroon-800 text-white text-xs sm:text-sm font-bold shadow-maroon-sm transition-all"
            >
              Register
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="md:hidden p-2 rounded-xl border border-maroon-200 bg-white/90 text-maroon-800"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="md:hidden overflow-hidden border-t border-maroon-200/70 bg-white/95 backdrop-blur-md"
            >
              <div className="px-4 py-4 flex flex-col gap-2 text-sm font-semibold text-maroon-900">
                <button
                  type="button"
                  onClick={() => scrollToSection('hero')}
                  className="text-left px-3 py-2.5 rounded-xl hover:bg-maroon-50"
                >
                  Home
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('about')}
                  className="text-left px-3 py-2.5 rounded-xl hover:bg-maroon-50"
                >
                  About the Marathon
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('highlights')}
                  className="text-left px-3 py-2.5 rounded-xl hover:bg-maroon-50"
                >
                  What to Expect
                </button>
                <button
                  type="button"
                  onClick={() => scrollToSection('guests')}
                  className="text-left px-3 py-2.5 rounded-xl hover:bg-maroon-50"
                >
                  Esteemed Guests
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setPosterOpen(true);
                  }}
                  className="text-left px-3 py-2.5 rounded-xl hover:bg-maroon-50 flex items-center gap-2"
                >
                  <ImageIcon className="w-4 h-4 text-maroon-700" />
                  <span>View Official Poster</span>
                </button>
                <Link
                  to="/register"
                  className="mt-2 text-center px-5 py-3 rounded-xl bg-maroon-700 text-white font-bold shadow-maroon-sm"
                >
                  Register Now
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Footer inspired by the bottom banner of the poster */}
      <footer className="relative bg-maroon-900 text-blush-100 overflow-hidden pt-12 pb-20 sm:pb-8">
        <SkylineSilhouette className="absolute bottom-0 inset-x-0 w-full h-36 text-maroon-950/55 pointer-events-none" />

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto pb-10 border-b border-white/15">
            <p className="text-xs sm:text-sm font-bold uppercase tracking-[0.22em] text-blush-300">
              {event?.collaborators?.primaryName || 'weserveas.oneee'} ×{' '}
              {event?.collaborators?.secondaryName || 'Hopesforall'}
            </p>
            <h3 className="mt-3 font-display text-xl sm:text-2xl font-bold tracking-wider uppercase text-white leading-snug">
              {event?.bottomBannerText ||
                "LET'S RUN TOGETHER FOR A HEALTHIER, HAPPIER AND KINDER COMMUNITY"}
            </h3>
            <p className="font-script text-2xl text-blush-200 mt-2">
              {event?.tagline || 'Run for a Cause, Run for a Better Tomorrow'}
            </p>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm text-blush-200/90">
            <div className="flex flex-wrap items-center justify-center gap-4">
              <span>
                {event?.displayDate || '20 DEC'} • {event?.displayTime || '5:30 AM'}
              </span>
              <span className="hidden sm:inline text-white/30">|</span>
              <span>{event?.venue || 'Starting Point: HaU GT No. 4 → Mahavir Stadium'}</span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              {whatsappHref && (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>WhatsApp Support</span>
                </a>
              )}

              {event?.contactEmail && (
                <a
                  href={`mailto:${event.contactEmail}`}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-colors"
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>{event.contactEmail}</span>
                </a>
              )}

              {visitCount !== null && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 text-blush-200 text-xs">
                  <Eye className="w-3.5 h-3.5" />
                  <span>{visitCount.toLocaleString()} Visits</span>
                </span>
              )}

              <Link
                to="/admin"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-blush-100 text-xs font-medium transition-colors"
              >
                <Shield className="w-3.5 h-3.5" />
                <span>Admin</span>
              </Link>
            </div>
          </div>
        </div>
      </footer>

      <PosterModal
        isOpen={posterOpen}
        onClose={() => setPosterOpen(false)}
        posterUrl={event?.posterImage}
        eventName={event?.eventName}
      />

      <CuteFloatingWidget />
    </div>
  );
};

export default PublicLayout;
