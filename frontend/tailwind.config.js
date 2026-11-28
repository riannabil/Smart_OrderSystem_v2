/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Geist", "Inter", "system-ui", "sans-serif"],
        mono: ["Geist Mono", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      colors: {
        // Core PrepMaster Soft Minimalist Tokens
        background: "#F8F8F8",
        foreground: "#1F1F1F",
        surface: "#FFFFFF",
        "surface-bright": "#F9F9F9",
        "surface-container-lowest": "#FFFFFF",
        "surface-container-low": "#F3F3F3",
        "surface-container": "#EEEEEE",
        "surface-container-high": "#E8E8E8",
        "surface-container-highest": "#E2E2E2",
        "surface-dim": "#DADADA",
        "on-surface": "#1A1C1C",
        "on-surface-variant": "#444748",
        "on-background": "#1A1C1C",

        // Primary & Secondary
        primary: {
          DEFAULT: "#1F1F1F",
          foreground: "#FFFFFF",
        },
        "primary-dark": "#060607",
        "on-primary": "#FFFFFF",
        "primary-container": "#1F1F1F",
        "on-primary-container": "#888686",

        secondary: {
          DEFAULT: "#745B1C",
          foreground: "#FFFFFF",
        },
        "on-secondary": "#FFFFFF",
        "secondary-container": "#FFDB90",
        "on-secondary-container": "#795F20",
        "secondary-fixed": "#FFDF9C",
        "secondary-fixed-dim": "#E4C279",
        "brand-gold": "#D8B76F",

        // Accents & Feedback
        info: "#1AA6A3",
        "tertiary-container": "#002423",
        "on-tertiary-container": "#009794",
        success: "#567D58",
        error: "#BA1A1A",
        "error-container": "#FFDAD6",
        "on-error-container": "#93000A",
        destructive: {
          DEFAULT: "#BA1A1A",
          foreground: "#FFFFFF",
        },

        // Neutrals & shadcn/ui Compatibility Aliases
        border: "#E9E9E9",
        input: "#E9E9E9",
        ring: "#1F1F1F",
        outline: "#747878",
        "outline-variant": "#C4C7C7",
        muted: {
          DEFAULT: "#F1F1F1",
          foreground: "#858585",
        },
        "muted-foreground": "#858585",
        accent: {
          DEFAULT: "#F1F1F1",
          foreground: "#1F1F1F",
        },
        card: {
          DEFAULT: "#FFFFFF",
          foreground: "#1A1C1C",
        },
        popover: {
          DEFAULT: "#FFFFFF",
          foreground: "#1A1C1C",
        },
        "dark-panel": "#171717",

        // Semantic Status Colors
        "status-pending-bg": "#F5EBD4",
        "status-pending-fg": "#88651F",
        "status-paid-bg": "#E5EEE5",
        "status-paid-fg": "#567D58",
        "status-cooking-bg": "#F3EBDD",
        "status-cooking-fg": "#9A7135",
        "status-ready-bg": "#E2F1EF",
        "status-ready-fg": "#1A817D",
        "status-delivering-bg": "#E5EBF5",
        "status-delivering-fg": "#48658D",
        "status-cancelled-bg": "#F5E7E7",
        "status-cancelled-fg": "#A64E4E",
      },
      borderRadius: {
        sm: "0.125rem",
        DEFAULT: "0.25rem",
        md: "0.375rem",
        lg: "0.5rem",
        xl: "0.75rem",
      },
    },
  },
  plugins: [],
};
