import React from 'react';
import { Inbox } from 'lucide-react';

export type StatusTone = 'emerald' | 'amber' | 'red' | 'blue' | 'zinc';

export type MonoTone = 'default' | 'muted' | 'danger' | 'warning' | 'emerald';

export type TableActionVariant = 'default' | 'bordered' | 'primary' | 'danger';

const STATUS_BADGE_STYLES: Record<StatusTone, { wrapper: string; dot: string }> = {
  emerald: {
    wrapper: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    dot: 'bg-emerald-600',
  },
  amber: {
    wrapper: 'bg-amber-50 text-amber-800 border-amber-200',
    dot: 'bg-amber-500',
  },
  red: {
    wrapper: 'bg-red-50 text-red-800 border-red-200',
    dot: 'bg-red-600',
  },
  blue: {
    wrapper: 'bg-sky-50 text-sky-800 border-sky-200',
    dot: 'bg-sky-600',
  },
  zinc: {
    wrapper: 'bg-zinc-100 text-zinc-700 border-zinc-200',
    dot: 'bg-zinc-400',
  },
};

const MONO_TONE_CLASSES: Record<MonoTone, string> = {
  default: 'text-zinc-800',
  muted: 'text-zinc-500',
  danger: 'text-red-700 font-medium',
  warning: 'text-amber-700 font-medium',
  emerald: 'text-emerald-700 font-medium',
};

const ACTION_VARIANT_CLASSES: Record<TableActionVariant, string> = {
  default: '',
  bordered: 'saas-table-action-bordered',
  primary: 'saas-table-action-primary',
  danger: 'saas-table-action-danger',
};

export function getHRStatusTone(status?: string | null): StatusTone {
  if (!status) return 'zinc';
  const s = status.trim().toLowerCase();

  if (
    s.includes('active') ||
    s.includes('filled') ||
    s.includes('present') ||
    s.includes('on time') ||
    s.includes('on-time') ||
    s.includes('approved') ||
    s.includes('hired') ||
    s.includes('completed') ||
    s.includes('finalized') ||
    s.includes('acknowledged') ||
    s.includes('published') ||
    s.includes('sent') ||
    s.includes('with pay') ||
    s === 'open' ||
    s === 'low' ||
    s === 'regular' ||
    s === 'standard'
  ) {
    return 'emerald';
  }

  if (
    s.includes('vacant') ||
    s.includes('pending') ||
    s.includes('late') ||
    s.includes('undertime') ||
    s.includes('half') ||
    s.includes('hold') ||
    s.includes('screening') ||
    s.includes('probation') ||
    s.includes('irregular') ||
    s.includes('medium') ||
    s.includes('draft')
  ) {
    return 'amber';
  }

  if (
    s.includes('rejected') ||
    s.includes('absent') ||
    s.includes('terminated') ||
    s.includes('resigned') ||
    s.includes('inactive') ||
    s.includes('closed') ||
    s.includes('cancelled') ||
    s.includes('canceled') ||
    s.includes('high') ||
    s.includes('urgent') ||
    s.includes('overdue') ||
    s.includes('missing')
  ) {
    return 'red';
  }

  if (
    s.includes('processing') ||
    s.includes('interview') ||
    s.includes('finalizing') ||
    s.includes('review') ||
    s.includes('leave') ||
    s.includes('scheduled')
  ) {
    return 'blue';
  }

  return 'zinc';
}

export function formatSentenceCase(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return '';
  if (trimmed === trimmed.toUpperCase() && trimmed.length > 2) {
    return trimmed
      .toLowerCase()
      .replace(/^\w/, (c) => c.toUpperCase());
  }
  return trimmed;
}

interface TableFrameProps {
  toolbar?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  scrollClassName?: string;
}

export const TableFrame: React.FC<TableFrameProps> = ({
  toolbar,
  footer,
  children,
  className = '',
  scrollClassName = '',
}) => {
  return (
    <div className={`saas-table-wrap ${className}`}>
      {toolbar && <div className="saas-table-toolbar">{toolbar}</div>}
      <div className={`saas-table-scroll scrollbar-premium ${scrollClassName}`}>
        {children}
      </div>
      {footer && <div className="saas-table-footer">{footer}</div>}
    </div>
  );
};

interface TableStatusBadgeProps {
  label: string;
  tone?: StatusTone;
  showDot?: boolean;
  className?: string;
}

export const TableStatusBadge: React.FC<TableStatusBadgeProps> = ({
  label,
  tone,
  showDot = true,
  className = '',
}) => {
  const resolvedTone = tone ?? getHRStatusTone(label);
  const styles = STATUS_BADGE_STYLES[resolvedTone];

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-sm border text-xs font-medium leading-snug whitespace-nowrap ${styles.wrapper} ${className}`}
    >
      {showDot && (
        <span
          className={`w-1.5 h-1.5 rounded-full shrink-0 ${styles.dot}`}
          aria-hidden="true"
        />
      )}
      <span>{label}</span>
    </span>
  );
};

interface TablePersonCellProps {
  name: string;
  subtitle?: string | null;
  avatarUrl?: string | null;
  monoSubtitle?: boolean;
  showAvatar?: boolean;
  strikethrough?: boolean;
  muted?: boolean;
}

function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export const TablePersonCell: React.FC<TablePersonCellProps> = ({
  name,
  subtitle,
  avatarUrl,
  monoSubtitle = false,
  showAvatar = false,
  strikethrough = false,
  muted = false,
}) => {
  return (
    <div className="flex items-center gap-3 min-w-0">
      {showAvatar && (
        <div className="w-8 h-8 rounded-full border border-zinc-200 bg-zinc-100 overflow-hidden shrink-0 flex items-center justify-center">
          {avatarUrl ? (
            <img src={avatarUrl} alt="" className="w-full h-full object-cover" />
          ) : (
            <span className="text-xs font-semibold text-zinc-700 leading-none">
              {getInitials(name)}
            </span>
          )}
        </div>
      )}
      <div className="min-w-0">
        <div
          className={`text-sm font-medium truncate ${
            muted ? 'text-zinc-500 italic' : 'text-zinc-950'
          } ${strikethrough ? 'line-through decoration-red-500' : ''}`}
        >
          {name}
        </div>
        {subtitle && (
          <div
            className={`truncate mt-0.5 ${
              monoSubtitle
                ? 'saas-table-mono text-xs text-zinc-600'
                : 'text-xs text-zinc-600'
            }`}
          >
            {subtitle}
          </div>
        )}
      </div>
    </div>
  );
};

interface TableMonoCellProps {
  value: React.ReactNode;
  tone?: MonoTone;
  className?: string;
}

export const TableMonoCell: React.FC<TableMonoCellProps> = ({
  value,
  tone = 'default',
  className = '',
}) => {
  const isEmpty = value === null || value === undefined || value === '';
  return (
    <span
      className={`saas-table-mono whitespace-nowrap ${
        isEmpty ? 'text-zinc-400' : MONO_TONE_CLASSES[tone]
      } ${className}`}
    >
      {isEmpty ? '—' : value}
    </span>
  );
};

interface TableActionButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: TableActionVariant;
  stopPropagation?: boolean;
}

export const TableActionButton: React.FC<TableActionButtonProps> = ({
  variant = 'default',
  stopPropagation = false,
  className = '',
  onClick,
  type = 'button',
  children,
  ...rest
}) => {
  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (stopPropagation) {
      e.stopPropagation();
    }
    onClick?.(e);
  };

  return (
    <button
      type={type}
      onClick={handleClick}
      className={`saas-table-action ${ACTION_VARIANT_CLASSES[variant]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
};

interface TableEmptyStateProps {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  colSpan?: number;
}

export const TableEmptyState: React.FC<TableEmptyStateProps> = ({
  title,
  description,
  icon,
  colSpan,
}) => {
  const content = (
    <div className="flex flex-col items-center justify-center py-14 px-6 text-center">
      <div className="w-10 h-10 rounded-sm border border-zinc-200 bg-zinc-50 flex items-center justify-center text-zinc-500 mb-3">
        {icon ?? <Inbox className="w-5 h-5" strokeWidth={1.75} />}
      </div>
      <p className="text-sm font-semibold text-zinc-900">{title}</p>
      {description && (
        <p className="text-xs text-zinc-600 mt-1 max-w-sm">{description}</p>
      )}
    </div>
  );

  if (colSpan !== undefined) {
    return (
      <tr>
        <td colSpan={colSpan} className="bg-white p-0">
          {content}
        </td>
      </tr>
    );
  }

  return content;
};
