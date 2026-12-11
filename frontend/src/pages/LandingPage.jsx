import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  Calendar,
  Clock,
  Coffee,
  FileCheck2,
  Heart,
  Image as ImageIcon,
  MapPin,
  Medal,
  Sparkles
} from 'lucide-react';
import PublicLayout from '../layouts/PublicLayout';
import { useEventData } from '../hooks/useEventData';
import { usePageMeta } from '../hooks/usePageMeta';
import { analyticsApi, resolveAssetUrl } from '../services/api';
import { getVisitorSessionId, hasTrackedToday, markTrackedToday } from '../utils/session';
import { LandingPageSkeleton } from '../components/LoadingSkeleton';
import CountdownTimer from '../components/CountdownTimer';
import RegistrationForm from '../components/RegistrationForm';
import PosterModal from '../components/PosterModal';
import MarathonTicker from '../components/MarathonTicker';
import {
  BrushBanner,
  FemaleRunnerSilhouette,
  HopesForAllLogo,
  MaleRunnerSilhouette,
  WeServeAsOneLogo
} from '../components/PosterLogos';

const highlightIconMap = {
  certificate: FileCheck2,
  medal: Medal,
  refreshments: Coffee,
  award: Award
};

const LandingPage = () => {
  const { event, loading, error, refreshEvent } = useEventData();
  const [posterOpen, setPosterOpen] = useState(false);
  const siteTrackedRef = useRef(false);
  const regSectionRef = useRef(null);

  usePageMeta(
    event ? `${event.eventName} | ${event.collaborators?.primaryName || 'weserveas.oneee'} × ${event.collaborators?.secondaryName || 'Hopesforall'}` : 'MARATHON — Official Registration',
    event?.description || 'Run for a Cause, Run for a Better Tomorrow — Register for the community marathon.'
  );

  // Track site visit once per session per day
  useEffect(() => {
    if (siteTrackedRef.current || hasTrackedToday('site')) return;
    siteTrackedRef.current = true;
    markTrackedToday('site');
    analyticsApi
      .trackVisit({ type: 'site', sessionId: getVisitorSessionId() })
      .catch(() => {});
  }, []);

  // Track registration section view once per session per day when user scrolls to it
  useEffect(() => {
    const node = regSectionRef.current;
    if (!node || hasTrackedToday('registration')) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !hasTrackedToday('registration')) {
          markTrackedToday('registration');
          analyticsApi
            .trackVisit({ type: 'registration', sessionId: getVisitorSessionId() })
            .catch(() => {});
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [loading]);

  if (loading) {
    return (
      <PublicLayout>
        <LandingPageSkeleton />
      </PublicLayout>
    );
  }

  if (error && !event) {
    return (
      <PublicLayout>
        <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center">
          <div className="glass-blush rounded-3xl p-8 max-w-md border border-maroon-200">
            <h2 className="font-display text-2xl font-bold text-maroon-900">Unable to Load Event</h2>
            <p className="text-sm text-maroon-700 mt-2">{error}</p>
            <button
              type="button"
              onClick={refreshEvent}
              className="mt-5 px-6 py-2.5 rounded-xl bg-maroon-700 text-white text-sm font-semibold hover:bg-maroon-800 transition-colors"
            >
              Retry
            </button>
          </div>
        </div>
      </PublicLayout>
    );
  }

  const scrollToRegister = () => {
    const el = document.getElementById('register');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const hasCategories = Array.isArray(event?.categories) && event.categories.length > 0;

  return (
    <PublicLayout>
      {/* HERO SECTION */}
      <section
        id="hero"
        className="relative overflow-hidden pt-7 pb-12 sm:pt-14 sm:pb-24 border-b border-maroon-200/60"
      >
        {/* Optional Admin Banner Backdrop */}
        {event?.bannerImage && (
          <div
            className="absolute inset-0 opacity-10 bg-cover bg-center pointer-events-none"
            style={{ backgroundImage: `url(${resolveAssetUrl(event.bannerImage)})` }}
          />
        )}

        {/* Flowing Poster Ribbon Waves (static SVG for silky 60fps scroll) */}
        <svg
          viewBox="0 0 1440 420"
          className="absolute top-0 inset-x-0 w-full h-full pointer-events-none opacity-55"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M-60,110 C280,220 420,10 760,130 C1080,240 1260,60 1500,140"
            fill="none"
            stroke="#F4CFD5"
            strokeWidth="44"
          />
          <path
            d="M-40,320 C300,210 580,390 920,280 C1180,195 1320,310 1500,250"
            fill="none"
            stroke="#EBC0C5"
            strokeWidth="30"
          />
        </svg>

        {/* Flanking Runner Silhouettes matching the poster */}
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          animate={{ opacity: 0.16, x: 0 }}
          transition={{ duration: 0.9 }}
          className="hidden lg:block absolute left-6 xl:left-14 top-28 w-44 xl:w-52 text-maroon-800 pointer-events-none"
        >
          <MaleRunnerSilhouette className="w-full h-auto" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 0.16, x: 0 }}
          transition={{ duration: 0.9 }}
          className="hidden lg:block absolute right-6 xl:right-14 top-28 w-44 xl:w-52 text-maroon-800 pointer-events-none"
        >
          <FemaleRunnerSilhouette className="w-full h-auto" />
        </motion.div>

        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 text-center">
          {/* Collaborator Logos */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="flex items-center justify-center gap-2.5 sm:gap-8 mb-5 sm:mb-6"
          >
            <WeServeAsOneLogo
              name={event?.collaborators?.primaryName}
              tagline={event?.collaborators?.primaryTagline}
            />
            <span className="font-display text-xl sm:text-3xl font-bold text-maroon-800 select-none shrink-0">
              ✕
            </span>
            <HopesForAllLogo
              name={event?.collaborators?.secondaryName}
              tagline={event?.collaborators?.secondaryTagline}
            />
          </motion.div>

          {/* Collaborating subtitle with flanking lines */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1, duration: 0.35 }}
            className="flex items-center justify-center gap-2.5 sm:gap-5 max-w-xl mx-auto mb-2.5 sm:mb-3"
          >
            <span className="h-px flex-1 bg-maroon-700/35" />
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.18em] sm:tracking-[0.26em] text-maroon-800">
              {event?.collaborators?.introLabel || 'COLLABORATING TO BRING YOU'}
            </span>
            <span className="h-px flex-1 bg-maroon-700/35" />
          </motion.div>

          {/* Main Event Title */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.12, duration: 0.35 }}
          >
            <h1 className="font-display font-bold uppercase text-4xl sm:text-7xl md:text-8xl tracking-[0.05em] text-maroon-800 text-brush-shadow leading-none break-words">
              {event?.eventName || 'MARATHON'}
            </h1>
            <svg
              viewBox="0 0 420 18"
              className="w-44 sm:w-80 mx-auto mt-1.5 text-maroon-300"
              aria-hidden="true"
            >
              <path
                d="M8 12C115 3 305 2 412 10"
                fill="none"
                stroke="currentColor"
                strokeWidth="7"
                strokeLinecap="round"
              />
            </svg>
          </motion.div>

          {/* Handwritten Tagline */}
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.16, duration: 0.35 }}
            className="mt-2 font-script text-xl sm:text-4xl text-maroon-900 inline-flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 px-2"
          >
            <span>{event?.tagline || 'Run for a Cause, Run for a Better Tomorrow'}</span>
            <Heart className="w-5 h-5 sm:w-6 sm:h-6 text-maroon-700 fill-maroon-200 inline-block shrink-0" />
          </motion.p>

          {/* Blush Date & Time Pill matching poster */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.35 }}
            className="mt-5 sm:mt-7 inline-flex flex-wrap items-center justify-center gap-3 sm:gap-6 px-5 sm:px-10 py-2.5 sm:py-3.5 rounded-2xl sm:rounded-full bg-blush-300/90 border border-maroon-700/20 shadow-maroon-sm"
          >
            <div className="flex items-center gap-2 text-maroon-950 font-display font-bold text-lg sm:text-2xl tracking-wide">
              <Calendar className="w-4 h-4 sm:w-6 sm:h-6 text-maroon-800" />
              <span>{event?.displayDate || '20 DEC'}</span>
            </div>
            <span className="w-px h-5 sm:h-6 bg-maroon-700/35" />
            <div className="flex items-center gap-2 text-maroon-950 font-display font-bold text-lg sm:text-2xl tracking-wide">
              <Clock className="w-4 h-4 sm:w-6 sm:h-6 text-maroon-800" />
              <span>{event?.displayTime || '5:30 AM'}</span>
            </div>
          </motion.div>

          {/* Route / Venue Callout */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.24, duration: 0.35 }}
            className="mt-4 sm:mt-5 flex items-center justify-center gap-1.5 sm:gap-2 text-xs sm:text-lg font-semibold text-maroon-900 px-2"
          >
            <MapPin className="w-4 h-4 sm:w-5 sm:h-5 text-maroon-700 shrink-0" />
            <span>{event?.venue || 'Starting Point: HaU GT No. 4 → Mahavir Stadium'}</span>
          </motion.div>

          {/* Live Countdown Timer */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.28, duration: 0.35 }}
            className="mt-6 sm:mt-8"
          >
            <CountdownTimer targetDate={event?.eventDate} status={event?.status} />
          </motion.div>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.32, duration: 0.35 }}
            className="mt-7 sm:mt-9 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4"
          >
            <button
              type="button"
              onClick={scrollToRegister}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-3.5 sm:px-9 sm:py-4 rounded-full bg-maroon-700 hover:bg-maroon-800 active:scale-[0.99] text-white font-bold text-base sm:text-lg shadow-maroon-md transition-all"
            >
              <span>Register Now</span>
              <ArrowRight className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => setPosterOpen(true)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 sm:px-7 sm:py-4 rounded-full bg-white/95 hover:bg-white border border-maroon-300 text-maroon-800 font-semibold text-sm sm:text-base shadow-sm transition-colors"
            >
              <ImageIcon className="w-4 h-4 text-maroon-700" />
              <span>View Official Poster</span>
            </button>
          </motion.div>
        </div>
      </section>

      {/* CUTE COMMUNITY MARQUEE TICKER */}
      <MarathonTicker event={event} />

      {/* ABOUT THE MARATHON */}
      <section id="about" className="py-16 sm:py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5 }}
              className="lg:col-span-7 space-y-5"
            >
              <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-maroon-100 text-maroon-700 text-xs font-bold uppercase tracking-widest">
                <Sparkles className="w-3.5 h-3.5" />
                About the Marathon
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-maroon-950 tracking-wide">
                Running Together for a Healthier, Happier & Kinder Community
              </h2>
              <p className="text-maroon-900/85 text-base leading-relaxed">
                {event?.description}
              </p>
              {event?.purpose && (
                <p className="text-maroon-800/80 text-sm sm:text-base leading-relaxed border-l-4 border-maroon-600 pl-4 py-1 bg-white/50 rounded-r-xl">
                  {event.purpose}
                </p>
              )}
            </motion.div>

            {/* Route & Event Snapshot Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="lg:col-span-5"
            >
              <div className="glass-blush rounded-3xl p-6 sm:p-8 shadow-maroon-md border border-maroon-200 space-y-5">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-xl font-bold text-maroon-900 uppercase tracking-wide">
                    Route & Schedule
                  </h3>
                  <span className="px-3 py-1 rounded-full bg-maroon-700 text-white text-xs font-bold">
                    {event?.status || 'Registration Open'}
                  </span>
                </div>

                {/* Visual Route Track */}
                <div className="rounded-2xl bg-white/90 border border-maroon-100 p-5 space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="mt-1 w-3.5 h-3.5 rounded-full bg-maroon-700 ring-4 ring-maroon-100 shrink-0" />
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-maroon-500 block">
                        Starting Point
                      </span>
                      <span className="font-bold text-maroon-950 text-base">
                        {event?.startingPoint || 'HaU GT No. 4'}
                      </span>
                    </div>
                  </div>

                  <div className="ml-1.5 border-l-2 border-dashed border-maroon-300 h-7" />

                  <div className="flex items-start gap-3">
                    <div className="mt-1 w-3.5 h-3.5 rounded-full bg-emerald-600 ring-4 ring-emerald-100 shrink-0" />
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-maroon-500 block">
                        Finish Venue
                      </span>
                      <span className="font-bold text-maroon-950 text-base">
                        {event?.endingPoint || 'Mahavir Stadium'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="rounded-2xl bg-blush-200/75 p-3.5">
                    <span className="text-xs text-maroon-600 block">Date</span>
                    <span className="font-bold text-maroon-950">{event?.displayDate || '20 DEC'}</span>
                  </div>
                  <div className="rounded-2xl bg-blush-200/75 p-3.5">
                    <span className="text-xs text-maroon-600 block">Flag-Off Time</span>
                    <span className="font-bold text-maroon-950">{event?.displayTime || '5:30 AM'}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Distance Categories — strictly shown ONLY if categories exist */}
          {hasCategories && (
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              className="mt-14"
            >
              <div className="text-center mb-8">
                <BrushBanner>Distance Categories</BrushBanner>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {event.categories.map((cat) => (
                  <div
                    key={cat.name}
                    className="glass-blush rounded-2xl p-6 border border-maroon-200 shadow-maroon-sm hover:shadow-maroon-md transition-shadow"
                  >
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <h3 className="font-display text-xl font-bold text-maroon-900">{cat.name}</h3>
                      {cat.distance && (
                        <span className="px-3 py-1 rounded-full bg-maroon-700 text-white text-xs font-bold">
                          {cat.distance}
                        </span>
                      )}
                    </div>
                    {cat.description && (
                      <p className="text-sm text-maroon-800/80 leading-relaxed">{cat.description}</p>
                    )}
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </section>

      {/* WHAT TO EXPECT? (Highlights matching poster framed layout) */}
      {Array.isArray(event?.highlights) && event.highlights.length > 0 && (
        <section id="highlights" className="py-12 sm:py-16 px-4 sm:px-6 lg:px-8">
          <div className="max-w-5xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.35 }}
              className="relative rounded-[2.2rem] border-2 border-maroon-700/45 bg-white/95 px-5 sm:px-10 pt-12 pb-10 shadow-maroon-sm"
            >
              <div className="absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap">
                <BrushBanner>What to Expect?</BrushBanner>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-0 md:divide-x md:divide-maroon-700/25 pt-2">
                {event.highlights.map((item, idx) => {
                  const Icon = highlightIconMap[item.icon] || Award;
                  return (
                    <motion.div
                      key={`${item.title}-${idx}`}
                      whileHover={{ y: -4 }}
                      className="flex flex-col items-center text-center px-4 sm:px-6"
                    >
                      <div className="w-16 h-16 rounded-2xl bg-blush-200 border border-maroon-200 text-maroon-800 flex items-center justify-center mb-4 shadow-sm">
                        <Icon className="w-8 h-8" />
                      </div>
                      <h3 className="font-bold text-lg text-maroon-950 leading-snug">
                        {item.title}
                      </h3>
                      {item.description && (
                        <p className="mt-2 text-xs sm:text-sm text-maroon-800/75 leading-relaxed">
                          {item.description}
                        </p>
                      )}
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          </div>
        </section>
      )}

      {/* OUR ESTEEMED GUESTS */}
      {Array.isArray(event?.esteemedGuests) && event.esteemedGuests.length > 0 && (
        <section id="guests" className="py-14 sm:py-18 px-4 sm:px-6 lg:px-8">
          <div className="max-w-5xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              className="mb-10"
            >
              <BrushBanner>Our Esteemed Guests</BrushBanner>
            </motion.div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
              {event.esteemedGuests.map((guest, idx) => (
                <motion.div
                  key={`${guest.name}-${idx}`}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ delay: idx * 0.08 }}
                  whileHover={{ y: -4 }}
                  className="rounded-3xl bg-blush-300/80 border border-maroon-700/25 px-6 py-7 shadow-maroon-sm flex flex-col items-center justify-center"
                >
                  <div className="w-11 h-11 rounded-full bg-maroon-700 text-white font-serif font-bold text-lg flex items-center justify-center mb-3 shadow-sm">
                    {guest.name?.charAt(0) || 'G'}
                  </div>
                  <h3 className="font-serif font-bold text-xl text-maroon-950">{guest.name}</h3>
                  {guest.designation && (
                    <p className="text-sm font-medium text-maroon-800/85 mt-1">{guest.designation}</p>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* REGISTRATION FORM SECTION */}
      <section
        id="register"
        ref={regSectionRef}
        className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-transparent via-blush-200/60 to-blush-200"
      >
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-10">
            <span className="inline-block text-xs font-bold uppercase tracking-[0.22em] text-maroon-700 mb-2">
              Join the Run
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-bold text-maroon-950 tracking-wide">
              Register for {event?.eventName || 'MARATHON'}
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-maroon-800/80 max-w-xl mx-auto">
              Fill out the registration form below to confirm your participation for{' '}
              <span className="font-semibold text-maroon-900">
                {event?.displayDate || '20 DEC'} at {event?.displayTime || '5:30 AM'}
              </span>
              .
            </p>
          </div>

          <RegistrationForm event={event} />
        </div>
      </section>

      <PosterModal
        isOpen={posterOpen}
        onClose={() => setPosterOpen(false)}
        posterUrl={event?.posterImage}
        eventName={event?.eventName}
      />
    </PublicLayout>
  );
};

export default LandingPage;
