import React, { useContext } from 'react';
import { DialogContext } from './';
import { useDeepCompareEffect } from '@/plugins/useDeepCompareEffect';

export default ({ children }: { children: React.ReactNode }) => {
    const { setFooter } = useContext(DialogContext);

    useDeepCompareEffect(() => {
        setFooter(
            <div
                className={
                    'px-6 py-3.5 bg-[#08080a] border-t border-white/10 flex items-center justify-end space-x-2 rounded-b-xl'
                }
            >
                {children}
            </div>
        );
    }, [children]);

    return null;
};
