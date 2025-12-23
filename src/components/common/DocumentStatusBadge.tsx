import React from 'react';

type DocumentStatus = 'OPEN' | 'CLOSED' | 'CANCELLED' | 'PARTIALLY_CLOSED' | string;

function normalizeStatus(status?: DocumentStatus | null): string {
  return (status ?? 'OPEN').toString().trim().toUpperCase();
}

function isActiveStatus(status?: DocumentStatus | null): boolean {
  const s = normalizeStatus(status);
  return s === 'OPEN' || s === 'PARTIALLY_CLOSED';
}

export function DocumentStatusBadge({ status }: { status?: DocumentStatus | null }) {
  const active = isActiveStatus(status);
  const label = active ? 'Aktif' : 'Pasif';

  const className = active
    ? 'inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200'
    : 'inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-600 border border-gray-200';

  return <span className={className}>{label}</span>;
}

