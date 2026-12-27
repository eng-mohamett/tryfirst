import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: { extend: { colors: { brand: { navy: "#0B1F3B", green: "#22C55E", deep: "#13834B", mint: "#E8F7EF" } }, fontFamily: { sans: ["Arial", "sans-serif"] } } },
  plugins: []
};
export default config;
