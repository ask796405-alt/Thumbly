import type { InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  error?: string | null;
}

export default function Input({ error, className = '', ...props }: InputProps) {
  return (
    <div className="w-full">
      <input
        className={`w-full h-14 px-5 bg-zinc-900/80 border ${
          error ? 'border-red-500/50' : 'border-zinc-700/60 hover:border-zinc-600 focus:border-accent'
        } rounded-2xl text-white placeholder-zinc-500 text-base transition-all duration-200 focus-ring ${
          className
        }`}
        {...props}
      />
      {error && (
        <p className="mt-2 text-sm text-red-400 flex items-center gap-1.5">
          <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {error}
        </p>
      )}
    </div>
  );
}
