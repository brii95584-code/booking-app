import tailwindcssAnimate from "tailwindcss-animate";

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        card: "hsl(var(--card))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: "hsl(var(--accent))",
        border: "hsl(var(--border))",
        ring: "hsl(var(--ring))",
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        luxcream: "hsl(var(--lux-cream))",
        luxgold: {
          DEFAULT: "hsl(var(--lux-gold))",
          soft: "hsl(var(--lux-gold-soft))",
        },
        luxbrown: {
          DEFAULT: "hsl(var(--lux-brown))",
          dark: "hsl(var(--lux-brown-dark))",
        },
      },
      borderRadius: {
        DEFAULT: "var(--radius)",
      },
      fontFamily: {
        heading: "var(--font-heading)",
        body: "var(--font-body)",
        display: "var(--font-display)",
      },
    },
  },
  plugins: [tailwindcssAnimate],
};
