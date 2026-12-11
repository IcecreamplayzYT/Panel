import tw from 'twin.macro';
import { createGlobalStyle } from 'styled-components/macro';
// @ts-expect-error untyped font file
import font from '@fontsource-variable/ibm-plex-sans/files/ibm-plex-sans-latin-wght-normal.woff2';

export default createGlobalStyle`
    @font-face {
        font-family: 'IBM Plex Sans';
        font-style: normal;
        font-display: swap;
        font-weight: 100 700;
        src: url(${font}) format('woff2-variations');
        unicode-range: U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD;
    }

    :root {
        color-scheme: dark;
    }

    html,
    body {
        background-color: #000000;
        color: #ededed;
        -webkit-font-smoothing: antialiased;
        -moz-osx-font-smoothing: grayscale;
    }

    body {
        ${tw`font-sans bg-black text-neutral-100`};
        letter-spacing: -0.005em;
    }

    h1, h2, h3, h4, h5, h6 {
        ${tw`font-medium tracking-tight font-header text-neutral-100`};
    }

    p {
        ${tw`text-neutral-200 leading-snug font-sans`};
    }

    form {
        ${tw`m-0`};
    }

    textarea {
        resize: none !important;
    }

    :focus {
        outline: none;
    }

    :focus-visible {
        outline: 2px solid #ededed;
        outline-offset: 2px;
    }

    .tabular-nums {
        font-variant-numeric: tabular-nums;
    }

    .text-start {
        text-align: start;
    }

    .text-end {
        text-align: end;
    }

    [dir='rtl'] .text-start,
    [dir='rtl'] .rtl-align-end {
        text-align: right;
    }

    [dir='rtl'] .text-end {
        text-align: left;
    }

    [dir='rtl'] div[dir='ltr']:not(.text-center):not(.text-left),
    [dir='rtl'] p[dir='ltr']:not(.text-center):not(.text-left),
    [dir='rtl'] dd[dir='ltr']:not(.text-center):not(.text-left),
    [dir='rtl'] span[dir='ltr']:not(.text-center):not(.text-left) {
        text-align: right;
    }

    [dir='rtl'] .xterm [dir='ltr'],
    [dir='rtl'] .monaco-editor [dir='ltr'],
    [dir='rtl'] pre [dir='ltr'],
    [dir='rtl'] pre[dir='ltr'] {
        text-align: left;
    }

    .border-e {
        border-inline-end-width: 1px;
        border-inline-end-style: solid;
    }

    .border-s {
        border-inline-start-width: 1px;
        border-inline-start-style: solid;
    }

    [dir='rtl'] .rtl-flip {
        transform: scaleX(-1);
    }

    input[type=number]::-webkit-outer-spin-button,
    input[type=number]::-webkit-inner-spin-button {
        -webkit-appearance: none !important;
        margin: 0;
    }

    input[type=number] {
        -moz-appearance: textfield !important;
    }

    /* Scroll Bar Style */
    ::-webkit-scrollbar {
        background: transparent;
        width: 12px;
        height: 12px;
    }

    ::-webkit-scrollbar-thumb {
        border: solid 3px transparent;
        background-clip: padding-box;
        border-radius: 9999px;
        background-color: #262626;
    }

    ::-webkit-scrollbar-thumb:hover {
        background-color: #404040;
    }

    ::-webkit-scrollbar-track-piece {
        margin: 4px 0;
    }

    ::-webkit-scrollbar-corner {
        background: transparent;
    }
`;
