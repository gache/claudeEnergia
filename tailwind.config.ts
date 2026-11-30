import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Primary brand — professional deep blue
        brand: {
          50:  "#f0f7ff",
          100: "#e0efff",
          200: "#bae0ff",
          300: "#7fc8ff",
          400: "#47b0ff",
          500: "#0f4c75",
          600: "#0c3a5a",
          700: "#082d47",
          800: "#051f33",
          900: "#031620",
          950: "#001119",
        },
        // Sidebar specific — premium dark blue
        navy: {
          50:  "#f5f8fc",
          100: "#eef3f9",
          200: "#dce5f2",
          300: "#bfc9e0",
          400: "#8fa3cc",
          500: "#4f5a7a",
          600: "#374557",
          700: "#0f1f45",
          800: "#0a1530",
          900: "#050d20",
          950: "#030810",
        },
        // HC accent — executive light blue
        hc: {
          50:  "#eff6ff",
          100: "#dbeafe",
          200: "#bfdbfe",
          300: "#93c5fd",
          400: "#60a5fa",
          500: "#3b82f6",
          600: "#2563eb",
          700: "#1d4ed8",
          800: "#1e40af",
          900: "#1e3a8a",
        },
        // HP accent — executive red
        hp: {
          50:  "#fef2f2",
          100: "#fee2e2",
          200: "#fecaca",
          300: "#fca5a5",
          400: "#f87171",
          500: "#ef4444",
          600: "#dc2626",
          700: "#b91c1c",
          800: "#991b1b",
          900: "#7f1d1d",
        },
        // Success / savings
        savings: {
          50:  "#ecfdf5",
          100: "#d1fae5",
          200: "#a7f3d0",
          500: "#10b981",
          600: "#059669",
          700: "#047857",
        },
        // Legacy green (kept for compatibility)
        energia: {
          50:  "#f0fdf4",
          100: "#dcfce7",
          200: "#bbf7d0",
          300: "#86efac",
          400: "#4ade80",
          500: "#22c55e",
          600: "#16a34a",
          700: "#15803d",
          800: "#166534",
          900: "#14532d",
        },
      },
      fontFamily: {
        sans: ["Plus Jakarta Sans", "system-ui", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "sans-serif"],
        display: ["Geist Mono", "JetBrains Mono", "system-ui", "monospace"],
        mono: ["JetBrains Mono", "var(--font-jetbrains)", "Fira Code", "ui-monospace", "monospace"],
      },
      boxShadow: {
        "card":      "0 1px 3px 0 rgba(0,0,0,.08), 0 1px 2px -1px rgba(0,0,0,.08)",
        "card-md":   "0 4px 12px rgba(0,0,0,.08), 0 2px 6px rgba(0,0,0,.06)",
        "card-lg":   "0 10px 25px rgba(0,0,0,.1), 0 4px 12px rgba(0,0,0,.07)",
        "card-xl":   "0 20px 40px rgba(0,0,0,.12), 0 8px 16px rgba(0,0,0,.08)",
        "glow-hc":   "0 0 24px rgba(59,130,246,.35), inset 0 1px 0 rgba(255,255,255,.2)",
        "glow-hp":   "0 0 24px rgba(255,127,80,.30), inset 0 1px 0 rgba(255,255,255,.2)",
        "glow-brand":"0 0 24px rgba(15,76,117,.25), inset 0 1px 0 rgba(255,255,255,.15)",
      },
      // Animaciones: definidas en app/globals.css (tokens --ease-out/--dur-*, .escalonado, .animate-aparecer)
      backgroundImage: {
        "gradient-brand":   "linear-gradient(135deg, #0f4c75 0%, #082d47 50%, #051f33 100%)",
        "gradient-hc":      "linear-gradient(135deg, #93c5fd 0%, #3b82f6 100%)",
        "gradient-hp":      "linear-gradient(135deg, #f87171 0%, #dc2626 100%)",
        "gradient-savings": "linear-gradient(135deg, #10b981 0%, #059669 100%)",
        "gradient-subtle":  "linear-gradient(to bottom, rgba(15,76,117,0.03) 0%, rgba(0,180,216,0.02) 100%)",
      },
      backdropBlur: {
        "xs": "2px",
        "sm": "4px",
        "md": "8px",
        "lg": "12px",
        "xl": "16px",
      },
    },
  },
  plugins: [],
};

export default config;
