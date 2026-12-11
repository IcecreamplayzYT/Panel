import React from 'react';
import { useStoreActions, useStoreState } from '@/state/hooks';
import { AdminAlert } from '@/components/admin/AdminElements';
import classNames from 'classnames';

export const DashboardFlash: React.FC<{ byKey?: string; className?: string }> = ({ byKey, className }) => {
    const flashes = useStoreState((state) =>
        state.flashes.items.filter((flash) => (byKey ? flash.key === byKey : true))
    );
    const clearFlashes = useStoreActions((actions) => actions.flashes.clearFlashes);

    if (!flashes.length) {
        return null;
    }

    return (
        <div className={classNames('space-y-2', className)}>
            {flashes.map((flash, idx) => (
                <AdminAlert
                    key={flash.id || `${flash.type}-${idx}`}
                    type={
                        flash.type === 'error'
                            ? 'error'
                            : flash.type === 'success'
                            ? 'success'
                            : flash.type === 'warning'
                            ? 'warning'
                            : 'info'
                    }
                    message={flash.message}
                    onDismiss={byKey ? () => clearFlashes(byKey) : undefined}
                />
            ))}
        </div>
    );
};

export default DashboardFlash;
