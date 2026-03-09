import type { Config } from "tailwindcss";

const config: Config = {
    content: [
        "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            colors: {
                "primary": "#137fec",
                "primary-dark": "#0f65bd",
                "primary-light": "#e0effd",
                "secondary": "#4c739a",
                "background-light": "#f6f7f8",
                "background-dark": "#101922",
                "surface-light": "#ffffff",
                "surface-dark": "#1a2634",
                "text-main": "#0d141b",
                "text-sub": "#4c739a",
                "border-light": "#e2e8f0",
                "success": "#078838",
                "warning": "#e6a23c",
                "danger": "#f56c6c",
                "accent-purple": "#8b5cf6",
                "accent-purple-light": "#f3e8ff",
                "accent-green": "#10b981",
                "accent-green-light": "#d1fae5",
                "accent-orange": "#f59e0b",
                "accent-orange-light": "#fef3c7",
            },
            fontFamily: {
                "display": ["Manrope", "sans-serif"]
            },
        },
    },
    plugins: [],
};
export default config;
