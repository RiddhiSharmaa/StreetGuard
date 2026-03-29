/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        primary: "var(--primary)",
        "primary-dark": "var(--primary-dark)",
        "primary-light": "var(--primary-light)",
        accent: "var(--accent)",
        urgent: "var(--urgent)",
        medium: "var(--medium)",
        low: "var(--low)",
        stone: {
          50: "var(--neutral-50)",
          100: "var(--neutral-100)",
          200: "var(--neutral-200)",
          400: "var(--neutral-400)",
          600: "var(--neutral-600)",
          800: "var(--neutral-800)",
          900: "var(--neutral-900)"
        }
      },
      fontFamily: {
        display: ["Fraunces", "serif"],
        sans: ["DM Sans", "sans-serif"]
      },
      boxShadow: {
        soft: "0 14px 40px rgba(28, 25, 23, 0.08)"
      }
    },
  },
  plugins: [],
};
