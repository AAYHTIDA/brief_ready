/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#f0f4ff',
          100: '#e0e9ff',
          200: '#c7d7fe',
          300: '#a4bbfc',
          400: '#8197f8',
          500: '#6872f0',
          600: '#5649e3',
          700: '#4a3bc8',
          800: '#3d33a2',
          900: '#0a1128',
          950: '#020617',
        },
      },
    },
  },
  plugins: [],
}
