import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ShieldCheck, X } from 'lucide-react';

const TermsModal = ({ isOpen, onClose, termsText, eventName }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-maroon-950/65 backdrop-blur-sm p-4"
        >
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 16, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="max-w-lg w-full bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-maroon-200"
          >
            <div className="flex items-start justify-between gap-4 mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-maroon-100 text-maroon-700 flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-maroon-950">Terms & Participant Declaration</h3>
                  <p className="text-xs text-maroon-600">{eventName || 'Community Marathon'}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close terms"
                className="p-1.5 rounded-xl text-maroon-400 hover:text-maroon-800 hover:bg-maroon-50 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-sm text-maroon-900/90 leading-relaxed max-h-[55vh] overflow-y-auto pr-1">
              <p>{termsText}</p>
              <ul className="list-disc pl-5 space-y-1.5 text-maroon-800/85">
                <li>Please report to the starting point at least 30 minutes before flag-off time.</li>
                <li>Follow route marshals, traffic volunteers, and hydration station guidelines throughout the run.</li>
                <li>Provide accurate emergency contact details for participant safety.</li>
                <li>Participation certificates and refreshments will be distributed at the finish venue.</li>
              </ul>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2.5 rounded-xl bg-maroon-700 text-white font-semibold text-sm hover:bg-maroon-800 transition-colors"
              >
                Understood
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default TermsModal;
