/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        custom: {
          teal: "#294b4f",
          dark: "#1c272a",
          light: "#d4e8e8",
          slate: "#363f41",
        },
      },
      fontFamily: {
        work: ['"Work Sans"', "sans-serif"], // Optional custom alias
      },
      borderRadius: {
        lg: "0.25rem",
        xl: "0.375rem",
        "2xl": "0.5rem",
        "3xl": "0.75rem",
      },
    },
  },
  plugins: [],
};
