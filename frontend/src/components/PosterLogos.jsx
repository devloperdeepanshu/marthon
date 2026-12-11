import React from 'react';

export const WeServeAsOneLogo = ({ className = '', inverted = false, name = 'weserveas.oneee', tagline = 'for you. for all of us.' }) => {
  const fill = inverted ? '#FCF5F4' : '#6B1D2F';
  const subColor = inverted ? 'text-blush-200' : 'text-maroon-800';
  const titleColor = inverted ? 'text-white' : 'text-maroon-800';

  return (
    <div className={`inline-flex flex-col items-center text-center select-none ${className}`}>
      <svg width="46" height="34" viewBox="0 0 64 46" fill="none" aria-hidden="true" className="mb-0.5">
        {/* Cupped hands forming heart motif */}
        <path
          d="M17 6C10.5 6 5 11.5 5 18.5C5 28.5 18.5 37 30 43.5L32 44.5V22.5C29 14.5 23.5 6 17 6Z"
          fill={fill}
        />
        <path
          d="M47 6C53.5 6 59 11.5 59 18.5C59 28.5 45.5 37 34 43.5L32 44.5V22.5C35 14.5 40.5 6 47 6Z"
          fill={fill}
        />
        {/* Inner fingers & heart cutout */}
        <path
          d="M32 13.5C30.2 10.7 26.8 9.8 24.5 11.8C22.4 13.6 22.8 16.9 25.3 19.3L32 25.5L38.7 19.3C41.2 16.9 41.6 13.6 39.5 11.8C37.2 9.8 33.8 10.7 32 13.5Z"
          fill={inverted ? '#6B1D2F' : '#FCF5F4'}
        />
      </svg>
      <span className={`font-sans font-bold tracking-tight text-base sm:text-lg leading-none ${titleColor}`}>
        {name}
      </span>
      <span className={`text-[10px] sm:text-[11px] font-medium tracking-wide mt-0.5 ${subColor}`}>
        {tagline}
      </span>
    </div>
  );
};

export const HopesForAllLogo = ({ className = '', inverted = false, name = 'Hopesforall', tagline = 'together for a better tomorrow' }) => {
  const fill = inverted ? '#FCF5F4' : '#6B1D2F';
  const accent = inverted ? '#F4CFD5' : '#D94B5C';
  const titleColor = inverted ? 'text-white' : 'text-maroon-800';
  const subColor = inverted ? 'text-blush-200' : 'text-maroon-800';

  return (
    <div className={`inline-flex flex-col items-center text-center select-none ${className}`}>
      <svg width="42" height="34" viewBox="0 0 56 44" fill="none" aria-hidden="true" className="mb-0.5">
        {/* Stylized leaping figure reaching for a star */}
        <circle cx="27" cy="14" r="4.2" fill={fill} />
        <path
          d="M12 11C16.5 17.5 21.5 21 28 21C34.5 21 39.5 16.5 44 10C41.5 19.5 36.5 27.5 28 27.5C19.5 27.5 14.5 19.5 12 11Z"
          fill={fill}
        />
        <path
          d="M25 27.5L22 41H34L31 27.5H25Z"
          fill={fill}
        />
        <path
          d="M43 3L44.7 6.8L48.8 7.2L45.7 9.9L46.6 13.9L43 11.8L39.4 13.9L40.3 9.9L37.2 7.2L41.3 6.8L43 3Z"
          fill={accent}
        />
      </svg>
      <span className={`font-serif font-bold tracking-tight text-base sm:text-lg leading-none ${titleColor}`}>
        {name}
      </span>
      <span className={`text-[10px] sm:text-[11px] font-medium tracking-wide mt-0.5 ${subColor}`}>
        {tagline}
      </span>
    </div>
  );
};

export const MaleRunnerSilhouette = ({ className = '' }) => (
  <svg viewBox="0 0 180 220" fill="currentColor" className={className} aria-hidden="true">
    <circle cx="114" cy="28" r="14" />
    <path d="M98 46c-11 2-26 9-36 22-4 5-2 12 4 14 5 2 10 0 14-5l12-13-11 41-29 30c-5 5-14 6-22 3-6-2-12 2-12 8 0 5 3 9 8 10 15 4 32 1 43-10l23-23 19 24-5 39c-1 6 3 12 9 13 6 1 12-3 13-9l7-48c1-4 0-9-3-12l-18-24 11-31 15 11c5 4 12 2 16-3 3-5 1-12-4-15l-25-17c-6-4-13-6-21-5z" />
  </svg>
);

export const FemaleRunnerSilhouette = ({ className = '' }) => (
  <svg viewBox="0 0 180 220" fill="currentColor" className={className} aria-hidden="true">
    <circle cx="72" cy="28" r="13" />
    <path d="M56 24c-9 1-16 7-19 15 8-3 15-4 21-1l-2-14z" />
    <path d="M77 45c10 1 23 8 31 20 4 6 2 12-4 14-5 2-10-1-13-5l-10-12 9 40 27 29c5 5 13 6 20 3 6-2 12 1 13 7 1 5-3 10-8 12-14 4-30 1-41-10l-21-22-17 24 4 38c1 6-3 12-9 13-6 1-12-3-13-9l-6-46c-1-4 0-9 3-13l17-23-10-30-14 10c-5 4-12 2-15-3-3-5-1-11 4-14l23-17c5-4 12-6 19-5z" />
  </svg>
);

export const BrushBanner = ({ children, className = '' }) => (
  <div className={`relative inline-flex items-center justify-center px-5 sm:px-8 py-2 sm:py-2.5 max-w-[92vw] ${className}`}>
    <svg
      viewBox="0 0 360 58"
      preserveAspectRatio="none"
      className="absolute inset-0 w-full h-full text-maroon-700 drop-shadow-sm"
      aria-hidden="true"
    >
      <path
        d="M8 12C65 4 285 3 349 10C357 11 359 23 354 36C351 45 344 51 332 51C245 54 90 55 17 50C7 49 2 39 3 25C4 17 5 13 8 12Z"
        fill="currentColor"
      />
    </svg>
    <span className="relative z-10 font-display font-bold tracking-wider uppercase text-white text-sm sm:text-xl whitespace-nowrap">
      {children}
    </span>
  </div>
);

export const SkylineSilhouette = ({ className = '' }) => (
  <svg
    viewBox="0 0 1200 180"
    preserveAspectRatio="none"
    className={className}
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M0 180V125h36V95h28v30h24V72h42v53h20V88h35v37h30V55h46v70h26V92h38v33h24V64h52v61h28V84h40v41h32V48h48v77h25V98h36v27h30V70h44v55h28V86h38v39h30V58h50v67h26V90h38v35h32V74h45v51h26V95h42v30h38v55H0z" />
  </svg>
);
