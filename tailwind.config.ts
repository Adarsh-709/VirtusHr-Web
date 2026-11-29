import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        heading: ["var(--font-jakarta)", "system-ui", "sans-serif"],
      },
      colors: {
        brand: {
          primary: "#4B4AEF",
          primaryHover: "#3B3AD9",
          primarySoft: "#EEF0FF",
          ink: "#161822",
          inkMuted: "#5F6575",
          surface: "#F7F8FC",
        },
      },
      boxShadow: {
        portrait: "0 20px 44px -14px rgba(30, 34, 80, 0.22)",
        pill: "0 6px 20px -8px rgba(75, 74, 239, 0.25)",
      },
    },
  },
  plugins: [],
};

export default config;
