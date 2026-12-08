/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{html,ts}'],
  // The design system in src/styles.css has its own .container
  corePlugins: { container: false },
  theme: {
    extend: {},
  },
  plugins: [],
};
