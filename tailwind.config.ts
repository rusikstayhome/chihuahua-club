import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        cream: "#FBF6EB",
        surface: "#F4EBDA",
        "surface-deep": "#EDE1CB",
        caramel: "#C98A3D",
        "caramel-deep": "#A86F2C",
        golden: "#E3A857",
        ink: "#3B2A1A",
        "ink-soft": "#7A6650",
        "role-support": "#4E8FCB",
        "role-qa": "#5FA86B",
        "role-design": "#E8735A",
        "role-coding": "#8E6FC7",
        "role-automation": "#D9A62E",
      },
      fontFamily: {
        sans: [
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
        mono: [
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "Consolas",
          "monospace",
        ],
      },
      boxShadow: {
        card: "0 1px 2px rgba(59, 42, 26, 0.06), 0 6px 20px rgba(59, 42, 26, 0.07)",
        pop: "0 2px 6px rgba(59, 42, 26, 0.10), 0 12px 32px rgba(59, 42, 26, 0.14)",
      },
      borderRadius: {
        xl2: "1.25rem",
      },
    },
  },
  plugins: [],
};

export default config;
