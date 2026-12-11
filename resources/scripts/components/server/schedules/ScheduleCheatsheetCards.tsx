import React from 'react';

const EXAMPLES = [
    ['*/5 * * * *', 'Every 5 minutes'],
    ['0 */1 * * *', 'Every hour'],
    ['0 8-12 * * *', 'Hour range (8am–12pm)'],
    ['0 0 * * *', 'Once a day'],
    ['0 0 * * MON', 'Every Monday'],
];

const SPECIALS = [
    ['*', 'Any value'],
    [',', 'Value list separator'],
    ['-', 'Range of values'],
    ['/', 'Step values'],
];

export default () => (
    <div
        className={
            'grid grid-cols-1 md:grid-cols-2 border border-[#1f1f1f] rounded-lg overflow-hidden divide-y md:divide-y-0 md:divide-x rtl:md:divide-x-reverse divide-[#1f1f1f] bg-[#0a0a0a]'
        }
    >
        <div>
            <div className={'px-4 py-2.5 border-b border-[#1f1f1f] text-sm font-medium text-[#ededed]'}>Examples</div>
            <div className={'divide-y divide-[#1f1f1f] text-sm'}>
                {EXAMPLES.map(([expr, desc]) => (
                    <div key={expr} className={'px-4 py-2 flex items-center justify-between gap-3'}>
                        <code className={'font-mono text-[#ededed]'} dir={'ltr'}>
                            {expr}
                        </code>
                        <span className={'text-[#888888]'}>{desc}</span>
                    </div>
                ))}
            </div>
        </div>
        <div>
            <div className={'px-4 py-2.5 border-b border-[#1f1f1f] text-sm font-medium text-[#ededed]'}>
                Special Characters
            </div>
            <div className={'divide-y divide-[#1f1f1f] text-sm'}>
                {SPECIALS.map(([char, desc]) => (
                    <div key={char} className={'px-4 py-2 flex items-center justify-between gap-3'}>
                        <code className={'font-mono text-[#ededed]'} dir={'ltr'}>
                            {char}
                        </code>
                        <span className={'text-[#888888]'}>{desc}</span>
                    </div>
                ))}
            </div>
        </div>
    </div>
);
