/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        sidebar: {
          DEFAULT: '#1e293b',
          dark: '#0f172a',
          active: '#2563eb',
        },
      },
    },
  },
  plugins: [],
}
