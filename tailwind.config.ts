import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        appBg: "#050816",
        panel: "rgba(10, 18, 40, 0.72)",
        panelBorder: "rgba(120, 180, 255, 0.22)",
        neonBlue: "#42A5FF",
        neonCyan: "#38F8FF",
        neonPurple: "#8B5CFF",
        textMain: "#F5F7FF",
        textMuted: "#97A3BA",
      },
      boxShadow: {
        neon: "0 0 24px rgba(66, 165, 255, 0.24)",
        panel: "0 20px 80px rgba(0, 0, 0, 0.35)",
      },
      fontFamily: {
        heading: ["var(--font-heading)", "ui-sans-serif", "system-ui"],
        body: ["var(--font-body)", "ui-sans-serif", "system-ui"],
      },
    },
  },
  plugins: [],
};

export default config;
