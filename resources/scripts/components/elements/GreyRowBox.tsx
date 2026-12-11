import styled from 'styled-components/macro';
import tw from 'twin.macro';

export default styled.div<{ $hoverable?: boolean }>`
    ${tw`flex rounded-xl no-underline text-[#ededed] items-center bg-[#0a0a0a] p-4 border border-[#1f1f1f] transition-colors duration-150 overflow-hidden`};

    ${(props) => props.$hoverable !== false && tw`hover:border-[#2e2e2e]`};

    & .icon {
        ${tw`rounded-lg w-12 h-12 flex items-center justify-center text-[#ededed] p-3`};
        background-color: rgba(255, 255, 255, 0.06);
    }
`;
