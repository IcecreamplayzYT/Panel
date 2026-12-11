import React from 'react';

interface ChartBlockProps {
    title: string;
    legend?: React.ReactNode;
    children: React.ReactNode;
}

export default ({ title, legend, children }: ChartBlockProps) => (
    <div className={'bg-[#0a0a0a] border border-[#1f1f1f] rounded-xl overflow-hidden'}>
        <div className={'flex items-center justify-between px-4 py-3 border-b border-[#1f1f1f]'}>
            <h3 className={'text-sm font-medium text-[#ededed]'}>{title}</h3>
            {legend && <div className={'text-sm flex items-center gap-3 text-[#888888]'}>{legend}</div>}
        </div>
        <div className={'p-4'}>{children}</div>
    </div>
);
