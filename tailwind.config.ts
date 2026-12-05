import type { Config } from "tailwindcss";
export default {
  content: ["./app/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#007A99",
        secondary: "#4B6BA6",
        tertiary: "#BCE6DF",
        surface: "#F4EFE4",
        "powder-blue": "#BCE6DF",
        "powder-light": "#E7F6F3",
        "soft-blue": "#4B6BA6",
        "deep-blue": "#007A99",
        ivory: "#F4EFE4",
        cream: "#FAF7F0",
        champagne: "#F4EFE4",
        "gold-accent": "#4B6BA6",
        "gold-light": "#DCE4F2",
        "slate-soft": "#4B6BA6",
      },
      fontFamily: {
        heading: ["var(--font-heading)", "sans-serif"],
        script: ["var(--font-script)", "cursive"],
        sans: ["var(--font-sans)", "sans-serif"],
        serif: ["var(--font-heading)", "sans-serif"],
      },
      boxShadow: {
        glass: "0 8px 32px 0 rgba(0,122,153,.08)",
        soft: "0 10px 30px -5px rgba(0,0,0,.05)",
      },
    },
  },
  plugins: [],
} satisfies Config;
