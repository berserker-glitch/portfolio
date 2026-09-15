/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                background: '#0B0D0F',
                foreground: '#F1F4F2',
                primary: '#B8C9A5',
                muted: '#171B1C',
                'muted-foreground': '#A0A9A4',
            },
            fontFamily: {
                sans: ['Space Grotesk', 'sans-serif'],
                serif: ['Instrument Serif', 'serif'],
                mono: ['JetBrains Mono', 'monospace'],
            },
        },
    },
    plugins: [],
}
