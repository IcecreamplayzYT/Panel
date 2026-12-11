import React, { memo, useState } from 'react';
import { ServerEggVariable } from '@/api/server/types';
import { usePermissions } from '@/plugins/usePermissions';
import InputSpinner from '@/components/elements/InputSpinner';
import { debounce } from 'debounce';
import updateStartupVariable from '@/api/server/updateStartupVariable';
import useFlash from '@/plugins/useFlash';
import FlashMessageRender from '@/components/FlashMessageRender';
import getServerStartup from '@/api/swr/getServerStartup';
import isEqual from 'react-fast-compare';
import { ServerContext } from '@/state/server';
import { AdminInput, AdminPanel, AdminSelect, AdminSwitch } from '@/components/admin/AdminElements';

interface Props {
    variable: ServerEggVariable;
}

const VariableBox = ({ variable }: Props) => {
    const FLASH_KEY = `server:startup:${variable.envVariable}`;

    const uuid = ServerContext.useStoreState((state) => state.server.data!.uuid);
    const [loading, setLoading] = useState(false);
    const [canEdit] = usePermissions(['startup.update']);
    const { clearFlashes, clearAndAddHttpError } = useFlash();
    const { mutate } = getServerStartup(uuid);

    const setVariableValue = debounce((value: string) => {
        setLoading(true);
        clearFlashes(FLASH_KEY);

        updateStartupVariable(uuid, variable.envVariable, value)
            .then(([response, invocation]) =>
                mutate(
                    (data) => ({
                        ...data,
                        invocation,
                        variables: (data.variables || []).map((v) =>
                            v.envVariable === response.envVariable ? response : v
                        ),
                    }),
                    false
                )
            )
            .catch((error) => {
                console.error(error);
                clearAndAddHttpError({ error, key: FLASH_KEY });
            })
            .then(() => setLoading(false));
    }, 500);

    const useSwitch = variable.rules.some(
        (v) => v === 'boolean' || v === 'in:0,1' || v === 'in:1,0' || v === 'in:true,false' || v === 'in:false,true'
    );
    const isStringSwitch = variable.rules.some((v) => v === 'string');
    const selectValues = variable.rules.find((v) => v.startsWith('in:'))?.split(',') || [];
    const isDisabled = !canEdit || !variable.isEditable;

    return (
        <AdminPanel
            title={variable.name}
            description={variable.description}
            actions={!variable.isEditable ? <span className={'text-sm text-[#888888]'}>Read Only</span> : undefined}
        >
            <FlashMessageRender byKey={FLASH_KEY} className={'mb-3'} />
            <InputSpinner visible={loading}>
                {useSwitch ? (
                    <AdminSwitch
                        disabled={isDisabled}
                        checked={isStringSwitch ? variable.serverValue === 'true' : variable.serverValue === '1'}
                        onChange={(checked) => {
                            if (!isDisabled) {
                                if (isStringSwitch) {
                                    setVariableValue(checked ? 'true' : 'false');
                                } else {
                                    setVariableValue(checked ? '1' : '0');
                                }
                            }
                        }}
                        label={variable.envVariable}
                    />
                ) : selectValues.length > 0 ? (
                    <AdminSelect
                        value={variable.serverValue ?? variable.defaultValue ?? ''}
                        onValueChange={(val) => setVariableValue(val)}
                        disabled={isDisabled}
                    >
                        {selectValues.map((selectValue) => {
                            const cleaned = selectValue.replace('in:', '');
                            return (
                                <option key={cleaned} value={cleaned}>
                                    {cleaned}
                                </option>
                            );
                        })}
                    </AdminSelect>
                ) : (
                    <AdminInput
                        onKeyUp={(e) => {
                            if (!isDisabled) {
                                setVariableValue(e.currentTarget.value);
                            }
                        }}
                        readOnly={isDisabled}
                        name={variable.envVariable}
                        defaultValue={variable.serverValue ?? ''}
                        placeholder={variable.defaultValue}
                    />
                )}
            </InputSpinner>
        </AdminPanel>
    );
};

export default memo(VariableBox, isEqual);
