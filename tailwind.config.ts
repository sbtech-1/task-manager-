import type { Config } from "tailwindcss";
const colors = Object.fromEntries(
  ["sidebar","accent","canvas","paper","ink","secondary","muted","line","soft","nav","selected","success","overdue","warning","info"].map(color => [color, `rgb(var(--${color}) / <alpha-value>)`]),
);
export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors,
      borderRadius: { sm:"6px", DEFAULT:"6px", md:"6px", lg:"10px", xl:"10px" },
      fontFamily: { sans: ["Inter Variable", "Inter", "sans-serif"] },
    },
  },
  plugins: [],
} satisfies Config;
