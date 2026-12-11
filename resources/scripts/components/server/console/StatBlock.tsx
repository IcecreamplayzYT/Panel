import React from 'react';
import Icon from '@/components/elements/Icon';
import { IconDefinition } from '@fortawesome/free-solid-svg-icons';
import classNames from 'classnames';
import useFitText from 'use-fit-text';
import CopyOnClick from '@/components/elements/CopyOnClick';

interface StatBlockProps {
    title: string;
    copyOnClick?: string;
    color?: string | undefined;
    icon: IconDefinition;
    children: React.ReactNode;
    className?: string;
}

export default ({ title, copyOnClick, icon, className, children }: StatBlockProps) => {
    const { fontSize, ref } = useFitText({ minFontSize: 10, maxFontSize: 22 });

    return (
        <CopyOnClick text={copyOnClick}>
            <div
                className={classNames(
                    'flex items-center gap-3 rounded-xl bg-[#0a0a0a] border border-[#1f1f1f] px-4 py-3',
                    className
                )}
            >
                <div className={'flex-shrink-0 w-9 h-9 rounded-lg bg-white/5 flex items-center justify-center'}>
                    <Icon icon={icon} className={'w-4 h-4 text-[#888888]'} />
                </div>
                <div className={'flex flex-col justify-center overflow-hidden w-full'}>
                    <p className={'text-sm text-[#888888]'}>{title}</p>
                    <div
                        ref={ref}
                        className={'h-6 w-full font-medium text-[#ededed] tabular-nums truncate'}
                        style={{ fontSize }}
                    >
                        {children}
                    </div>
                </div>
            </div>
        </CopyOnClick>
    );
};
