import React, { memo } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { IconProp } from '@fortawesome/fontawesome-svg-core';
import tw from 'twin.macro';
import isEqual from 'react-fast-compare';

interface Props {
    icon?: IconProp;
    title: string | React.ReactNode;
    className?: string;
    children: React.ReactNode;
}

const TitledGreyBox = ({ icon, title, children, className }: Props) => (
    <div css={tw`rounded-xl border border-[#1f1f1f] bg-[#0a0a0a]`} className={className}>
        <div css={tw`bg-[#050505] rounded-t-xl px-5 py-3.5 border-b border-[#1f1f1f]`}>
            {typeof title === 'string' ? (
                <p css={tw`text-sm font-medium text-[#ededed]`}>
                    {icon && <FontAwesomeIcon icon={icon} css={tw`mr-2 text-[#888888]`} />}
                    {title}
                </p>
            ) : (
                title
            )}
        </div>
        <div css={tw`p-5`}>{children}</div>
    </div>
);

export default memo(TitledGreyBox, isEqual);
