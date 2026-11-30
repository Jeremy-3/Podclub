/** @type {import('tailwindcss').Config} */
export default {
  content: [ "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",],
  theme: {
    extend: {
      colors: {
        paper: "rgb(var(--color-paper) / <alpha-value>)",
        cream: "rgb(var(--color-cream) / <alpha-value>)",
        ink: "rgb(var(--color-ink) / <alpha-value>)",
        "ink-soft": "rgb(var(--color-ink-soft) / <alpha-value>)",
        tangerine: "rgb(var(--color-tangerine) / <alpha-value>)",
        "tangerine-dark": "rgb(var(--color-tangerine-dark) / <alpha-value>)",
        "tangerine-deep": "rgb(var(--color-tangerine-deep) / <alpha-value>)",
        plum: "rgb(var(--color-plum) / <alpha-value>)",
        olive: "rgb(var(--color-olive) / <alpha-value>)",
        line: "rgb(var(--color-line) / <alpha-value>)",
        cinematic: {
          carbon: "#181818",
          espresso: "#281818",
          roast: "#583828",
          bark: "#685858",
          taupe: "#786858",
          copper: "#987868",
          amber: "#B88050",
          ember: "#FF7712",
          flare: "#F3650D",
        },
      },
      fontFamily: {
        display: ["Georgia", "Times New Roman", "serif"],
        sans: ["Inter", "Segoe UI", "sans-serif"],
      },
      boxShadow: {
        card: "0 18px 50px rgba(50, 37, 26, 0.08)",
        float: "0 24px 70px rgba(50, 37, 26, 0.14)",
      },
    },
  },
  plugins: [],
}

