import type { ReactNode } from 'react';

interface Tab {
  key: string;
  label: string;
  content?: ReactNode;
}

interface TabsProps {
  tabs: Tab[];
  activeKey: string;
  onChange: (key: string) => void;
  className?: string;
}

export default function Tabs({ tabs, activeKey, onChange, className = '' }: TabsProps) {
  return (
    <div className={`flex gap-1.5 p-1 bg-zinc-800/50 rounded-xl ${className}`} role="tablist">
      {tabs.map((tab) => (
        <button
          key={tab.key}
          role="tab"
          aria-selected={activeKey === tab.key}
          onClick={() => onChange(tab.key)}
          className={`px-3.5 py-1.5 text-sm font-medium rounded-lg transition-all duration-200 focus-ring ${
            activeKey === tab.key
              ? 'bg-zinc-700 text-white shadow-sm'
              : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/80'
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
