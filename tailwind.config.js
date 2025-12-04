// tailwind.config.js
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    // ... your files
  ],
  theme: {
    extend: {
      // You can customize colors here if needed, but 'emerald' and 'blue' are default.
      colors: {
        // Example of custom setup (optional)
        // primary: colors.emerald,
        // secondary: colors.blue,
      },
    },
  },
  plugins: [
    // Recommend adding the forms plugin for better default styling for form elements
    require('@tailwindcss/forms'),
  ],
}