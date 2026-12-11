import React from 'react';
import classNames from 'classnames';
import Checkbox from '@/components/elements/Checkbox';
import { useStoreState } from 'easy-peasy';

interface Props {
    permission: string;
    disabled: boolean;
}

const PermissionRow = ({ permission, disabled }: Props) => {
    const [key, pkey] = permission.split('.', 2);
    const permissions = useStoreState((state) => state.permissions.data);

    return (
        <label
            htmlFor={`permission_${permission}`}
            className={classNames(
                'flex items-start gap-3 py-2.5 px-2 rounded-lg transition-colors select-none',
                disabled ? 'opacity-45 cursor-not-allowed' : 'cursor-pointer hover:bg-white/[0.04]'
            )}
        >
            <div className={'pt-0.5'}>
                <Checkbox id={`permission_${permission}`} name={'permissions'} value={permission} disabled={disabled} />
            </div>
            <div className={'flex-1 min-w-0'}>
                <p className={'text-sm font-medium text-[#ededed]'}>{pkey}</p>
                {permissions[key].keys[pkey].length > 0 && (
                    <p className={'text-sm text-[#888888] mt-0.5'}>{permissions[key].keys[pkey]}</p>
                )}
            </div>
        </label>
    );
};

export default PermissionRow;
