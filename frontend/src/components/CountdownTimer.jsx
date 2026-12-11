import React, { useEffect, useState } from 'react';
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';

const computeTimeLeft = (targetDate) => {
  const target = new Date(targetDate).getTime();
  const now = Date.now();
  const diff = target - now;

  if (Number.isNaN(target) || diff <= 0) {
    return { expired: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  return {
    expired: false,
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / 1000 / 60) % 60),
    seconds: Math.floor((diff / 1000) % 60)
  };
};

const CountdownTimer = ({ targetDate, status }) => {
  const [timeLeft, setTimeLeft] = useState(() => computeTimeLeft(targetDate));

  useEffect(() => {
    setTimeLeft(computeTimeLeft(targetDate));
    const timer = setInterval(() => {
      setTimeLeft(computeTimeLeft(targetDate));
    }, 1000);
    return () => clearInterval(timer);
  }, [targetDate]);

  if (!targetDate) return null;

  if (status === 'Completed' || timeLeft.expired) {
    return (
      <div className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-maroon-700/10 border border-maroon-700/20 text-maroon-800 text-sm font-semibold">
        <span className="w-2.5 h-2.5 rounded-full bg-maroon-700" />
        {status === 'Completed' ? 'Event Successfully Completed' : 'Race Day Has Arrived!'}
      </div>
    );
  }

  const units = [
    { label: 'Days', value: timeLeft.days, max: Math.max(30, timeLeft.days || 1) },
    { label: 'Hours', value: timeLeft.hours, max: 24 },
    { label: 'Mins', value: timeLeft.minutes, max: 60 },
    { label: 'Secs', value: timeLeft.seconds, max: 60 }
  ];

  return (
    <div className="flex flex-col items-center w-full">
      <span className="text-[11px] uppercase tracking-[0.22em] font-bold text-maroon-700/80 mb-3">
        Countdown to Flag-Off
      </span>
      <div className="grid grid-cols-4 gap-2 sm:gap-5 w-full max-w-[336px] sm:max-w-[440px]">
        {units.map((unit) => {
          const pct = Math.min(100, Math.max(4, (unit.value / unit.max) * 100));
          return (
            <div
              key={unit.label}
              className="bg-white/95 border border-maroon-200/80 rounded-2xl p-2 sm:p-3.5 w-full flex flex-col items-center shadow-maroon-sm hover:-translate-y-0.5 transition-transform"
            >
              <div className="w-11 h-11 sm:w-14 sm:h-14">
                <CircularProgressbar
                  value={pct}
                  text={String(unit.value).padStart(2, '0')}
                  strokeWidth={8}
                  styles={buildStyles({
                    textSize: '30px',
                    pathColor: '#6B1D2F',
                    textColor: '#3D0E1A',
                    trailColor: '#F4CFD5',
                    strokeLinecap: 'round'
                  })}
                />
              </div>
              <div className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-maroon-700 mt-1.5">
                {unit.label}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default React.memo(CountdownTimer);
