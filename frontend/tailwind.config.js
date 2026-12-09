/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: { 900: '#0a1628', 950: '#060d18' },
        construction: { 500: '#f97316', 600: '#ea580c' },
      },
    },
  },
  plugins: [],
};
