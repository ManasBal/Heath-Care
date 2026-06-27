import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { appointmentService } from '../../services/appointmentService';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';
import { formatDate, getStatusColor } from '../../utils/helpers';
import toast from 'react-hot-toast';

const MyAppointmentsPage = () => {
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['my-appointments', status, page],
    queryFn: () => appointmentService.getMyAppointments({ status, page, limit: 10 }),
    select: (d) => d.data,
  });

  const cancelMutation = useMutation({
    mutationFn: (id) => appointmentService.cancel(id, 'Cancelled by patient'),
    onSuccess: () => { toast.success('Appointment cancelled'); qc.invalidateQueries(['my-appointments']); },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to cancel'),
  });

  const appointments = data?.data || [];

  return (
    <div>
      <div className="page-header">
        <div className="container-custom">
          <h1 className="text-2xl font-display font-bold mb-1">My Appointments</h1>
          <p className="text-primary-100">Track and manage your healthcare appointments</p>
        </div>
      </div>

      <div className="container-custom py-8">
        <div className="flex items-center justify-between mb-5">
          <div className="flex gap-2 flex-wrap">
            {['', 'pending', 'confirmed', 'completed', 'cancelled'].map((s) => (
              <button key={s} onClick={() => setStatus(s)}
                className={`btn btn-sm ${status === s ? 'btn-primary' : 'btn-secondary'}`}>
                {s ? s.charAt(0).toUpperCase() + s.slice(1) : 'All'}
              </button>
            ))}
          </div>
          <Link to="/appointments/book" className="btn btn-primary btn-sm">+ Book New</Link>
        </div>

        {isLoading ? <LoadingSpinner /> : appointments.length === 0 ? (
          <EmptyState icon="📅" title="No appointments found"
            message="Book your first appointment with a doctor"
            action={<Link to="/doctors" className="btn btn-primary">Find Doctors</Link>} />
        ) : (
          <div className="space-y-3">
            {appointments.map((a) => (
              <div key={a._id} className="card p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <img src={a.doctor?.photo?.url || `https://ui-avatars.com/api/?name=${encodeURIComponent(a.doctor?.name || 'D')}&background=0ea5e9&color=fff`}
                      alt={a.doctor?.name} className="w-12 h-12 rounded-full object-cover hidden sm:block" />
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-slate-800">{a.doctor?.name}</h3>
                        <span className={`badge ${getStatusColor(a.status)} text-xs`}>{a.status}</span>
                      </div>
                      <p className="text-sm text-primary-600">{a.doctor?.specialization}</p>
                      <div className="flex items-center gap-3 text-sm text-slate-500 mt-1">
                        <span>📅 {formatDate(a.appointmentDate)}</span>
                        <span>⏰ {a.timeSlot}</span>
                        <span className="capitalize">💊 {a.type?.replace('_',' ')}</span>
                      </div>
                      {a.appointmentId && <p className="text-xs text-slate-400 mt-1">ID: {a.appointmentId}</p>}
                    </div>
                  </div>
                  <div className="flex gap-2 flex-shrink-0">
                    <Link to={`/appointments/${a._id}`} className="btn btn-secondary btn-sm">View</Link>
                    {['pending', 'confirmed'].includes(a.status) && (
                      <button onClick={() => cancelMutation.mutate(a._id)} disabled={cancelMutation.isPending}
                        className="btn btn-danger btn-sm">Cancel</button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
        <Pagination page={page} totalPages={data?.pagination?.pages || 1} onPageChange={setPage} />
      </div>
    </div>
  );
};

export default MyAppointmentsPage;
