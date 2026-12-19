/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['IBM Plex Sans', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      colors: {
        terracotta: '#B65332',
        limestone: '#E8D8C5',
        warmivory: '#F7F1E9',
        espresso: '#49372C',
      },
    },
  },
  plugins: [],
}
