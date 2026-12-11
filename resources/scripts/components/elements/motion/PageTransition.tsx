import React, { useRef } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import classNames from 'classnames';

export interface PageTransitionProps {
    children: React.ReactNode;
    className?: string;
    transitionKey?: string;
}

export const PageTransition: React.FC<PageTransitionProps> = ({ children, className, transitionKey }) => {
    const shouldReduceMotion = useReducedMotion();

    return (
        <motion.div
            key={transitionKey}
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{
                duration: shouldReduceMotion ? 0 : 0.16,
                ease: [0.22, 1, 0.36, 1],
            }}
            className={className}
            style={{ willChange: shouldReduceMotion ? undefined : 'opacity' }}
        >
            {children}
        </motion.div>
    );
};

export interface TabTransitionProps {
    children: React.ReactNode;
    transitionKey: string;
    index?: number;
    direction?: number;
    className?: string;
}

const slideVariants = {
    enter: ({ dir, rtl }: { dir: number; rtl: boolean }) => {
        const sign = rtl ? -1 : 1;
        return {
            opacity: 0,
            x: (dir >= 0 ? 24 : -24) * sign,
        };
    },
    center: {
        opacity: 1,
        x: 0,
    },
    exit: ({ dir, rtl }: { dir: number; rtl: boolean }) => {
        const sign = rtl ? -1 : 1;
        return {
            opacity: 0,
            x: (dir >= 0 ? -24 : 24) * sign,
        };
    },
};

export const TabTransition: React.FC<TabTransitionProps> = ({
    children,
    transitionKey,
    index,
    direction,
    className,
}) => {
    const shouldReduceMotion = useReducedMotion();
    const prevIndexRef = useRef<number | undefined>(index);
    const dirRef = useRef<number>(direction ?? 1);

    if (direction !== undefined) {
        dirRef.current = direction;
    } else if (index !== undefined && prevIndexRef.current !== undefined && index !== prevIndexRef.current) {
        dirRef.current = index > prevIndexRef.current ? 1 : -1;
        prevIndexRef.current = index;
    } else if (index !== undefined && prevIndexRef.current === undefined) {
        prevIndexRef.current = index;
    }

    const activeDir = dirRef.current;
    const isRtl = typeof document !== 'undefined' && document.documentElement.dir === 'rtl';

    if (shouldReduceMotion) {
        return <div className={className}>{children}</div>;
    }

    return (
        <div className={classNames('overflow-x-hidden', className)}>
            <AnimatePresence exitBeforeEnter initial={false} custom={{ dir: activeDir, rtl: isRtl }}>
                <motion.div
                    key={transitionKey}
                    custom={{ dir: activeDir, rtl: isRtl }}
                    variants={slideVariants}
                    initial={'enter'}
                    animate={'center'}
                    exit={'exit'}
                    transition={{
                        duration: 0.18,
                        ease: [0.22, 1, 0.36, 1],
                    }}
                    style={{ willChange: 'opacity, transform' }}
                >
                    {children}
                </motion.div>
            </AnimatePresence>
        </div>
    );
};

export default PageTransition;
