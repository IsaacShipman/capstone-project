/** @type {import('tailwindcss').Config} */
module.exports = {
    darkMode: 'class',
    content: ['./src/**/*.{js,jsx,ts,tsx}'],
    theme: {
        extend: {
            keyframes: {
                pulseGlow: {
                    '0%, 100%': {
                        boxShadow: '0 1px 1px 1px rgba(25, 118, 210, 0.2)',
                    },
                    '50%': {
                        boxShadow: '0 1px 10px 1px rgba(25, 118, 210, 0.4)',
                    },
                },
            },
            animation: {
                'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
            },
        },
    },
    plugins: [],
};
