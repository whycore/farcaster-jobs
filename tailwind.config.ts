import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Farcaster brand colors
        farcaster: {
          purple: "#8A63D2",
          "purple-dark": "#6B46C1",
          "purple-light": "#A78BFA",
          "purple-lighter": "#C4B5FD",
          dark: "#0A0A0A",
          "dark-gray": "#1A1A1A",
          "medium-gray": "#2A2A2A",
          "light-gray": "#3A3A3A",
          white: "#FFFFFF",
          "off-white": "#F5F5F5",
        },
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic": "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
      },
    },
  },
  plugins: [],
};
export default config;

