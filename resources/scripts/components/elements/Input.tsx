import styled, { css } from 'styled-components/macro';
import tw from 'twin.macro';

export interface Props {
    isLight?: boolean;
    hasError?: boolean;
}

const light = css<Props>`
    ${tw`bg-white border-neutral-200 text-neutral-800`};
    &:focus {
        border-color: rgba(0, 0, 0, 0.3);
    }

    &:disabled {
        ${tw`bg-neutral-100 border-neutral-200`};
    }
`;

const checkboxStyle = css<Props>`
    ${tw`cursor-pointer appearance-none inline-block align-middle select-none flex-shrink-0 w-5 h-5 rounded-md border`};
    border-color: rgba(255, 255, 255, 0.15);
    background-color: rgba(255, 255, 255, 0.1);
    color-adjust: exact;
    background-origin: border-box;
    transition: all 100ms ease;

    &:checked {
        ${tw`border-white bg-white bg-no-repeat bg-center`};
        background-image: url("data:image/svg+xml,%3csvg viewBox='0 0 16 16' fill='none' stroke='%23000000' stroke-width='2.5' stroke-linecap='round' stroke-linejoin='round' xmlns='http://www.w3.org/2000/svg'%3e%3cpath d='M3.5 8.5l3 3 6-6.5'/%3e%3c/svg%3e");
        background-size: 80% 80%;
    }

    &:focus-visible {
        ${tw`outline-none`};
        box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.25);
    }
`;

const inputStyle = css<Props>`
    resize: none;
    ${tw`appearance-none outline-none w-full min-w-0`};
    ${tw`px-3 py-2 border-none rounded-lg text-sm transition-all duration-150 text-white shadow-none`};
    background-color: rgba(255, 255, 255, 0.06);

    &::placeholder {
        color: rgba(255, 255, 255, 0.35);
    }

    & + .input-help {
        ${tw`mt-1.5 text-sm`};
        color: ${(props) => (props.hasError ? '#ff6166' : '#888888')};
    }

    &:required,
    &:invalid {
        ${tw`shadow-none`};
    }

    &:not(:disabled):not(:read-only):focus {
        box-shadow: 0 0 0 2px ${(props) => (props.hasError ? '#ff6166' : 'rgba(255, 255, 255, 0.25)')};
    }

    &:disabled {
        ${tw`opacity-50 cursor-not-allowed`};
    }

    ${(props) => props.isLight && light};
    ${(props) =>
        props.hasError &&
        css`
            color: #ff6166;
            box-shadow: 0 0 0 1px rgba(255, 97, 102, 0.6);
        `};
`;

const Input = styled.input<Props>`
    &:not([type='checkbox']):not([type='radio']) {
        ${inputStyle};
    }

    &[type='checkbox'],
    &[type='radio'] {
        ${checkboxStyle};

        &[type='radio'] {
            ${tw`rounded-full`};
        }
    }
`;
const Textarea = styled.textarea<Props>`
    ${inputStyle}
`;

export { Textarea };
export default Input;
