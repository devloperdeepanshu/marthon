import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import fallbackPoster from '../assets/official-poster.jpg';
import { resolveAssetUrl } from '../services/api';

const PosterModal = ({ isOpen, onClose, posterUrl, eventName }) => {
  const imageSrc = posterUrl ? resolveAssetUrl(posterUrl) : fallbackPoster;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-maroon-950/75 backdrop-blur-sm p-4"
        >
          <motion.div
            initial={{ scale: 0.92, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.94, opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-xl w-full bg-white rounded-3xl p-3 shadow-2xl border border-maroon-200"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close poster preview"
              className="absolute -top-3 -right-3 w-10 h-10 rounded-full bg-maroon-700 text-white flex items-center justify-center shadow-lg hover:bg-maroon-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={imageSrc}
              onError={(e) => {
                e.currentTarget.src = fallbackPoster;
              }}
              alt={`${eventName || 'Marathon'} Official Poster`}
              className="w-full max-h-[82vh] object-contain rounded-2xl bg-blush-100"
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default PosterModal;
