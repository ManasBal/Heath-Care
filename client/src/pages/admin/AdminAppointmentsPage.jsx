import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { appointmentService } from '../../services/appointmentService';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Pagination from '../../components/common/Pagination';
import { formatDate, getStatusColor } from '../../utils/helpers';

const AdminAppointmentsPage = () => {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-appointments', page, status],
    queryFn: () => appointmentService.getAll({ page, limit: 20, status }),
    select: (d) => d.data,
  });

  const appointments = data?.data || [];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-display font-bold text-slate-800">📅 Appointments Management</h1>
        <span className="badge badge-primary">{data?.pagination?.total || 0} total</span>
      </div>

      <div className="flex gap-2 flex-wrap">
        {['', 'pending', 'confirmed', 'completed', 'cancelled', 'no_show'].map((s) => (
          <button key={s} onClick={() => setStatus(s)}
            className={`btn btn-sm ${status === s ? 'btn-primary' : 'btn-secondary'}`}>
            {s ? s.charAt(0).toUpperCase() + s.slice(1).replace('_',' ') : 'All'}
          </button>
        ))}
      </div>

      {isLoading ? <LoadingSpinner /> : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  {['ID','Patient','Doctor','Date','Time','Type','Status'].map((h) => (
                    <th key={h} className="text-left px-4 py-3 font-medium text-slate-600">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {appointments.map((a) => (
                  <tr key={a._id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 text-xs text-slate-500">{a.appointmentId}</td>
                    <td className="px-4 py-3 font-medium">{a.patient?.name}</td>
                    <td className="px-4 py-3 text-slate-600">{a.doctor?.name}</td>
                    <td className="px-4 py-3 text-slate-500">{formatDate(a.appointmentDate)}</td>
                    <td className="px-4 py-3 text-slate-500">{a.timeSlot}</td>
                    <td className="px-4 py-3 capitalize text-slate-600">{a.type?.replace('_',' ')}</td>
                    <td className="px-4 py-3"><span className={`badge ${getStatusColor(a.status)} text-xs`}>{a.status}</span></td>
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

export default AdminAppointmentsPage;
