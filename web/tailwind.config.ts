import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Minimal Y2K x Chrome Typography 色彩語言（PROJECT_PLAN.md 第14.3節）
        "mist-white": "#F6F7FA", // 淺灰白
        "ice-blue": "#DCEBFA", // 冰藍
        "deep-blue": "#182569", // 深藍／海軍藍（依 portfolio-final-design.png 設計稿校色）
        chrome: {
          light: "#F2F4F7",
          DEFAULT: "#AEB6C2",
          dark: "#5B6472",
        },
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)", "sans-serif"],
        mono: ["var(--font-geist-mono)", "monospace"],
      },
      boxShadow: {
        chrome: "0 1px 0 rgba(255,255,255,0.6) inset, 0 8px 24px -12px rgba(19,38,75,0.25)",
      },
      backgroundImage: {
        "grid-faint":
          "linear-gradient(rgba(19,38,75,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(19,38,75,0.05) 1px, transparent 1px)",
      },
      backgroundSize: {
        grid: "28px 28px",
      },
    },
  },
  plugins: [],
};
export default config;
