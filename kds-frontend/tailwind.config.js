/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'bk-red': '#d62300',
        'bk-brown': '#502314',
        'bk-orange': '#ff8700',
        'bk-cream': '#f5ebdc',
        'bk-green': '#14b93d',
        'color-atm': '#2196F3',
        'color-app': '#FF9800',
        'color-caja': '#795548',
      }
    },
  },
  plugins: [],
}
