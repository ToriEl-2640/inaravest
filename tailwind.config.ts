import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        forest: {
          50: "#eef5f1",
          100: "#d5e7dd",
          200: "#aacfbb",
          300: "#79b094",
          400: "#4a8e70",
          500: "#2f7358",
          600: "#235b46",
          700: "#1c4938",
          800: "#143828",
          900: "#0e2a1e",
          950: "#081a12",
        },
        cream: { 50: "#fffdf8", 100: "#fbf7ee", 200: "#f5eedd", 300: "#eadfc4" },
        gold: { 300: "#e3cb8a", 400: "#d2b062", 500: "#c29b40", 600: "#a58030" },
        charcoal: { 400: "#6b7280", 500: "#4b5563", 600: "#374151", 700: "#2a2f36", 900: "#16191d" },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "Georgia", "serif"],
      },
      borderRadius: { xl: "0.9rem", "2xl": "1.25rem", "3xl": "1.75rem" },
      boxShadow: {
        card: "0 1px 2px rgba(14,42,30,0.04), 0 8px 24px -12px rgba(14,42,30,0.12)",
      },
    },
  },
  plugins: [],
};

export default config;
