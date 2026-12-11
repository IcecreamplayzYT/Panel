import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Subuser } from '@/state/server/subusers';
import RemoveSubuserButton from '@/components/server/users/RemoveSubuserButton';
import EditSubuserModal from '@/components/server/users/EditSubuserModal';
import Can from '@/components/elements/Can';
import { useStoreState } from 'easy-peasy';
import { AdminButton } from '@/components/admin/AdminElements';

interface Props {
    subuser: Subuser;
}

export default ({ subuser }: Props) => {
    const { t } = useTranslation('ui');
    const uuid = useStoreState((state) => state.user!.data!.uuid);
    const [visible, setVisible] = useState(false);

    const permissionCount = subuser.permissions.filter((permission) => permission !== 'websocket.connect').length;

    return (
        <div
            className={
                'px-5 py-4 flex flex-wrap sm:flex-nowrap items-center justify-between gap-4 hover:bg-[#111111] transition-colors'
            }
        >
            <EditSubuserModal subuser={subuser} visible={visible} onModalDismissed={() => setVisible(false)} />

            <div className={'flex items-center gap-3.5 min-w-0 flex-1'}>
                <div
                    className={
                        'w-9 h-9 rounded-full bg-white/[0.06] border border-white/10 overflow-hidden shrink-0 hidden sm:block'
                    }
                >
                    <img className={'w-full h-full object-cover'} src={`${subuser.image}?s=400`} alt={subuser.email} />
                </div>
                <div className={'min-w-0'}>
                    <p className={'text-sm font-medium text-[#ededed] text-start'}>
                        <span dir={'ltr'} className={'inline-block max-w-full truncate'}>
                            {subuser.email}
                        </span>
                    </p>
                    <p className={'text-sm text-[#888888] tabular-nums mt-0.5 text-start'}>
                        {permissionCount} {t('server.users.permissions', 'Permissions')}
                    </p>
                </div>
            </div>

            <div className={'flex items-center gap-6 shrink-0'}>
                <div className={'flex items-center gap-2 text-sm'}>
                    <span
                        className={`w-2 h-2 rounded-full ${subuser.twoFactorEnabled ? 'bg-[#22c55e]' : 'bg-[#f5a623]'}`}
                    />
                    <span className={subuser.twoFactorEnabled ? 'text-[#ededed]' : 'text-[#888888]'}>
                        {subuser.twoFactorEnabled
                            ? t('account.two_factor_enabled', '2FA Enabled')
                            : t('account.two_factor_disabled', '2FA Disabled')}
                    </span>
                </div>

                {subuser.uuid !== uuid && (
                    <div className={'flex items-center gap-2'}>
                        <Can action={'user.update'}>
                            <AdminButton variant={'secondary'} size={'sm'} onClick={() => setVisible(true)}>
                                {t('common.edit', 'Edit')}
                            </AdminButton>
                        </Can>
                        <Can action={'user.delete'}>
                            <RemoveSubuserButton subuser={subuser} />
                        </Can>
                    </div>
                )}
            </div>
        </div>
    );
};
