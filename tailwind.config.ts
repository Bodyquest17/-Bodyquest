import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "rgb(var(--bq-bg) / <alpha-value>)",
        surface: "rgb(var(--bq-surface) / <alpha-value>)",
        raised: "rgb(var(--bq-raised) / <alpha-value>)",
        accent: "rgb(var(--bq-accent) / <alpha-value>)",
        muted: "rgb(var(--bq-muted) / <alpha-value>)",
        paper: "rgb(var(--bq-paper) / <alpha-value>)",
      },
      fontFamily: {
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "system-ui", "sans-serif"],
      },
      keyframes: {
        xpPop: {
          "0%": { transform: "translateY(8px) scale(.9)", opacity: "0" },
          "40%": { transform: "translateY(-4px) scale(1.08)", opacity: "1" },
          "100%": { transform: "translateY(0) scale(1)", opacity: "1" },
        },
      },
      animation: { xpPop: "xpPop .5s ease-out both" },
    },
  },
  plugins: [],
};
export default config;
