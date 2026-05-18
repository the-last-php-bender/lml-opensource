/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class', // Enable class-based dark mode
  theme: {
    extend: {
      colors: {
        academic: {
          navy: '#002147',   // Oxford Blue
          gold: '#C5B358',   // Academic Gold
          ivory: '#FDF5E6',  // Old Lace / Off-white
          slate: '#707070',
          crimson: '#A51C30', // Harvard Crimson
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'serif'],
        sans: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
