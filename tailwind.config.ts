import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
    "./store/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#F4EEFF",
          100: "#E9DFFF",
          200: "#D6C2FF",
          300: "#B794FF",
          400: "#9461FF",
          500: "#6D28FF",
          600: "#5B21D9",
          700: "#4A1BB2",
          800: "#39158A",
          900: "#281062",
        },
      },
      boxShadow: {
        "brand-sm": "0 8px 24px rgba(109, 40, 255, 0.10)",
        "brand-md": "0 12px 30px rgba(109, 40, 255, 0.16)",
        "brand-lg": "0 18px 40px rgba(109, 40, 255, 0.20)",
      },
      borderRadius: {
        "4xl": "2rem",
      },
    },
  },
  plugins: [],
};

export default config;