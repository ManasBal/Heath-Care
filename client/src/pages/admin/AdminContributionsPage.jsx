import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminService } from '../../services/adminService';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Pagination from '../../components/common/Pagination';
import Modal from '../../components/common/Modal';
import { formatDate, getStatusColor } from '../../utils/helpers';
import toast from 'react-hot-toast';

const AdminContributionsPage = () => {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('pending');
  const [selected, setSelected] = useState(null);
  const [note, setNote] = useState('');
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['admin-contributions', page, statusFilter],
    queryFn: () => adminService.getContributions({ page, limit: 15, status: statusFilter }),
    select: (d) => d.data,
  });

  const reviewMutation = useMutation({
    mutationFn: ({ id, status }) => adminService.reviewContribution(id, { status, adminNote: note }),
    onSuccess: (_, { status }) => {
      toast.success(`Contribution ${status}`);
      qc.invalidateQueries(['admin-contributions']);
      setSelected(null);
      setNote('');
    },
    onError: () => toast.error('Action failed'),
  });

  const contributions = data?.data || [];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-display font-bold text-slate-800">✏️ Contributions Review</h1>
      </div>

      <div className="flex gap-2">
        {['pending', 'approved', 'rejected', ''].map((s) => (
          <button key={s} onClick={() => setStatusFilter(s)}
            className={`btn btn-sm ${statusFilter === s ? 'btn-primary' : 'btn-secondary'}`}>
            {s || 'All'}
          </button>
        ))}
      </div>

      {isLoading ? <LoadingSpinner /> : (
        <div className="space-y-3">
          {contributions.map((c) => (
            <div key={c._id} className="card p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-slate-800 capitalize">{c.type}</span>
                    <span className={`badge ${getStatusColor(c.status)} text-xs`}>{c.status}</span>
                  </div>
                  <p className="text-sm text-slate-600">
                    <strong>{c.data?.name || c.data?.serviceName || 'Unnamed'}</strong>
                    {c.data?.address?.city && ` — ${c.data.address.city}`}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    By: {c.submittedBy?.name} ({c.submittedBy?.email}) • {formatDate(c.createdAt)}
                  </p>
                  {c.adminNote && <p className="text-xs text-slate-500 mt-1 italic">Note: {c.adminNote}</p>}
                </div>
                <div className="flex gap-2 flex-shrink-0">
                  <button onClick={() => setSelected(c)} className="btn btn-secondary btn-sm">View Details</button>
                  {c.status === 'pending' && (
                    <>
                      <button onClick={() => reviewMutation.mutate({ id: c._id, status: 'approved' })}
                        disabled={reviewMutation.isPending} className="btn btn-success btn-sm">✓ Approve</button>
                      <button onClick={() => setSelected({ ...c, rejecting: true })}
                        className="btn btn-danger btn-sm">✕ Reject</button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
      <Pagination page={page} totalPages={data?.pagination?.pages || 1} onPageChange={setPage} />

      {selected && (
        <Modal isOpen={!!selected} onClose={() => { setSelected(null); setNote(''); }} title={selected.rejecting ? 'Reject Contribution' : 'Contribution Details'} size="lg">
          {selected.rejecting ? (
            <div className="space-y-4">
              <p className="text-slate-600">Please provide a reason for rejection:</p>
              <textarea value={note} onChange={(e) => setNote(e.target.value)} className="input min-h-[80px] resize-none" placeholder="Reason for rejection..." />
              <div className="flex gap-3">
                <button onClick={() => reviewMutation.mutate({ id: selected._id, status: 'rejected' })}
                  disabled={reviewMutation.isPending} className="btn btn-danger flex-1">
                  {reviewMutation.isPending ? <span className="spinner w-4 h-4" /> : 'Confirm Reject'}
                </button>
                <button onClick={() => { setSelected(null); setNote(''); }} className="btn btn-secondary">Cancel</button>
              </div>
            </div>
          ) : (
            <div>
              <pre className="bg-slate-50 rounded-xl p-4 text-xs overflow-auto max-h-96 text-slate-700">
                {JSON.stringify(selected.data, null, 2)}
              </pre>
            </div>
          )}
        </Modal>
      )}
    </div>
  );
};

export default AdminContributionsPage;
