import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { PixelIcon, type IconName } from './PixelIcon';

type Variant = 'primary' | 'secondary' | 'ghost';
type Size = 'sm' | 'md' | 'lg';

const VARIANT: Record<Variant, string> = {
  primary: 'bg-accent text-accent-text',
  secondary: 'bg-paper text-text',
  ghost: 'bg-paper-2 text-text',
};
const SIZE: Record<Size, string> = {
  sm: 'px-2 py-1 text-base gap-1.5',
  md: 'px-4 py-2 text-lg gap-2',
  lg: 'px-6 py-3 text-2xl gap-3',
};

export interface PixelButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  icon?: IconName;
  children?: ReactNode;
}

export function PixelButton({
  variant = 'secondary',
  size = 'md',
  icon,
  className = '',
  children,
  type = 'button',
  ...rest
}: PixelButtonProps) {
  return (
    <button
      type={type}
      className={`px-box px-press inline-flex cursor-pointer items-center justify-center font-pixel leading-none select-none ${size === 'sm' ? 'px-thin' : ''} ${VARIANT[variant]} ${SIZE[size]} ${className}`}
      {...rest}
    >
      {icon && <PixelIcon name={icon} size={size === 'lg' ? 20 : size === 'md' ? 16 : 12} />}
      {children}
    </button>
  );
}
