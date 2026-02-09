import { forwardRef, type SelectHTMLAttributes, useState } from 'react';
import { Icon } from '../Icon';

interface FormSelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
    label?: string;
    error?: string;
    helperText?: string;
    icon?: string;
    validate?: (value: string) => string | undefined;
    options: Array<{ value: string; label: string; disabled?: boolean }>;
}

export const FormSelect = forwardRef<HTMLSelectElement, FormSelectProps>(
    ({ label, error, helperText, icon, validate, options, className = '', ...props }, ref) => {
        const [touched, setTouched] = useState(false);
        const [validationError, setValidationError] = useState<string | undefined>();

        const handleBlur = (e: React.FocusEvent<HTMLSelectElement>) => {
            setTouched(true);
            if (validate) {
                const error = validate(e.target.value);
                setValidationError(error);
            }
            props.onBlur?.(e);
        };

        const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
            if (touched && validate) {
                const error = validate(e.target.value);
                setValidationError(error);
            }
            props.onChange?.(e);
        };

        const displayError = error || (touched && validationError);
        const hasError = !!displayError;

        return (
            <div className="w-full">
                {label && (
                    <label className="mb-1.5 block text-sm font-medium text-slate-700 dark:text-slate-300">
                        {label}
                        {props.required && <span className="ml-1 text-red-500">*</span>}
                    </label>
                )}
                <div className="relative">
                    {icon && (
                        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                            <Icon name={icon} className="text-slate-400 !text-[20px]" />
                        </div>
                    )}
                    <select
                        ref={ref}
                        {...props}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        className={`
                            block w-full rounded-lg border bg-white px-3 py-2.5 text-sm text-slate-900 
                            transition-colors appearance-none
                            focus:outline-none focus:ring-2 focus:ring-offset-0
                            disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500
                            dark:bg-slate-800 dark:text-white dark:disabled:bg-slate-900
                            ${icon ? 'pl-10' : ''}
                            ${hasError 
                                ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20 dark:border-red-700' 
                                : 'border-slate-300 focus:border-primary focus:ring-primary/20 dark:border-slate-600'
                            }
                            ${className}
                        `}
                    >
                        {options.map((option) => (
                            <option 
                                key={option.value} 
                                value={option.value}
                                disabled={option.disabled}
                            >
                                {option.label}
                            </option>
                        ))}
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
                        <Icon name="expand_more" className="text-slate-400 !text-[20px]" />
                    </div>
                </div>
                {displayError && (
                    <p className="mt-1.5 flex items-center gap-1 text-sm text-red-600 dark:text-red-400">
                        <Icon name="error" className="!text-[16px]" />
                        {displayError}
                    </p>
                )}
                {!displayError && helperText && (
                    <p className="mt-1.5 text-sm text-slate-500 dark:text-slate-400">
                        {helperText}
                    </p>
                )}
            </div>
        );
    }
);

FormSelect.displayName = 'FormSelect';
