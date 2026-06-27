// src/components/common/index.jsx - All common components

import React from 'react';
import { FiStar, FiMapPin, FiPhone, FiClock, FiChevronLeft, FiChevronRight, FiAlertCircle, FiLoader } from 'react-icons/fi';
import clsx from 'clsx';

// ─── Loading Spinner ──────────────────────────────────────────────────
export const Spinner = ({ size = 'md', className = '' }) => {
  const sizes = { sm: 'w-5 h-5 border-2', md: 'w-8 h-8 border-2', lg: 'w-12 h-12 border-3' };
  return (
    <div className={clsx('rounded-full border-slate-200 border-t-primary-500 animate-spin', sizes[size], className)} />
  );
};

export const PageLoader = () => (
  <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
    <Spinner size="lg" />
    <p className="text-sm text-slate-500">Loading...</p>
  </div>
);

// ─── Rating Stars ─────────────────────────────────────────────────────
export const StarRating = ({ rating = 0, count, size = 'sm' }) => {
  const stars = Math.round(rating * 2) / 2;
  const starSizes = { sm: 'text-xs', md: 'text-sm', lg: 'text-base' };
  return (
    <div className="flex items-center gap-1">
      <div className="flex items-center">
        {[1, 2, 3, 4, 5].map((star) => (
          <FiStar
            key={star}
            className={clsx(starSizes[size], star <= stars ? 'text-amber-400 fill-amber-400' : 'text-slate-300')}
          />
        ))}
      </div>
      <span className={clsx('font-medium text-slate-700', starSizes[size])}>{rating.toFixed(1)}</span>
      {count !== undefined && <span className={clsx('text-slate-400', starSizes[size])}>({count})</span>}
    </div>
  );
};

// ─── Skeleton Loaders ─────────────────────────────────────────────────
export const CardSkeleton = () => (
  <div className="card p-5 animate-pulse">
    <div className="flex gap-4 mb-4">
      <div className="skeleton w-16 h-16 rounded-xl flex-shrink-0" />
      <div className="flex-1 space-y-2">
        <div className="skeleton h-4 w-3/4 rounded" />
        <div className="skeleton h-3 w-1/2 rounded" />
        <div className="skeleton h-3 w-1/3 rounded" />
      </div>
    </div>
    <div className="space-y-2">
      <div className="skeleton h-3 w-full rounded" />
      <div className="skeleton h-3 w-5/6 rounded" />
    </div>
    <div className="skeleton h-9 w-full rounded-xl mt-4" />
  </div>
);

export const TableRowSkeleton = ({ cols = 5 }) => (
  <tr className="animate-pulse">
    {Array.from({ length: cols }).map((_, i) => (
      <td key={i} className="px-4 py-3">
        <div className="skeleton h-4 rounded" style={{ width: `${60 + Math.random() * 40}%` }} />
      </td>
    ))}
  </tr>
);

// ─── Empty State ──────────────────────────────────────────────────────
export const EmptyState = ({ title = 'No data found', subtitle, icon: Icon, action }) => (
  <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
    {Icon && (
      <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mb-4">
        <Icon className="text-3xl text-slate-400" />
      </div>
    )}
    <h3 className="text-lg font-semibold text-slate-700 mb-1">{title}</h3>
    {subtitle && <p className="text-sm text-slate-500 mb-4 max-w-sm">{subtitle}</p>}
    {action}
  </div>
);

// ─── Pagination ───────────────────────────────────────────────────────
export const Pagination = ({ pagination, onPageChange }) => {
  if (!pagination || pagination.pages <= 1) return null;
  const { page, pages } = pagination;

  const getPages = () => {
    const arr = [];
    if (pages <= 7) {
      for (let i = 1; i <= pages; i++) arr.push(i);
    } else {
      arr.push(1);
      if (page > 3) arr.push('...');
      for (let i = Math.max(2, page - 1); i <= Math.min(pages - 1, page + 1); i++) arr.push(i);
      if (page < pages - 2) arr.push('...');
      arr.push(pages);
    }
    return arr;
  };

  return (
    <div className="flex items-center justify-center gap-1 mt-6">
      <button
        onClick={() => onPageChange(page - 1)}
        disabled={page === 1}
        className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed"
      >
        <FiChevronLeft />
      </button>
      {getPages().map((p, i) => (
        <button
          key={i}
          onClick={() => typeof p === 'number' && onPageChange(p)}
          disabled={p === '...'}
          className={clsx(
            'w-8 h-8 text-sm rounded-lg font-medium transition-all',
            p === page ? 'bg-primary-500 text-white' : 'text-slate-600 hover:bg-slate-100 disabled:cursor-default'
          )}
        >
          {p}
        </button>
      ))}
      <button
        onClick={() => onPageChange(page + 1)}
        disabled={page === pages}
        className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed"
      >
        <FiChevronRight />
      </button>
    </div>
  );
};

// ─── Status Badge ─────────────────────────────────────────────────────
export const StatusBadge = ({ status }) => {
  const map = {
    pending: 'badge-warning',
    confirmed: 'badge-primary',
    completed: 'badge-success',
    cancelled: 'badge-danger',
    approved: 'badge-success',
    rejected: 'badge-danger',
    no_show: 'badge-gray',
    active: 'badge-success',
    inactive: 'badge-gray',
  };
  return <span className={clsx('badge', map[status] || 'badge-gray')}>{status?.replace('_', ' ')}</span>;
};

// ─── Info Row ─────────────────────────────────────────────────────────
export const InfoRow = ({ icon: Icon, text, href, className = '' }) => {
  if (!text) return null;
  const content = (
    <div className={clsx('flex items-center gap-2 text-sm text-slate-600', className)}>
      <Icon className="text-primary-500 flex-shrink-0" />
      <span className="truncate">{text}</span>
    </div>
  );
  return href ? <a href={href} className="hover:text-primary-600">{content}</a> : content;
};

// ─── Section Header ───────────────────────────────────────────────────
export const SectionHeader = ({ title, subtitle, action, className = '' }) => (
  <div className={clsx('flex items-center justify-between mb-6', className)}>
    <div>
      <h2 className="section-title">{title}</h2>
      {subtitle && <p className="section-subtitle">{subtitle}</p>}
    </div>
    {action && <div>{action}</div>}
  </div>
);

// ─── Alert ────────────────────────────────────────────────────────────
export const Alert = ({ type = 'info', message, className = '' }) => {
  const styles = {
    info: 'bg-blue-50 border-blue-200 text-blue-800',
    success: 'bg-green-50 border-green-200 text-green-800',
    warning: 'bg-amber-50 border-amber-200 text-amber-800',
    error: 'bg-red-50 border-red-200 text-red-800',
  };
  return (
    <div className={clsx('flex items-center gap-2 p-3 rounded-xl border text-sm', styles[type], className)}>
      <FiAlertCircle className="flex-shrink-0" />
      {message}
    </div>
  );
};

// ─── Stats Card ───────────────────────────────────────────────────────
export const StatsCard = ({ title, value, icon: Icon, color, change, subtitle }) => (
  <div className="stat-card">
    <div className={clsx('stat-icon', color)}>
      <Icon className="text-xl" />
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-xs text-slate-500 font-medium truncate">{title}</p>
      <p className="text-2xl font-bold text-slate-900 leading-none mt-0.5">{value?.toLocaleString()}</p>
      {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
      {change !== undefined && (
        <p className={clsx('text-xs font-medium mt-0.5', change >= 0 ? 'text-green-600' : 'text-red-600')}>
          {change >= 0 ? '+' : ''}{change}% from last month
        </p>
      )}
    </div>
  </div>
);

// ─── Confirm Modal ────────────────────────────────────────────────────
export const ConfirmModal = ({ isOpen, title, message, onConfirm, onCancel, confirmLabel = 'Confirm', danger = false }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 bg-black/50 z-[100] flex items-center justify-center p-4" onClick={onCancel}>
      <div className="card p-6 w-full max-w-sm animate-slide-up" onClick={(e) => e.stopPropagation()}>
        <h3 className="text-lg font-bold text-slate-900 mb-2">{title}</h3>
        <p className="text-sm text-slate-600 mb-5">{message}</p>
        <div className="flex gap-3">
          <button onClick={onCancel} className="btn btn-ghost flex-1">Cancel</button>
          <button onClick={onConfirm} className={clsx('btn flex-1', danger ? 'btn-danger' : 'btn-primary')}>{confirmLabel}</button>
        </div>
      </div>
    </div>
  );
};

export default {};
