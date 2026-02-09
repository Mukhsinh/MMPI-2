import { forwardRef, type TextareaHTMLAttributes, useState } from 'react';
import { Icon } from '../Icon';

interface FormTextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
    label?: string;
    error?: string;
    helperText?: string;
    validate?: (value: string) => string | undefined;
    showValidation?: boolean;
    maxLength?: number;
    showCharCount?: boolean;
}

export const FormTextarea = forwardRef<HTMLTextAreaElement, FormTextareaProps>(
    ({ 
        label, 
        error, 
        helperText, 
        validate, 
        showValidation = true, 
        maxLength,
        showCharCount = false,
        className = '', 
        ...props 
    }, ref) => {
        const [touched, setTouched] = useState(false);
        const [validationError, setValidationError] = useState<string | undefined>();
        const [charCount, setCharCount] = useState(0);

        const handleBlur = (e: React.FocusEvent<HTMLTextAreaElement>) => {
            setTouched(true);
            if (validate) {
                const error = validate(e.target.value);
                setValidationError(error);
            }
            props.onBlur?.(e);
        };

        const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
            setCharCount(e.target.value.length);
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
                    <textarea
                        ref={ref}
                        {...props}
                        maxLength={maxLength}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        className={`
                            block w-full rounded-lg border bg-white px-3 py-2.5 text-sm text-slate-900 
                            placeholder-slate-400 transition-colors resize-y
                            focus:outline-none focus:ring-2 focus:ring-offset-0
                            disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500
                            dark:bg-slate-800 dark:text-white dark:placeholder-slate-500 dark:disabled:bg-slate-900
                            ${hasError 
                                ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20 dark:border-red-700' 
                                : 'border-slate-300 focus:border-primary focus:ring-primary/20 dark:border-slate-600'
                            }
                            ${className}
                        `}
                    />
                </div>
                <div className="mt-1.5 flex items-center justify-between gap-2">
                    <div className="flex-1">
                        {displayError && (
                            <p className="flex items-center gap-1 text-sm text-red-600 dark:text-red-400">
                                <Icon name="error" className="!text-[16px]" />
                                {displayError}
                            </p>
                        )}
                        {!displayError && helperText && (
                            <p className="text-sm text-slate-500 dark:text-slate-400">
                                {helperText}
                            </p>
                        )}
                    </div>
                    {(showCharCount || maxLength) && (
                        <p className={`text-xs ${
                            maxLength && charCount > maxLength * 0.9 
                                ? 'text-amber-600 dark:text-amber-400' 
                                : 'text-slate-400 dark:text-slate-500'
                        }`}>
                            {charCount}{maxLength ? `/${maxLength}` : ''}
                        </p>
                    )}
                </div>
            </div>
        );
    }
);

FormTextarea.displayName = 'FormTextarea';
