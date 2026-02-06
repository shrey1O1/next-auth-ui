import React from 'react';
import { cn } from '@/lib/utils';

/**
 * Input Component
 * BEM: .form-group, .form-input
 */
export const Input = React.forwardRef(({ className, label, error, id, ...props }, ref) => {
    return (
        <div className="form-group flex flex-col gap-1.5 w-full">
            {label && (
                <label
                    htmlFor={id}
                    className="form-label text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                    {label}
                </label>
            )}
            <input
                id={id}
                className={cn(
                    "form-input flex h-10 w-full rounded-md border border-slate-300 bg-transparent px-3 py-2 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-400 focus:border-transparent disabled:cursor-not-allowed disabled:opacity-50",
                    error && "border-red-500 focus:ring-red-500",
                    className
                )}
                ref={ref}
                {...props}
            />
            {error && (
                <p className="form-error text-xs text-red-500 font-medium">
                    {error}
                </p>
            )}
        </div>
    );
});

Input.displayName = "Input";
