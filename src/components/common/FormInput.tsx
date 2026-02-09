import { forwardRef, type InputHTMLAttributes, useState } from 'react';
import { Icon } from '../Icon';

interface FormInputProps extends InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
    helperText?: string;
    icon?: string;
    validate?: (value: string) => string | undefined;
    showValidation?: boolean;
}

export const FormInput = forwardRef<HTMLInputElement, FormInputProps>(
    ({ label, error, helperText, icon, validate, showValidation = true, className = '', ...props }, ref) => {
        const [touched, setTouched] = useState(false);
        const [validationError, setValidationError] = useState<string | undefined>();

        const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
            setTouched(true);
            if (validate) {
                const error = validate(e.target.value);
                setValidationError(error);
            }
            props.onBlur?.(e);
        };

        const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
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
                    <input
                        ref={ref}
                        {...props}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        className={`
                            block w-full rounded-lg border bg-white px-3 py-2.5 text-sm text-slate-900 
                            placeholder-slate-400 transition-colors
                            focus:outline-none focus:ring-2 focus:ring-offset-0
                            disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500
                            dark:bg-slate-800 dark:text-white dark:placeholder-slate-500 dark:disabled:bg-slate-900
                            ${icon ? 'pl-10' : ''}
                            ${hasError 
                                ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20 dark:border-red-700' 
                                : 'border-slate-300 focus:border-primary focus:ring-primary/20 dark:border-slate-600'
                            }
                            ${className}
                        `}
                    />
                    {showValidation && touched && !hasError && props.value && (
                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
                            <Icon name="check_circle" className="text-green-500 !text-[20px]" />
                        </div>
                    )}
                    {hasError && (
                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
                            <Icon name="error" className="text-red-500 !text-[20px]" />
                        </div>
                    )}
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

FormInput.displayName = 'FormInput';
