import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { appointmentService } from '../../services/appointmentService';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatDate, getStatusColor, formatCurrency } from '../../utils/helpers';

const AppointmentDetailPage = () => {
  const { id } = useParams();
  const { data: appt, isLoading } = useQuery({
    queryKey: ['appointment', id],
    queryFn: () => appointmentService.getOne(id),
    select: (d) => d.data.data.appointment,
  });

  if (isLoading) return <LoadingSpinner />;
  if (!appt) return <div className="container-custom py-16 text-center">Appointment not found</div>;

  return (
    <div>
      <div className="page-header">
        <div className="container-custom">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-display font-bold mb-1">Appointment Details</h1>
              <p className="text-primary-100">ID: {appt.appointmentId}</p>
            </div>
            <span className={`badge ${getStatusColor(appt.status)} text-sm`}>{appt.status}</span>
          </div>
        </div>
      </div>

      <div className="container-custom py-8 max-w-3xl">
        <div className="space-y-5">
          {/* Doctor Info */}
          <div className="card p-5 flex items-center gap-4">
            <img src={appt.doctor?.photo?.url || `https://ui-avatars.com/api/?name=${encodeURIComponent(appt.doctor?.name || 'D')}&background=0ea5e9&color=fff`}
              alt={appt.doctor?.name} className="w-16 h-16 rounded-full object-cover" />
            <div>
              <h3 className="font-semibold text-slate-800">{appt.doctor?.name}</h3>
              <p className="text-primary-600">{appt.doctor?.specialization}</p>
              {appt.hospital && <p className="text-slate-500 text-sm">🏥 {appt.hospital?.name}</p>}
            </div>
          </div>

          {/* Appointment Info */}
          <div className="card p-5">
            <h3 className="font-semibold mb-4">Appointment Information</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              {[
                { label: 'Date', value: formatDate(appt.appointmentDate) },
                { label: 'Time', value: appt.timeSlot },
                { label: 'Type', value: appt.type?.replace('_',' ') },
                { label: 'Fee', value: formatCurrency(appt.fee?.amount) },
                { label: 'Payment', value: appt.fee?.isPaid ? '✅ Paid' : '⏳ Pending' },
              ].map(({ label, value }) => (
                <div key={label}>
                  <p className="text-slate-500">{label}</p>
                  <p className="font-medium text-slate-800 capitalize">{value}</p>
                </div>
              ))}
            </div>
            {appt.symptoms && (
              <div className="mt-4 pt-4 border-t border-slate-100">
                <p className="text-slate-500 text-sm mb-1">Symptoms</p>
                <p className="text-slate-700">{appt.symptoms}</p>
              </div>
            )}
          </div>

          {/* Prescription */}
          {appt.prescription?.diagnosis && (
            <div className="card p-5 border-l-4 border-green-500">
              <h3 className="font-semibold mb-4">📋 Prescription</h3>
              <p className="text-slate-700 mb-3"><strong>Diagnosis:</strong> {appt.prescription.diagnosis}</p>
              {appt.prescription.medicines?.length > 0 && (
                <div>
                  <p className="font-medium text-slate-700 mb-2">Medicines:</p>
                  {appt.prescription.medicines.map((m, i) => (
                    <div key={i} className="bg-slate-50 rounded-lg p-3 mb-2">
                      <p className="font-medium">{m.name}</p>
                      <p className="text-sm text-slate-500">{m.dosage} • {m.duration}</p>
                      {m.instructions && <p className="text-xs text-slate-400">{m.instructions}</p>}
                    </div>
                  ))}
                </div>
              )}
              {appt.prescription.advice && <p className="text-slate-600 text-sm mt-2"><strong>Advice:</strong> {appt.prescription.advice}</p>}
              {appt.prescription.followUpDate && <p className="text-slate-600 text-sm mt-1"><strong>Follow-up:</strong> {formatDate(appt.prescription.followUpDate)}</p>}
            </div>
          )}

          <div className="flex gap-3">
            <Link to="/appointments/my" className="btn btn-secondary">← Back to Appointments</Link>
            {appt.doctor && <Link to={`/appointments/book/${appt.doctor._id}`} className="btn btn-primary">Book Again</Link>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AppointmentDetailPage;
