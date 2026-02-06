import React from 'react';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

/**
 * Button Component
 * BEM: .btn, .btn--primary, .btn--outline, .btn--lg
 */
export const Button = React.forwardRef(({
    className,
    variant = 'primary',
    size = 'default',
    isLoading = false,
    children,
    ...props
}, ref) => {

    const baseClass = 'btn inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none ring-offset-background';

    const variants = {
        primary: 'btn--primary bg-slate-900 text-white hover:bg-slate-800',
        secondary: 'btn--secondary bg-slate-100 text-slate-900 hover:bg-slate-200',
        outline: 'btn--outline border border-slate-200 hover:bg-slate-100 hover:text-slate-900',
        ghost: 'btn--ghost hover:bg-slate-100 hover:text-slate-900',
        destructive: 'btn--destructive bg-red-500 text-white hover:bg-red-600',
    };

    const sizes = {
        default: 'h-10 py-2 px-4',
        sm: 'h-9 px-3 rounded-md',
        lg: 'h-11 px-8 rounded-md',
        icon: 'h-10 w-10',
    };

    return (
        <button
            ref={ref}
            className={cn(baseClass, variants[variant], sizes[size], className)}
            disabled={isLoading || props.disabled}
            {...props}
        >
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {children}
        </button>
    );
});

Button.displayName = "Button";
