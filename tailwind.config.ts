import type { Config } from "tailwindcss";

const config: Config = {
    content: [
        "./pages/**/*.{js,ts,jsx,tsx,mdx}",
        "./components/**/*.{js,ts,jsx,tsx,mdx}",
        "./app/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            colors: {
                primary: "#61B482",
                secondary: "#FF9800",
                accent: "#FFEB3B",
                dark: "#253F4E",
            },
            fontFamily: {
                sans: ["var(--font-albert-sans)", "Inter", "sans-serif"],
            },
        },
    },
    plugins: [],
};
export default config;
