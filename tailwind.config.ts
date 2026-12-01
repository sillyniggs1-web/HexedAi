import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: { bg: "#07080c", ac: "#7c8cff", ac2: "#b07cff", ok: "#5fe3b0", bad: "#ff7a8a", tx2: "#a4a9ba", tx3: "#6f7487" },
      fontFamily: { sans: ["var(--font-inter)", "Roboto", "system-ui", "sans-serif"], mono: ["ui-monospace", "SF Mono", "Roboto Mono", "monospace"] },
      borderRadius: { g20: "20px", g24: "24px", g28: "28px", g32: "32px" },
      transitionTimingFunction: { spring: "cubic-bezier(.34,1.4,.5,1)" },
      keyframes: {
        drift: { to: { transform: "translate(8vmax,6vmax) scale(1.15)" } },
        pulseDot: { "50%": { transform: "scale(1.6)", opacity: ".5" } },
        rise: { from: { opacity: "0", transform: "translateY(8px)" } },
        sheet: { from: { opacity: "0", transform: "translateY(60px)" } },
        fade: { from: { opacity: "0" } },
      },
      animation: { drift: "drift 28s ease-in-out infinite alternate", pulseDot: "pulseDot 1.4s ease-in-out infinite", rise: "rise .35s ease both", sheet: "sheet .45s cubic-bezier(.34,1.4,.5,1)", fade: "fade .25s" },
    },
  },
  plugins: [],
};
export default config;
