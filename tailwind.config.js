/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#1a1a6e",   // Deep Blue
          light: "#2a2a8e",
          dark: "#13134f",
        },
        gold: {
          DEFAULT: "#c4943d",   // Gold accent
          light: "#d4a94a",
          dark: "#9a7430",
        },
        burgundy: {
          DEFAULT: "#8b1a3a",   // Alert/danger
          light: "#a83253",
        },
        background: "#f8f9fb",
        surface: "#ffffff",
        muted: "#6b7280",
        border: "#e5e7eb",
      },
    },
  },
  plugins: [],
};