import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#0B1729",
        navy: "#10223A",
        steel: "#526171",
        gold: "#C99A49",
        ember: "#D63B2A",
        mist: "#F5F7FA",
        // 新版框架（muse/site-framework-v1）：消防蓝 / 消防红 / 米白
        diang: {
          blue: "#191878",
          red: "#E60013"
        },
        ivory: {
          DEFAULT: "#f2efea",
          100: "#ebe7df",
          200: "#e4ded3"
        }
      },
      boxShadow: {
        soft: "0 18px 50px rgba(11, 23, 41, 0.10)"
      }
    }
  },
  plugins: []
};

export default config;
