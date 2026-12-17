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
        background: "var(--background)",
        foreground: "var(--foreground)",
        // Minimal Y2K x Chrome Typography 色彩語言（PROJECT_PLAN.md 第14.3節）
        // 這裡先定調色彩方向，實際 HEX 色票留到 Phase 3 正式刻版型時再微調。
        "mist-white": "#F6F7FA", // 淺灰白
        "ice-blue": "#DCEBFA", // 冰藍
        "deep-blue": "#13264B", // 深藍
        chrome: {
          light: "#F2F4F7",
          DEFAULT: "#AEB6C2",
          dark: "#5B6472",
        },
      },
    },
  },
  plugins: [],
};
export default config;
