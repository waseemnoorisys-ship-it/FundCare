/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        impact: {
          teal: '#00a296',
          'teal-dark': '#00877d',
          'teal-light': '#e6f7f6',
          coral: '#ff5a5f',
          'coral-hover': '#e0484d',
          dark: '#1e293b',
          gray: '#f8fafc',
          border: '#e2e8f0',
        },
        brand: {
          50: '#f0fdfa',
          100: '#ccfbf1',
          500: '#00a296',
          600: '#00877d',
          700: '#0f766e',
          800: '#115e59',
          900: '#134e4a',
        }
      }
    },
  },
  plugins: [],
}
