import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminService } from '../../services/adminService';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Pagination from '../../components/common/Pagination';
import StarRating from '../../components/common/StarRating';
import { formatDate } from '../../utils/helpers';
import toast from 'react-hot-toast';

const AdminReviewsPage = () => {
  const [page, setPage] = useState(1);
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['admin-reviews', page],
    queryFn: () => adminService.getReviews({ page, limit: 20 }),
    select: (d) => d.data,
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => adminService.deleteReview(id),
    onSuccess: () => { toast.success('Review deleted'); qc.invalidateQueries(['admin-reviews']); },
    onError: () => toast.error('Delete failed'),
  });

  const reviews = data?.data || [];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-display font-bold text-slate-800">⭐ Reviews Management</h1>
        <span className="badge badge-primary">{data?.pagination?.total || 0} total</span>
      </div>

      {isLoading ? <LoadingSpinner /> : (
        <div className="space-y-3">
          {reviews.map((r) => (
            <div key={r._id} className="card p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 gradient-primary rounded-full flex items-center justify-center text-white text-xs font-bold">
                      {r.user?.name?.charAt(0)}
                    </div>
                    <div>
                      <p className="font-medium text-slate-800">{r.isAnonymous ? 'Anonymous' : r.user?.name}</p>
                      <p className="text-xs text-slate-500">{formatDate(r.createdAt)}</p>
                    </div>
                    <StarRating rating={r.rating} />
                    <span className="badge badge-gray text-xs capitalize">{r.entityType}</span>
                  </div>
                  {r.title && <p className="font-medium text-slate-700 text-sm mb-1">{r.title}</p>}
                  <p className="text-sm text-slate-600">{r.comment}</p>
                </div>
                <button onClick={() => { if (confirm('Delete this review?')) deleteMutation.mutate(r._id); }}
                  disabled={deleteMutation.isPending} className="btn btn-danger btn-sm flex-shrink-0">
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      <Pagination page={page} totalPages={data?.pagination?.pages || 1} onPageChange={setPage} />
    </div>
  );
};

export default AdminReviewsPage;
