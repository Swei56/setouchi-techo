/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: '#FDFBF7',
        ink: '#4A4A4A',
        'olive-green': '#8BAF88',
        'bean-red': '#D68C8C',
        'subtle-gray': '#E5E5E5',
      },
      fontFamily: {
        sans: ['"Noto Sans TC"', 'sans-serif'],
      },
      boxShadow: {
        'soft': '0 4px 20px -2px rgba(0, 0, 0, 0.05)',
        'float': '0 10px 30px -5px rgba(139, 175, 136, 0.2)',
      }
    },
  },
  plugins: [],
}