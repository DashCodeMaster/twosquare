import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        navy: "#101B30",
        yellow: "#F6C945",
        paper: "#F6F7FA",
      },
    },
  },
  plugins: [],
};
export default config;
