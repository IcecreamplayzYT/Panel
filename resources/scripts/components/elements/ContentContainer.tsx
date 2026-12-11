import styled from 'styled-components/macro';
import tw from 'twin.macro';

const ContentContainer = styled.div`
    max-width: 1280px;
    ${tw`w-full mx-auto px-4 sm:px-8`};
`;
ContentContainer.displayName = 'ContentContainer';

export default ContentContainer;
