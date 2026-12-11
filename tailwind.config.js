const colors = require('tailwindcss/colors');

const gray = {
    50: '#fafafa',
    100: '#ededed',
    200: '#d4d4d4',
    300: '#a1a1a1',
    400: '#888888',
    500: '#525252',
    600: '#262626',
    700: '#171717',
    800: '#0a0a0a',
    900: '#050505',
};

module.exports = {
    content: [
        './resources/scripts/**/*.{js,ts,tsx}',
    ],
    theme: {
        extend: {
            fontFamily: {
                header: ['"IBM Plex Sans"', '"Roboto"', 'system-ui', 'sans-serif'],
                sans: ['"IBM Plex Sans"', '"Roboto"', 'system-ui', '-apple-system', 'sans-serif'],
            },
            colors: {
                black: '#000000',
                white: '#ffffff',
                canvas: '#000000',
                surface: '#0a0a0a',
                'surface-elevated': '#111111',
                'surface-active': '#1a1a1a',
                hairline: '#1f1f1f',
                'hairline-strong': '#262626',
                ink: '#ededed',
                'ink-muted': '#888888',
                // "primary" and "neutral" are deprecated, prefer the use of "blue" and "gray"
                // in new code.
                primary: colors.blue,
                gray: gray,
                neutral: gray,
                cyan: colors.cyan,
            },
            fontSize: {
                '2xs': '0.625rem',
            },
            transitionDuration: {
                250: '250ms',
            },
            borderColor: (theme) => ({
                default: theme('colors.hairline', '#1f1f1f'),
            }),
        },
    },
    plugins: [
        require('@tailwindcss/line-clamp'),
        require('@tailwindcss/forms')({
            strategy: 'class',
        }),
    ],
};
