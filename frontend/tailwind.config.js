import path from "path";
import { fileURLToPath } from "url";

// Absolute content globs (forward-slashed) so scanning works regardless of cwd.
const here = path.dirname(fileURLToPath(import.meta.url)).replace(/\\/g, "/");

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: [`${here}/index.html`, `${here}/src/**/*.{ts,tsx}`],
  theme: {
    extend: {
      colors: {
        // Light editorial ("OSSA") identity: airy sea-mist whites, charcoal ink,
        // one bold accent (Nika red), treasure gold + ocean teal as supports.
        // Token names kept stable so existing pages inherit the new palette.
        parchment: {
          50: "#ffffff", // card / panel white
          100: "#f2f6f7", // page background — cool sea-mist near-white
          200: "#e7eef0",
          300: "#c6d3d6",
          400: "#93a5a9",
        },
        ink: {
          DEFAULT: "#0f141a", // charcoal, faint cool bias
          soft: "#434c57",
          faint: "#7b8690",
        },
        marine: {
          DEFAULT: "#0d6e7d",
          deep: "#073f48",
          bright: "#1fa0b3",
        },
        treasure: {
          DEFAULT: "#cc9520",
          light: "#e7b446",
          gold: "#b6861d",
        },
        pirate: {
          DEFAULT: "#e23b2e",
          deep: "#bf2a1e",
        },
        // dark surfaces (dark mode + image placeholders behind photos)
        florian: {
          900: "#0b0f14",
          800: "#121821",
          700: "#1c2430",
          600: "#2a3442",
        },
      },
      fontFamily: {
        display: ['"Archivo"', "system-ui", "sans-serif"],
        body: ['"Manrope"', "system-ui", "sans-serif"],
        stamp: ['"Archivo"', "system-ui", "sans-serif"],
        poster: ['"Anton"', '"Arial Narrow"', "sans-serif"],
      },
      letterSpacing: {
        eyebrow: "0.26em",
      },
      boxShadow: {
        // soft, light-editorial elevation
        card: "0 1px 2px rgba(15,20,26,0.03), 0 18px 40px -28px rgba(15,20,26,0.22)",
        lift: "0 2px 6px rgba(15,20,26,0.05), 0 36px 70px -34px rgba(15,20,26,0.34)",
        glow: "0 0 0 1px rgba(226,59,46,0.35), 0 16px 44px -12px rgba(226,59,46,0.4)",
      },
      keyframes: {
        ringshake: {
          "0%,100%": { transform: "rotate(0deg)" },
          "20%": { transform: "rotate(-8deg)" },
          "40%": { transform: "rotate(8deg)" },
          "60%": { transform: "rotate(-5deg)" },
          "80%": { transform: "rotate(5deg)" },
        },
        fadeup: {
          from: { opacity: "0", transform: "translateY(10px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        floaty: {
          "0%,100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        marquee: {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(-50%)" },
        },
        driftx: {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(-33.333%)" },
        },
      },
      animation: {
        ringshake: "ringshake 0.6s ease-in-out",
        fadeup: "fadeup 0.5s cubic-bezier(0.2,0.7,0.2,1) both",
        floaty: "floaty 6s ease-in-out infinite",
        marquee: "marquee 40s linear infinite",
        driftx: "driftx 60s linear infinite",
      },
    },
  },
  plugins: [],
};
