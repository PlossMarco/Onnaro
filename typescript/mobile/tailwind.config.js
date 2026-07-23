/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        // Design-Sprache "Dark Premium" aus dem Styling-Entwurf
        navy: {
          DEFAULT: '#0A1020',
          soft: '#0D1526',
        },
        surface: {
          DEFAULT: '#131C2E',
          border: '#1F2A3E',
        },
        gold: {
          light: '#F5D07A',
          DEFAULT: '#E0A33E',
          dark: '#C9962F',
        },
        pot: {
          daily: '#2FBF71',
          weekly: '#3B82F6',
          monthly: '#8B5CF6',
          yearly: '#E0A33E',
        },
        muted: '#8A93A6',
      },
    },
  },
  plugins: [],
};
