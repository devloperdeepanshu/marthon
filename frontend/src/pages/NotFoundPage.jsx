import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home } from 'lucide-react';
import PublicLayout from '../layouts/PublicLayout';
import { usePageMeta } from '../hooks/usePageMeta';

const NotFoundPage = () => {
  usePageMeta('Page Not Found — Marathon', 'The page you are looking for could not be found.');

  return (
    <PublicLayout>
      <div className="min-h-[70vh] flex items-center justify-center px-4 py-16">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-blush rounded-3xl p-8 sm:p-12 text-center max-w-lg border border-maroon-200 shadow-maroon-md"
        >
          <span className="font-display font-bold text-7xl sm:text-8xl text-maroon-700 block leading-none">
            404
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-maroon-950 mt-4">
            Off the Marathon Track!
          </h1>
          <p className="text-sm sm:text-base text-maroon-800/80 mt-2.5 leading-relaxed">
            The route or page you requested does not exist. Let&apos;s get you back to the starting
            line.
          </p>
          <Link
            to="/"
            className="mt-7 inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-maroon-700 hover:bg-maroon-800 text-white font-bold text-sm shadow-maroon-sm transition-colors"
          >
            <Home className="w-4 h-4" />
            <span>Back to Marathon Home</span>
          </Link>
        </motion.div>
      </div>
    </PublicLayout>
  );
};

export default NotFoundPage;
