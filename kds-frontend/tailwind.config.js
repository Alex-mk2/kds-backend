/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'brand-red': '#d62300',
        'brand-brown': '#502314',
        'brand-orange': '#ff8700',
        'brand-cream': '#f5ebdc',
        'brand-green': '#14b93d',
        'color-atm': '#2196F3',
        'color-app': '#FF9800',
        'color-caja': '#795548',
      }
    },
  },
  plugins: [],
}
