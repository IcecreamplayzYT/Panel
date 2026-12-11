import React from 'react';
import styled, { css } from 'styled-components/macro';
import tw from 'twin.macro';
import Spinner from '@/components/elements/Spinner';

interface Props {
    isLoading?: boolean;
    size?: 'xsmall' | 'small' | 'large' | 'xlarge';
    color?: 'green' | 'red' | 'primary' | 'grey';
    isSecondary?: boolean;
}

const ButtonStyle = styled.button<Omit<Props, 'isLoading'>>`
    ${tw`relative inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors duration-150 border select-none whitespace-nowrap`};

    ${(props) =>
        ((!props.isSecondary && !props.color) || props.color === 'primary') &&
        css<Props>`
            ${(props) =>
                !props.isSecondary &&
                css`
                    background-color: #ffffff;
                    border-color: #ffffff;
                    color: #000000;
                `};

            &:hover:not(:disabled) {
                ${(props) =>
                    !props.isSecondary &&
                    css`
                        background-color: #e5e5e5;
                        border-color: #e5e5e5;
                    `};
            }
        `};

    ${(props) =>
        props.color === 'grey' &&
        css`
            background-color: #0a0a0a;
            border-color: #262626;
            color: #ededed;

            &:hover:not(:disabled) {
                background-color: #141414;
                border-color: #3a3a3a;
            }
        `};

    ${(props) =>
        props.color === 'green' &&
        css<Props>`
            background-color: #ffffff;
            border-color: #ffffff;
            color: #000000;

            &:hover:not(:disabled) {
                background-color: #e5e5e5;
                border-color: #e5e5e5;
            }
        `};

    ${(props) =>
        props.color === 'red' &&
        css<Props>`
            background-color: transparent;
            border-color: transparent;
            color: #ff6166;

            &:hover:not(:disabled) {
                background-color: rgba(255, 97, 102, 0.1);
                border-color: transparent;
            }
        `};

    ${(props) => props.size === 'xsmall' && tw`px-2.5 py-1 text-xs`};
    ${(props) => (!props.size || props.size === 'small') && tw`px-3.5 py-2 text-sm`};
    ${(props) => props.size === 'large' && tw`px-4 py-2.5 text-sm`};
    ${(props) => props.size === 'xlarge' && tw`px-4 py-3 w-full text-sm`};

    ${(props) =>
        props.isSecondary &&
        css<Props>`
            background-color: #0a0a0a;
            border-color: #262626;
            color: #ededed;

            &:hover:not(:disabled) {
                background-color: #141414;
                border-color: #3a3a3a;
                color: #ffffff;
                ${(props) =>
                    props.color === 'red' &&
                    css`
                        background-color: rgba(255, 97, 102, 0.1);
                        border-color: rgba(255, 97, 102, 0.25);
                        color: #ff6166;
                    `};
                ${(props) =>
                    props.color === 'primary' &&
                    css`
                        background-color: #ffffff;
                        border-color: #ffffff;
                        color: #000000;
                    `};
            }
        `};

    &:focus-visible {
        outline: 2px solid rgba(255, 255, 255, 0.35);
        outline-offset: 2px;
    }

    &:disabled {
        opacity: 0.45;
        cursor: not-allowed;
    }
`;

type ComponentProps = Omit<JSX.IntrinsicElements['button'], 'ref' | keyof Props> & Props;

const Button: React.FC<ComponentProps> = ({ children, isLoading, ...props }) => (
    <ButtonStyle {...props}>
        {isLoading && (
            <div css={tw`flex absolute justify-center items-center w-full h-full left-0 top-0`}>
                <Spinner size={'small'} />
            </div>
        )}
        <span css={isLoading ? tw`text-transparent` : undefined}>{children}</span>
    </ButtonStyle>
);

type LinkProps = Omit<JSX.IntrinsicElements['a'], 'ref' | keyof Props> & Props;

const LinkButton: React.FC<LinkProps> = (props) => <ButtonStyle as={'a'} {...props} />;

export { LinkButton, ButtonStyle };
export default Button;
