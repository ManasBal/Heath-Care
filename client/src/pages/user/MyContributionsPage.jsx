import { useQuery } from '@tanstack/react-query';
import api from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { Link } from 'react-router-dom';
import { formatDate, getStatusColor } from '../../utils/helpers';

const MyContributionsPage = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['my-contributions'],
    queryFn: () => api.get('/contributions/my'),
    select: (d) => d.data.data.contributions,
  });

  return (
    <div>
      <div className="page-header">
        <div className="container-custom">
          <h1 className="text-2xl font-display font-bold mb-1">My Contributions</h1>
          <p className="text-primary-100">Track your community submissions</p>
        </div>
      </div>
      <div className="container-custom py-8">
        <div className="flex justify-end mb-5">
          <Link to="/contribute" className="btn btn-primary">+ New Contribution</Link>
        </div>
        {isLoading ? <LoadingSpinner /> : !data?.length ? (
          <EmptyState icon="✏️" title="No contributions yet"
            message="Help the community by adding hospitals, doctors or pharmacies"
            action={<Link to="/contribute" className="btn btn-primary">Contribute Now</Link>} />
        ) : (
          <div className="space-y-3">
            {data.map((c) => (
              <div key={c._id} className="card p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-800 capitalize">{c.type}</span>
                      <span className={`badge ${getStatusColor(c.status)} text-xs`}>{c.status}</span>
                    </div>
                    <p className="text-sm text-slate-500 mt-1">
                      {c.data?.name || c.data?.serviceName || 'Unnamed submission'} • Submitted {formatDate(c.createdAt)}
                    </p>
                    {c.adminNote && <p className="text-xs text-slate-400 mt-1">Admin note: {c.adminNote}</p>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyContributionsPage;
