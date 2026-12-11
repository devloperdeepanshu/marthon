import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Calendar, Clock, MapPin } from 'lucide-react';
import PublicLayout from '../layouts/PublicLayout';
import RegistrationForm from '../components/RegistrationForm';
import { LandingPageSkeleton } from '../components/LoadingSkeleton';
import { useEventData } from '../hooks/useEventData';
import { usePageMeta } from '../hooks/usePageMeta';
import { analyticsApi } from '../services/api';
import { getVisitorSessionId, hasTrackedToday, markTrackedToday } from '../utils/session';

const RegisterPage = () => {
  const { event, loading } = useEventData();
  const trackedRef = useRef(false);

  usePageMeta(
    event ? `Register — ${event.eventName}` : 'Register — Marathon',
    'Complete your official marathon participant registration online.'
  );

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    if (trackedRef.current || hasTrackedToday('registration')) return;
    trackedRef.current = true;
    markTrackedToday('registration');
    analyticsApi
      .trackVisit({ type: 'registration', sessionId: getVisitorSessionId() })
      .catch(() => {});
  }, []);

  if (loading) {
    return (
      <PublicLayout>
        <LandingPageSkeleton />
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      <section className="py-10 sm:py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-maroon-700 hover:text-maroon-900 mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Event Overview</span>
          </Link>

          <div className="glass-blush rounded-3xl p-6 sm:p-8 border border-maroon-200 shadow-maroon-sm mb-8 text-center">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-maroon-600">
              {event?.collaborators?.primaryName || 'weserveas.oneee'} ×{' '}
              {event?.collaborators?.secondaryName || 'Hopesforall'}
            </span>
            <h1 className="font-display text-3xl sm:text-5xl font-bold text-maroon-900 mt-1">
              {event?.eventName || 'MARATHON'} REGISTRATION
            </h1>
            <p className="font-script text-2xl text-maroon-800 mt-1">
              {event?.tagline || 'Run for a Cause, Run for a Better Tomorrow'}
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-4 text-xs sm:text-sm font-semibold text-maroon-800">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blush-200">
                <Calendar className="w-4 h-4 text-maroon-700" />
                {event?.displayDate || '20 DEC'}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blush-200">
                <Clock className="w-4 h-4 text-maroon-700" />
                {event?.displayTime || '5:30 AM'}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blush-200">
                <MapPin className="w-4 h-4 text-maroon-700" />
                {event?.venue || 'Starting Point: HaU GT No. 4 → Mahavir Stadium'}
              </span>
            </div>
          </div>

          <RegistrationForm event={event} />
        </div>
      </section>
    </PublicLayout>
  );
};

export default RegisterPage;
