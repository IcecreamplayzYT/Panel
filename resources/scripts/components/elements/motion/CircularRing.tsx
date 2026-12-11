import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import classNames from 'classnames';

export interface CircularRingProps {
    value: number;
    max?: number;
    size?: number;
    strokeWidth?: number;
    label?: string;
    sublabel?: string;
    valueLabel?: string;
    color?: string;
    trackColor?: string;
    showPercentage?: boolean;
    showCenterText?: boolean;
    className?: string;
}

export const CircularRing: React.FC<CircularRingProps> = ({
    value,
    max = 100,
    size = 88,
    strokeWidth = 5,
    label,
    sublabel,
    valueLabel,
    color = '#ededed',
    trackColor = '#1f1f1f',
    showPercentage = true,
    showCenterText = true,
    className,
}) => {
    const shouldReduceMotion = useReducedMotion();
    const numericMax = Number(max);
    const numericValue = Number(value);
    const safeMax = numericMax > 0 && Number.isFinite(numericMax) ? numericMax : 100;
    const safeValue = Number.isFinite(numericValue) ? Math.max(0, numericValue) : 0;
    const percentage = Math.min(100, Math.max(0, (safeValue / safeMax) * 100));

    const center = size / 2;
    const radius = Math.max(1, (size - strokeWidth) / 2);
    const circumference = 2 * Math.PI * radius;
    const targetOffset = circumference * (1 - percentage / 100);

    const readout = valueLabel ?? (showPercentage ? `${Math.round(percentage)}%` : `${Math.round(safeValue)}`);

    return (
        <div className={classNames('inline-flex flex-col items-center', className)}>
            <div className={'relative inline-flex items-center justify-center'} style={{ width: size, height: size }}>
                <svg
                    width={size}
                    height={size}
                    viewBox={`0 0 ${size} ${size}`}
                    className={'block'}
                    role={'img'}
                    aria-label={label ? `${label}: ${readout}` : readout}
                >
                    <circle
                        cx={center}
                        cy={center}
                        r={radius}
                        fill={'none'}
                        stroke={trackColor}
                        strokeWidth={strokeWidth}
                    />
                    <motion.circle
                        cx={center}
                        cy={center}
                        r={radius}
                        fill={'none'}
                        stroke={color}
                        strokeWidth={strokeWidth}
                        strokeLinecap={'round'}
                        strokeDasharray={circumference}
                        initial={{ strokeDashoffset: shouldReduceMotion ? targetOffset : circumference }}
                        animate={{ strokeDashoffset: targetOffset }}
                        transition={{
                            duration: shouldReduceMotion ? 0 : 0.85,
                            ease: [0.22, 1, 0.36, 1],
                        }}
                        transform={`rotate(-90 ${center} ${center})`}
                    />
                </svg>
                {showCenterText && (
                    <div className={'absolute inset-0 flex items-center justify-center pointer-events-none'}>
                        <span className={'tabular-nums text-sm font-medium text-[#ededed] tracking-tight'}>
                            {readout}
                        </span>
                    </div>
                )}
            </div>
            {(label || sublabel) && (
                <div className={'mt-2.5 text-center'}>
                    {label && <div className={'text-xs font-medium text-[#ededed]'}>{label}</div>}
                    {sublabel && <div className={'text-[11px] text-[#888888] tabular-nums mt-0.5'}>{sublabel}</div>}
                </div>
            )}
        </div>
    );
};

export default CircularRing;
