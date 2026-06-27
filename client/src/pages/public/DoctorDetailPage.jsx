import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { doctorService } from '../../services/doctorService';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StarRating from '../../components/common/StarRating';
import { formatCurrency } from '../../utils/helpers';

const DoctorDetailPage = () => {
  const { id } = useParams();
  const { data: doctor, isLoading } = useQuery({
    queryKey: ['doctor', id],
    queryFn: () => doctorService.getOne(id),
    select: (d) => d.data.data.doctor,
  });

  if (isLoading) return <LoadingSpinner />;
  if (!doctor) return <div className="container-custom py-16 text-center"><h2>Doctor not found</h2></div>;

  return (
    <div>
      <div className="page-header">
        <div className="container-custom">
          <div className="flex items-start gap-5">
            <img src={doctor.photo?.url || `https://ui-avatars.com/api/?name=${encodeURIComponent(doctor.name)}&background=0ea5e9&color=fff&size=100`}
              alt={doctor.name} className="w-20 h-20 rounded-2xl object-cover border-2 border-white/30" />
            <div>
              <h1 className="text-2xl md:text-3xl font-display font-bold">{doctor.name}</h1>
              <p className="text-cyan-200 font-medium">{doctor.specialization}</p>
              <p className="text-primary-100 text-sm mt-1">{doctor.experience} years experience • {doctor.hospital?.name}</p>
              <div className="flex items-center gap-3 mt-2">
                <StarRating rating={doctor.rating} showCount count={doctor.numReviews} />
                {doctor.isAvailable && <span className="bg-green-500 text-white text-xs px-2 py-1 rounded-full">Available Today</span>}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container-custom py-8">
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-5">
            {doctor.about && (
              <div className="card p-5">
                <h2 className="text-lg font-semibold mb-3">About</h2>
                <p className="text-slate-600 leading-relaxed">{doctor.about}</p>
              </div>
            )}
            {doctor.qualifications?.length > 0 && (
              <div className="card p-5">
                <h2 className="text-lg font-semibold mb-3">Qualifications</h2>
                {doctor.qualifications.map((q, i) => (
                  <div key={i} className="flex gap-3 p-3 bg-slate-50 rounded-xl mb-2">
                    <span className="text-2xl">🎓</span>
                    <div>
                      <p className="font-medium text-slate-800">{q.degree}</p>
                      <p className="text-sm text-slate-500">{q.institution} • {q.year}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
            {doctor.timeSlots?.length > 0 && (
              <div className="card p-5">
                <h2 className="text-lg font-semibold mb-3">Available Days</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {doctor.timeSlots.map((slot) => (
                    <div key={slot.day} className={`p-3 rounded-xl border text-sm ${slot.isAvailable ? 'bg-green-50 border-green-200' : 'bg-slate-50 border-slate-200 opacity-60'}`}>
                      <p className="font-medium text-slate-800">{slot.day}</p>
                      <p className="text-slate-500 text-xs">{slot.startTime} – {slot.endTime}</p>
                      {!slot.isAvailable && <p className="text-red-500 text-xs">Unavailable</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}
            {doctor.languages?.length > 0 && (
              <div className="card p-5">
                <h2 className="text-lg font-semibold mb-3">Languages</h2>
                <div className="flex flex-wrap gap-2">
                  {doctor.languages.map((l) => <span key={l} className="badge badge-gray">🗣 {l}</span>)}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className="card p-5">
              <h3 className="font-semibold mb-4">Consultation Fee</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-slate-600">In-Person</span>
                  <span className="text-xl font-bold text-slate-800">{formatCurrency(doctor.consultationFee)}</span>
                </div>
                {doctor.onlineConsultationFee && (
                  <div className="flex justify-between items-center">
                    <span className="text-slate-600">Online</span>
                    <span className="text-xl font-bold text-slate-800">{formatCurrency(doctor.onlineConsultationFee)}</span>
                  </div>
                )}
              </div>
              <Link to={`/appointments/book/${doctor._id}`} className="btn btn-primary w-full mt-4">
                📅 Book Appointment
              </Link>
            </div>
            {doctor.hospital && (
              <div className="card p-5">
                <h3 className="font-semibold mb-3">Hospital</h3>
                <Link to={`/hospitals/${doctor.hospital._id}`} className="flex items-center gap-3 hover:bg-slate-50 -m-2 p-2 rounded-lg transition-colors">
                  <div className="w-10 h-10 gradient-primary rounded-lg flex items-center justify-center text-white">🏥</div>
                  <div>
                    <p className="font-medium text-slate-800 text-sm">{doctor.hospital.name}</p>
                    <p className="text-xs text-slate-500">{doctor.hospital.address?.city}</p>
                  </div>
                </Link>
              </div>
            )}
            {doctor.contact && (
              <div className="card p-5">
                <h3 className="font-semibold mb-3">Contact</h3>
                {doctor.phone && <p className="text-sm text-slate-600">📞 {doctor.phone}</p>}
                {doctor.email && <p className="text-sm text-slate-600 mt-1">✉️ {doctor.email}</p>}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorDetailPage;
