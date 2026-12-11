import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { motion } from 'framer-motion';
import { Calendar, CheckCircle2, Clock, MapPin, PartyPopper, Sparkles, UserCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

const CELEBRATION_COLORS = ['#6B1D2F', '#F4CFD5', '#E87990', '#FBBF24', '#10B981'];

const fireCelebration = () => {
  confetti({
    particleCount: 65,
    spread: 75,
    origin: { y: 0.6 },
    colors: CELEBRATION_COLORS,
    disableForReducedMotion: true
  });
};

// Strictly displays NO participant number, registration number, serial number, or ID.
const RegistrationSuccess = ({ result, onReset }) => {
  const { registration, eventSummary } = result || {};

  useEffect(() => {
    fireCelebration();
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="glass-blush rounded-3xl p-6 sm:p-10 shadow-maroon-md border border-maroon-200 text-center max-w-2xl mx-auto"
    >
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.08 }}
        className="w-20 h-20 rounded-full bg-emerald-50 border-2 border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto mb-6 shadow-sm"
      >
        <CheckCircle2 className="w-11 h-11" />
      </motion.div>

      <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-maroon-100 text-maroon-700 text-xs font-bold uppercase tracking-wider mb-3">
        <Sparkles className="w-3.5 h-3.5" />
        Registration Received
      </div>

      <h3 className="font-display text-2xl sm:text-3xl font-bold text-maroon-900 tracking-wide">
        Your registration has been submitted successfully!
      </h3>

      <p className="mt-3 text-maroon-800/80 text-sm sm:text-base max-w-lg mx-auto leading-relaxed">
        Thank you for joining the run for a healthier, happier, and kinder community. Your
        registration information has been received by our organizing team.
      </p>

      {/* Submitted Participant Summary (No numbers or IDs) */}
      {registration && (
        <div className="mt-6 rounded-2xl bg-blush-50 border border-maroon-100 p-5 text-left">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-maroon-600 mb-3">
            <UserCheck className="w-4 h-4" />
            Submitted Details
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <div>
              <span className="text-maroon-500 block text-xs">Participant Name</span>
              <span className="font-semibold text-maroon-950">{registration.fullName}</span>
            </div>
            <div>
              <span className="text-maroon-500 block text-xs">Gender</span>
              <span className="font-semibold text-maroon-950">{registration.gender}</span>
            </div>
            {registration.category && (
              <div>
                <span className="text-maroon-500 block text-xs">Category</span>
                <span className="font-semibold text-maroon-950">{registration.category}</span>
              </div>
            )}
            {registration.city && (
              <div>
                <span className="text-maroon-500 block text-xs">City</span>
                <span className="font-semibold text-maroon-950">{registration.city}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Event Details Card */}
      {eventSummary && (
        <div className="mt-4 rounded-2xl bg-maroon-700 text-white p-5 text-left shadow-maroon-sm">
          <p className="text-xs uppercase tracking-widest text-blush-300 font-bold mb-1">
            Event Details
          </p>
          <h4 className="font-display text-xl font-bold tracking-wide">
            {eventSummary.eventName}
          </h4>
          {eventSummary.tagline && (
            <p className="font-script text-lg text-blush-200 mt-0.5">{eventSummary.tagline}</p>
          )}
          <div className="mt-3 pt-3 border-t border-white/15 grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs sm:text-sm text-blush-100">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-blush-300 shrink-0" />
              <span>{eventSummary.displayDate}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-blush-300 shrink-0" />
              <span>{eventSummary.displayTime}</span>
            </div>
            <div className="flex items-center gap-2 sm:col-span-3">
              <MapPin className="w-4 h-4 text-blush-300 shrink-0" />
              <span>{eventSummary.venue}</span>
            </div>
          </div>
        </div>
      )}

      <div className="mt-7 flex flex-col sm:flex-row items-center justify-center gap-3">
        <button
          type="button"
          onClick={fireCelebration}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-blush-200 hover:bg-blush-300 text-maroon-800 font-semibold text-sm transition-colors"
        >
          <PartyPopper className="w-4 h-4" />
          <span>Celebrate!</span>
        </button>
        {onReset && (
          <button
            type="button"
            onClick={onReset}
            className="w-full sm:w-auto px-6 py-3 rounded-xl border border-maroon-300 bg-white text-maroon-800 font-semibold text-sm hover:bg-maroon-50 transition-colors"
          >
            Register Another
          </button>
        )}
        <Link
          to="/"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="w-full sm:w-auto px-6 py-3 rounded-xl bg-maroon-700 text-white font-semibold text-sm hover:bg-maroon-800 transition-colors shadow-maroon-sm"
        >
          Back to Event Home
        </Link>
      </div>
    </motion.div>
  );
};

export default RegistrationSuccess;
