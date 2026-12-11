import React, { memo, useCallback } from 'react';
import { useField } from 'formik';
import classNames from 'classnames';
import Input from '@/components/elements/Input';
import isEqual from 'react-fast-compare';

interface Props {
    isEditable: boolean;
    title: string;
    permissions: string[];
    className?: string;
}

const PermissionTitleBox: React.FC<Props> = memo(({ isEditable, title, permissions, className, children }) => {
    const [{ value }, , { setValue }] = useField<string[]>('permissions');

    const onCheckboxClicked = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>) => {
            if (e.currentTarget.checked) {
                setValue([...value, ...permissions.filter((p) => !value.includes(p))]);
            } else {
                setValue(value.filter((p) => !permissions.includes(p)));
            }
        },
        [permissions, value]
    );

    return (
        <div className={classNames('rounded-xl border border-white/10 bg-white/[0.02] overflow-hidden', className)}>
            <div className={'flex items-center justify-between px-4 py-3 border-b border-white/10 bg-white/[0.03]'}>
                <p className={'text-sm font-medium text-[#ededed] capitalize'}>{title}</p>
                {isEditable && (
                    <Input
                        type={'checkbox'}
                        checked={permissions.every((p) => value.includes(p))}
                        onChange={onCheckboxClicked}
                    />
                )}
            </div>
            <div className={'p-4'}>{children}</div>
        </div>
    );
}, isEqual);

export default PermissionTitleBox;
