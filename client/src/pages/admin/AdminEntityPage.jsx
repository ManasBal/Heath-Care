import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminService } from '../../services/adminService';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Pagination from '../../components/common/Pagination';
import EmptyState from '../../components/common/EmptyState';
import { formatDate } from '../../utils/helpers';
import toast from 'react-hot-toast';

const AdminEntityPage = ({ type, title, icon, fetchFn, columns }) => {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: [type, page, search],
    queryFn: () => fetchFn({ page, limit: 15, search }),
    select: (d) => d.data,
  });

  const approveMutation = useMutation({
    mutationFn: ({ id, action }) => adminService.approveEntity(type, id, action),
    onSuccess: (_, { action }) => {
      toast.success(`${title} ${action}d`);
      qc.invalidateQueries([type]);
    },
    onError: () => toast.error('Action failed'),
  });

  const items = data?.data || [];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-display font-bold text-slate-800">{icon} {title} Management</h1>
        <span className="badge badge-primary">{data?.pagination?.total || 0} total</span>
      </div>

      <div className="card p-4">
        <input className="input max-w-xs" placeholder={`Search ${title.toLowerCase()}...`} value={search}
          onChange={(e) => setSearch(e.target.value)} />
      </div>

      {isLoading ? <LoadingSpinner /> : items.length === 0 ? (
        <EmptyState icon={icon} title={`No ${title.toLowerCase()} found`} />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  {columns.map((c) => <th key={c.key} className="text-left px-4 py-3 font-medium text-slate-600">{c.label}</th>)}
                  <th className="text-left px-4 py-3 font-medium text-slate-600">Status</th>
                  <th className="text-left px-4 py-3 font-medium text-slate-600">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {items.map((item) => (
                  <tr key={item._id} className="hover:bg-slate-50">
                    {columns.map((c) => (
                      <td key={c.key} className="px-4 py-3 text-slate-700">
                        {c.render ? c.render(item) : item[c.key] || '—'}
                      </td>
                    ))}
                    <td className="px-4 py-3">
                      {item.isApproved
                        ? <span className="badge badge-success text-xs">Approved</span>
                        : <span className="badge badge-warning text-xs">Pending</span>}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        {!item.isApproved && (
                          <button onClick={() => approveMutation.mutate({ id: item._id, action: 'approve' })}
                            disabled={approveMutation.isPending}
                            className="btn btn-success btn-sm">✓ Approve</button>
                        )}
                        {item.isApproved && (
                          <button onClick={() => approveMutation.mutate({ id: item._id, action: 'reject' })}
                            disabled={approveMutation.isPending}
                            className="btn btn-secondary btn-sm">Revoke</button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      <Pagination page={page} totalPages={data?.pagination?.pages || 1} onPageChange={setPage} />
    </div>
  );
};

export default AdminEntityPage;
