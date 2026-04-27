/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eefbff",
          100: "#d7f3fc",
          200: "#b3e8f8",
          300: "#84d8f2",
          400: "#55c5ea",
          500: "#2faee1",
          600: "#1f92c3",
          700: "#17779f",
          800: "#165f7f",
          900: "#164f6a",
        },
        accent: {
          50: "#ecfcff",
          100: "#cff8ff",
          200: "#a5f0fb",
          300: "#74e4f5",
          400: "#42d2eb",
          500: "#2faee1",
          600: "#228fbf",
        },
      },
      boxShadow: {
        soft: "0 10px 30px -15px rgba(15, 23, 42, 0.35)",
        glow: "0 14px 42px -18px rgba(47, 174, 225, 0.55)",
      },
    },
  },
  plugins: [],
};
