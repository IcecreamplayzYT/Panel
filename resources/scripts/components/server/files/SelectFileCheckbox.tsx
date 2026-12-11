import React from 'react';
import classNames from 'classnames';
import { ServerContext } from '@/state/server';

export const FileActionCheckbox: React.FC<{
    checked: boolean;
    onChange: (checked: boolean) => void;
    ariaLabel?: string;
    className?: string;
}> = ({ checked, onChange, ariaLabel, className }) => (
    <button
        type={'button'}
        role={'checkbox'}
        aria-checked={checked}
        aria-label={ariaLabel}
        onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onChange(!checked);
        }}
        className={classNames(
            'flex h-5 w-5 shrink-0 items-center justify-center rounded-md transition focus:outline-none focus-visible:ring-2 focus-visible:ring-white/25',
            checked
                ? 'bg-[#ffffff] text-[#000000] ring-1 ring-inset ring-[#ffffff]'
                : 'bg-white/10 text-transparent ring-1 ring-inset ring-white/15 hover:bg-white/15',
            className
        )}
    >
        <svg viewBox={'0 0 14 14'} fill={'none'} className={'h-3.5 w-3.5'} aria-hidden={'true'}>
            <path
                d={'M3 7.5L5.75 10.25L11 4'}
                stroke={'currentColor'}
                strokeWidth={2.5}
                strokeLinecap={'round'}
                strokeLinejoin={'round'}
            />
        </svg>
    </button>
);

export default ({ name }: { name: string }) => {
    const isChecked = ServerContext.useStoreState((state) => state.files.selectedFiles.indexOf(name) >= 0);
    const appendSelectedFile = ServerContext.useStoreActions((actions) => actions.files.appendSelectedFile);
    const removeSelectedFile = ServerContext.useStoreActions((actions) => actions.files.removeSelectedFile);

    return (
        <div className={'flex-none pl-4 pr-2 py-2 flex items-center'}>
            <FileActionCheckbox
                ariaLabel={`Select ${name}`}
                checked={isChecked}
                onChange={(next) => {
                    if (next) {
                        appendSelectedFile(name);
                    } else {
                        removeSelectedFile(name);
                    }
                }}
            />
        </div>
    );
};
