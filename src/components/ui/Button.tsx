import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  icon?: ReactNode;
}

export default function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  children,
  className = '',
  disabled,
  ...props
}: ButtonProps) {
  const base = 'flex items-center justify-center gap-2 font-medium transition-all duration-200 focus-ring select-none min-w-0';

  const variants: Record<string, string> = {
    primary: 'bg-primary text-white hover:bg-red-600 active:bg-red-700 disabled:bg-red-800/50',
    secondary: 'bg-zinc-800 text-white hover:bg-zinc-700 active:bg-zinc-600 border border-zinc-700 disabled:opacity-50',
    ghost: 'bg-transparent text-zinc-400 hover:text-white hover:bg-zinc-800/50 disabled:opacity-50',
    danger: 'bg-red-900/50 text-red-400 hover:bg-red-800/60 border border-red-800/30',
  };

  const sizes: Record<string, string> = {
    sm: 'h-8 px-3 text-xs rounded-lg',
    md: 'h-10 px-4 text-sm rounded-xl',
    lg: 'h-12 px-6 text-base rounded-xl',
  };

  return (
    <button
      className={`${base} ${variants[variant]} ${sizes[size]} overflow-hidden ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <>
          <svg className="animate-spin h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          <span className="truncate">{children}</span>
        </>
      ) : icon ? (
        <>
          <span className="w-4 h-4 shrink-0">{icon}</span>
          <span className="truncate">{children}</span>
        </>
      ) : (
        <span className="truncate">{children}</span>
      )}
    </button>
  );
}
