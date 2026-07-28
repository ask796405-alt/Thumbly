import { useEffect, useRef, useState } from 'react';
import { useStore } from '../../stores/useStore';
import { X } from 'lucide-react';

export default function Toast() {
  const setToast = useStore((s) => s.setToast);
  const current = useStore((s) => s.toast);
  const [state, setState] = useState<'hidden' | 'visible' | 'exiting'>('hidden');
  const timerRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    if (!current) {
      setState('hidden');
      return;
    }
    setState('visible');
    timerRef.current = setTimeout(() => {
      setState('exiting');
      setTimeout(() => {
        setToast(null);
        setState('hidden');
      }, 300);
    }, 4000);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [current, setToast]);

  if (state === 'hidden' || !current) return null;

  const colors: Record<string, string> = {
    success: 'bg-green-900/80 border-green-700/50 text-green-200',
    error: 'bg-red-900/80 border-red-700/50 text-red-200',
    info: 'bg-blue-900/80 border-blue-700/50 text-blue-200',
  };

  return (
    <div
      className="fixed z-50 bottom-4 left-4 right-4 sm:bottom-6 sm:left-auto sm:right-6 sm:max-w-sm"
      style={{ bottom: 'max(1rem, env(safe-area-inset-bottom))' }}
    >
      <div
        className={`flex items-center gap-3 px-4 py-3 rounded-xl border backdrop-blur-xl shadow-2xl ${
          colors[current.type]
        } ${state === 'exiting' ? 'animate-toast-out' : 'animate-toast-in'}`}
        role="alert"
      >
        <p className="text-sm flex-1">{current.message}</p>
        <button
          onClick={() => {
            if (timerRef.current) clearTimeout(timerRef.current);
            setState('exiting');
            setTimeout(() => {
              setToast(null);
              setState('hidden');
            }, 300);
          }}
          className="shrink-0 opacity-60 hover:opacity-100 transition-opacity focus-ring rounded-md p-0.5"
          aria-label="Dismiss"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
