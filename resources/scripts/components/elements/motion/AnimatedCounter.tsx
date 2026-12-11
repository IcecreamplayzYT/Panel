import React, { useEffect, useRef, useState } from 'react';
import { animate, useReducedMotion } from 'framer-motion';
import classNames from 'classnames';

export interface AnimatedCounterProps {
    value: number;
    duration?: number;
    decimals?: number;
    prefix?: string;
    suffix?: string;
    formatter?: (value: number) => string;
    className?: string;
}

const formatNumber = (val: number, decimals: number): string => {
    if (!Number.isFinite(val)) return '0';
    return val.toLocaleString(undefined, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
    });
};

export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
    value,
    duration = 0.65,
    decimals = 0,
    prefix = '',
    suffix = '',
    formatter,
    className,
}) => {
    const shouldReduceMotion = useReducedMotion();
    const safeTarget = Number.isFinite(value) ? value : 0;
    const [displayValue, setDisplayValue] = useState<number>(shouldReduceMotion ? safeTarget : 0);
    const currentValueRef = useRef<number>(shouldReduceMotion ? safeTarget : 0);

    useEffect(() => {
        if (shouldReduceMotion) {
            currentValueRef.current = safeTarget;
            setDisplayValue(safeTarget);
            return;
        }

        const from = currentValueRef.current;
        if (from === safeTarget) {
            return;
        }

        const controls = animate(from, safeTarget, {
            type: 'tween',
            duration,
            ease: [0.22, 1, 0.36, 1],
            onUpdate: (latest) => {
                currentValueRef.current = latest;
                setDisplayValue(latest);
            },
            onComplete: () => {
                currentValueRef.current = safeTarget;
                setDisplayValue(safeTarget);
            },
        });

        return () => controls.stop();
    }, [safeTarget, duration, shouldReduceMotion]);

    const rounded = decimals === 0 ? Math.round(displayValue) : Number(displayValue.toFixed(decimals));
    const text = formatter ? formatter(rounded) : formatNumber(rounded, decimals);

    return (
        <span className={classNames('tabular-nums', className)}>
            {prefix}
            {text}
            {suffix}
        </span>
    );
};

export default AnimatedCounter;
