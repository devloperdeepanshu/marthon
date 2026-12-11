/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./public/index.html"
  ],
  theme: {
    extend: {
      colors: {
        maroon: {
          50: '#FDF4F5',
          100: '#FAE6E9',
          200: '#F4CFD5',
          300: '#E9AAB4',
          400: '#D87C8C',
          500: '#B84B60',
          600: '#8F2D42',
          700: '#6B1D2F',
          800: '#541524',
          900: '#3D0E1A',
          950: '#240810'
        },
        blush: {
          50: '#FEFBFB',
          100: '#FCF5F4',
          200: '#F8EAE9',
          300: '#F3D6D8',
          400: '#EBC0C5'
        }
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        display: ['"Oswald"', '"Plus Jakarta Sans"', 'sans-serif'],
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        script: ['"Caveat"', 'cursive']
      },
      boxShadow: {
        'maroon-sm': '0 4px 14px -2px rgba(107, 29, 47, 0.12)',
        'maroon-md': '0 12px 32px -8px rgba(107, 29, 47, 0.22)',
        'maroon-lg': '0 24px 48px -12px rgba(84, 21, 36, 0.28)'
      }
    }
  },
  plugins: []
};
