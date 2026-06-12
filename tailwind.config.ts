import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        border: "hsl(var(--border))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        navy: {
          DEFAULT: "#0B1120",
          50: "#151D32",
          100: "#1A2340",
          200: "#1E2A4A"
        },
        neon: {
          blue: "#3B82F6",
          cyan: "#22D3EE",
          glow: "#60A5FA"
        },
        primary: { DEFAULT: "#3B82F6", dark: "#2563EB" },
        success: "#10B981",
        warning: "#F59E0B",
        danger: "#EF4444"
      },
      boxShadow: {
        premium: "0 24px 70px rgba(15, 23, 42, 0.12)",
        glass: "0 8px 32px rgba(0, 0, 0, 0.12), inset 0 1px 0 rgba(255, 255, 255, 0.08)",
        "glass-lg": "0 16px 48px rgba(0, 0, 0, 0.18), inset 0 1px 0 rgba(255, 255, 255, 0.06)",
        glow: "0 0 20px rgba(59, 130, 246, 0.35)",
        "glow-sm": "0 0 12px rgba(59, 130, 246, 0.25)",
        "glow-green": "0 0 16px rgba(16, 185, 129, 0.35)",
        "glow-amber": "0 0 16px rgba(245, 158, 11, 0.35)",
        "glow-red": "0 0 16px rgba(239, 68, 68, 0.35)",
        float: "0 20px 60px rgba(0, 0, 0, 0.25), 0 0 0 1px rgba(255, 255, 255, 0.05)"
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "mesh-light": "linear-gradient(135deg, rgba(59,130,246,0.08) 0%, transparent 50%, rgba(34,211,238,0.06) 100%)",
        "mesh-dark": "linear-gradient(135deg, rgba(59,130,246,0.12) 0%, transparent 40%, rgba(34,211,238,0.08) 100%)"
      },
      animation: {
        "pulse-glow": "pulse-glow 2s ease-in-out infinite",
        shimmer: "shimmer 2s linear infinite"
      },
      keyframes: {
        "pulse-glow": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.6" }
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" }
        }
      }
    }
  },
  plugins: []
};

export default config;
