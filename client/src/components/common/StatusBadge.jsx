import React from 'react';
const variants = {
  pending:   'badge-warning',
  confirmed: 'badge-success',
  completed: 'badge-primary',
  cancelled: 'badge-danger',
  approved:  'badge-success',
  rejected:  'badge-danger',
  active:    'badge-success',
  inactive:  'badge-gray',
};
export default function StatusBadge({ status }) {
  return <span className={variants[status] || 'badge-gray'}>{status?.replace('_',' ')}</span>;
}
