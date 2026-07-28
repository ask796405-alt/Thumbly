interface ProgressProps {
  value: number;
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  showValue?: boolean;
  variant?: 'default' | 'primary' | 'success' | 'warning';
}

export default function Progress({
  value,
  size = 'md',
  label,
  showValue = true,
  variant = 'default',
}: ProgressProps) {
  const clamped = Math.max(0, Math.min(100, value));

  const heights: Record<string, string> = {
    sm: 'h-1.5',
    md: 'h-2.5',
    lg: 'h-3.5',
  };

  const colors: Record<string, string> = {
    default: 'bg-accent',
    primary: 'bg-primary',
    success: 'bg-success',
    warning: 'bg-warning',
  };

  return (
    <div className="w-full">
      {(label || showValue) && (
        <div className="flex justify-between items-center mb-1.5">
          {label && <span className="text-xs text-zinc-400">{label}</span>}
          {showValue && (
            <span className="text-xs font-medium text-zinc-300">{clamped}%</span>
          )}
        </div>
      )}
      <div className={`w-full bg-zinc-800 rounded-full overflow-hidden ${heights[size]}`} role="progressbar" aria-valuenow={clamped} aria-valuemin={0} aria-valuemax={100}>
        <div
          className={`${heights[size]} ${colors[variant]} rounded-full transition-all duration-500 ease-out`}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}
