import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';

interface IconProps extends React.HTMLAttributes<HTMLSpanElement> {
    name: string;
    fill?: boolean;
    className?: string;
}

export function Icon({ name, fill = false, className, ...props }: IconProps) {
    return (
        <span
            className={twMerge(clsx(
                "material-symbols-outlined select-none",
                fill && "icon-fill",
                className
            ))}
            {...props}
        >
            {name}
        </span>
    );
}
