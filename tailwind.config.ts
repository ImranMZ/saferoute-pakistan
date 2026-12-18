import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        safe: { 950: "#071B1A", 900: "#0B2624", 800: "#123A35", 700: "#1B5148", 600: "#267466", 500: "#2F9A83", 100: "#DDF5ED" },
        ink: "#142522",
      },
      boxShadow: { soft: "0 18px 60px rgba(10, 42, 37, 0.10)" },
    },
  },
  plugins: [],
};

export default config;
