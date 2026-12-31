import { useMemo, useCallback } from 'react';

interface StatCardProps {
  title: string;
  data: string | number | unknown[];
  onClick?: (data: { title: string; data: string | number | unknown[] }) => void;
  isActive?: boolean;
}

export default function StatCard({ title, data, onClick, isActive = false }: StatCardProps) {
  const handleClick = useCallback(() => {
    onClick?.({ title, data });
  }, [onClick, title, data]);

  // Handle both array data (with .length) and number/string data
  const displayValue = useMemo(() => {
    if (Array.isArray(data)) return data.length;
    if (typeof data === 'number') return data;
    if (typeof data === 'string') return data;
    return 0;
  }, [data]);

  return (
    <button
      onClick={handleClick}
      className={`p-4 rounded-[var(--radius-sm)] border transition-colors duration-150 text-left w-full ${
        isActive
          ? 'bg-emerald-50/50 border-[var(--zed-accent)]'
          : 'bg-white border-[var(--zed-border-subtle)] hover:bg-[var(--zed-bg-surface)]'
      }`}
    >
      <p className="text-sm font-medium text-[var(--zed-text-muted)]">{title}</p>
      <p className="mt-2 text-2xl font-semibold text-[var(--zed-text-dark)] font-mono tabular-nums tracking-tight">
        {displayValue}
      </p>
    </button>
  );
}
