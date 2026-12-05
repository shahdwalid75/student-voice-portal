/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: { bg: "var(--bg)", card: "var(--card)", tx: "var(--tx)", mut: "var(--mut)", bd: "var(--bd)", pri: "var(--pri)", pri2: "var(--pri2)", acc: "var(--acc)", soft: "var(--soft)" },
      fontFamily: { sans: ['"IBM Plex Sans Arabic"', "Segoe UI", "Tahoma", "sans-serif"], serif: ["Amiri", '"Noto Naskh Arabic"', "serif"] },
    },
  },
  plugins: [],
};
