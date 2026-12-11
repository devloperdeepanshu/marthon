import React from 'react';
import Marquee from 'react-fast-marquee';
import { Award, Calendar, Clock, Coffee, Heart, MapPin, Medal, Sparkles } from 'lucide-react';

const MarathonTicker = ({ event }) => {
  const items = [
    { icon: Heart, text: event?.tagline || 'Run for a Cause, Run for a Better Tomorrow' },
    {
      icon: Calendar,
      text: `${event?.displayDate || '20 DEC'} • ${event?.displayTime || '5:30 AM'}`
    },
    { icon: MapPin, text: event?.venue || 'HaU GT No. 4 → Mahavir Stadium' },
    { icon: Award, text: 'Participation Certificate for Everyone' },
    { icon: Medal, text: 'Top 3 Winners Get Medals' },
    { icon: Coffee, text: 'Refreshments for Everyone' },
    {
      icon: Sparkles,
      text: `${event?.collaborators?.primaryName || 'weserveas.oneee'} × ${
        event?.collaborators?.secondaryName || 'Hopesforall'
      }`
    }
  ];

  return (
    <div className="bg-maroon-800 text-blush-100 py-2.5 border-y border-maroon-900/30 select-none">
      <Marquee speed={42} pauseOnHover gradient={false}>
        {items.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div key={idx} className="inline-flex items-center gap-2 mx-6 text-xs sm:text-sm font-semibold tracking-wide">
              <Icon className="w-4 h-4 text-blush-300 shrink-0" />
              <span>{item.text}</span>
              <span className="ml-4 text-blush-400/60">•</span>
            </div>
          );
        })}
      </Marquee>
    </div>
  );
};

export default React.memo(MarathonTicker);
