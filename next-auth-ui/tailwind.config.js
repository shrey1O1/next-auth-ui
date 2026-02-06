/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}"
  ],
  theme: {
    extend: {
      colors: {
        background: "#f7f3eb",
        surface: "#fbf8f2",
        border: "#e6e1d9",
        muted: "#8a8a8a",
        primary: "#ef5a5a"
      },
      borderRadius: {
        xl: "14px"
      }
    }
  },
  plugins: []
};
