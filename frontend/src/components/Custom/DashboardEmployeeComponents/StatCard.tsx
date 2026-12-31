import { useCallback } from 'react';

interface StatCardProps {
  title: string;
  data?: unknown;
  value?: string | number;
  onClick?: (data: { title: string, data: unknown }) => void;
}

export default function StatCard({ title, data, value, onClick }: StatCardProps) {
  const handleClick = useCallback(() => {
    onClick?.({ title, data });
  }, [onClick, title, data]);

  const displayValue = value !== undefined ? value : (Array.isArray(data) ? data.length : 0);

  const cardContent = (
    <>
      <p className="text-sm font-medium text-[var(--zed-text-muted)]">{title}</p>
      <p className="mt-2 text-2xl font-semibold text-[var(--zed-text-dark)] font-mono tabular-nums tracking-tight">
        {displayValue}
      </p>
    </>
  );

  const className = `p-4 rounded-[var(--radius-sm)] border transition-colors duration-150 text-left w-full bg-white border-[var(--zed-border-subtle)] ${
    onClick ? 'hover:bg-[var(--zed-bg-surface)] cursor-pointer' : ''
  }`;

  if (onClick) {
    return (
      <button onClick={handleClick} className={className}>
        {cardContent}
      </button>
    );
  }

  return (
    <div className={className}>
      {cardContent}
    </div>
  );
}
