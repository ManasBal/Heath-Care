import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { doctorService } from '../../services/doctorService';
import { appointmentService } from '../../services/appointmentService';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatCurrency } from '../../utils/helpers';
import toast from 'react-hot-toast';

const BookAppointmentPage = () => {
  const { doctorId } = useParams();
  const navigate = useNavigate();
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedSlot, setSelectedSlot] = useState('');
  const [type, setType] = useState('in_person');

  const { data: doctor, isLoading: dLoading } = useQuery({
    queryKey: ['doctor-book', doctorId],
    queryFn: () => doctorService.getOne(doctorId),
    select: (d) => d.data.data.doctor,
    enabled: !!doctorId,
  });

  const { data: slotsData, isLoading: sLoading } = useQuery({
    queryKey: ['slots', doctorId, selectedDate],
    queryFn: () => doctorService.getSlots(doctorId, selectedDate),
    select: (d) => d.data.data.slots,
    enabled: !!doctorId && !!selectedDate,
  });

  const { register, handleSubmit, formState: { errors } } = useForm();

  const bookMutation = useMutation({
    mutationFn: (data) => appointmentService.book(data),
    onSuccess: (res) => {
      toast.success('Appointment booked successfully!');
      navigate(`/appointments/${res.data.data.appointment._id}`);
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Booking failed'),
  });

  const onSubmit = (data) => {
    if (!selectedSlot) { toast.error('Please select a time slot'); return; }
    bookMutation.mutate({
      doctor: doctorId,
      appointmentDate: selectedDate,
      timeSlot: selectedSlot,
      type,
      symptoms: data.symptoms,
      notes: data.notes,
      patientInfo: { name: data.patientName, phone: data.patientPhone, age: parseInt(data.age), gender: data.gender },
    });
  };

  const minDate = new Date().toISOString().split('T')[0];

  if (!doctorId) return (
    <div className="container-custom py-10">
      <p className="text-slate-600">Please select a doctor first.</p>
    </div>
  );

  return (
    <div>
      <div className="page-header">
        <div className="container-custom">
          <h1 className="text-2xl font-display font-bold mb-1">Book Appointment</h1>
          {doctor && <p className="text-primary-100">with {doctor.name} • {doctor.specialization}</p>}
        </div>
      </div>

      <div className="container-custom py-8">
        {dLoading ? <LoadingSpinner /> : (
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-5">
              {/* Doctor Card */}
              {doctor && (
                <div className="card p-5 flex items-center gap-4">
                  <img src={doctor.photo?.url || `https://ui-avatars.com/api/?name=${encodeURIComponent(doctor.name)}&background=0ea5e9&color=fff`}
                    alt={doctor.name} className="w-16 h-16 rounded-full object-cover" />
                  <div>
                    <h3 className="font-semibold text-slate-800">{doctor.name}</h3>
                    <p className="text-primary-600 text-sm">{doctor.specialization}</p>
                    <p className="text-slate-500 text-sm">{doctor.experience} yrs exp</p>
                  </div>
                </div>
              )}

              {/* Consultation Type */}
              <div className="card p-5">
                <h3 className="font-semibold mb-3">Consultation Type</h3>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { value: 'in_person', label: '🏥 In-Person', fee: doctor?.consultationFee },
                    { value: 'online', label: '💻 Online', fee: doctor?.onlineConsultationFee },
                  ].map(({ value, label, fee }) => (
                    <button key={value} type="button" onClick={() => setType(value)}
                      disabled={value === 'online' && !doctor?.acceptsOnlineConsultation}
                      className={`p-4 rounded-xl border-2 text-left transition-all ${type === value ? 'border-primary-500 bg-primary-50' : 'border-slate-200 hover:border-slate-300'} disabled:opacity-40`}>
                      <p className="font-medium text-slate-800">{label}</p>
                      {fee && <p className="text-sm text-primary-600 font-semibold mt-1">{formatCurrency(fee)}</p>}
                    </button>
                  ))}
                </div>
              </div>

              {/* Date Selection */}
              <div className="card p-5">
                <h3 className="font-semibold mb-3">Select Date</h3>
                <input type="date" min={minDate} value={selectedDate} onChange={(e) => { setSelectedDate(e.target.value); setSelectedSlot(''); }}
                  className="input max-w-xs" />
              </div>

              {/* Time Slots */}
              {selectedDate && (
                <div className="card p-5">
                  <h3 className="font-semibold mb-3">Available Time Slots</h3>
                  {sLoading ? <LoadingSpinner size="sm" text="Loading slots..." /> : !slotsData?.length ? (
                    <p className="text-slate-500 text-sm">No slots available for this date</p>
                  ) : (
                    <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                      {slotsData.map(({ time, displayTime, isBooked }) => (
                        <button key={time} type="button" onClick={() => !isBooked && setSelectedSlot(time)} disabled={isBooked}
                          className={`p-2 rounded-lg text-xs font-medium border transition-all ${isBooked ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed line-through' : selectedSlot === time ? 'bg-primary-500 text-white border-primary-500' : 'bg-white text-slate-700 border-slate-200 hover:border-primary-400'}`}>
                          {displayTime}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Patient Info */}
              <div className="card p-5">
                <h3 className="font-semibold mb-4">Patient Information</h3>
                <form id="booking-form" onSubmit={handleSubmit(onSubmit)}>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="label">Patient Name *</label>
                      <input {...register('patientName', { required: true })} className="input" placeholder="Full name" />
                    </div>
                    <div>
                      <label className="label">Phone *</label>
                      <input {...register('patientPhone', { required: true })} className="input" placeholder="+91..." />
                    </div>
                    <div>
                      <label className="label">Age</label>
                      <input type="number" {...register('age')} className="input" placeholder="Years" />
                    </div>
                    <div>
                      <label className="label">Gender</label>
                      <select {...register('gender')} className="input">
                        <option value="">Select</option>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                    <div className="col-span-2">
                      <label className="label">Symptoms / Reason for Visit</label>
                      <textarea {...register('symptoms')} className="input min-h-[80px] resize-none" placeholder="Describe your symptoms..." />
                    </div>
                    <div className="col-span-2">
                      <label className="label">Additional Notes</label>
                      <textarea {...register('notes')} className="input min-h-[60px] resize-none" placeholder="Allergies, current medications..." />
                    </div>
                  </div>
                </form>
              </div>
            </div>

            {/* Summary Sidebar */}
            <div>
              <div className="card p-5 sticky top-20">
                <h3 className="font-semibold mb-4">Booking Summary</h3>
                <div className="space-y-3 text-sm">
                  {doctor && <div className="flex justify-between"><span className="text-slate-500">Doctor</span><span className="font-medium">{doctor.name}</span></div>}
                  <div className="flex justify-between"><span className="text-slate-500">Type</span><span className="font-medium capitalize">{type.replace('_',' ')}</span></div>
                  {selectedDate && <div className="flex justify-between"><span className="text-slate-500">Date</span><span className="font-medium">{new Date(selectedDate).toDateString()}</span></div>}
                  {selectedSlot && <div className="flex justify-between"><span className="text-slate-500">Time</span><span className="font-medium">{selectedSlot}</span></div>}
                  <div className="border-t border-slate-100 pt-3 flex justify-between font-semibold">
                    <span>Consultation Fee</span>
                    <span className="text-primary-600">{formatCurrency(type === 'online' ? doctor?.onlineConsultationFee : doctor?.consultationFee)}</span>
                  </div>
                </div>
                <button form="booking-form" type="submit" disabled={bookMutation.isPending || !selectedSlot || !selectedDate}
                  className="btn btn-primary w-full mt-5 btn-lg">
                  {bookMutation.isPending ? <span className="spinner w-5 h-5" /> : '✅ Confirm Appointment'}
                </button>
                <p className="text-xs text-slate-400 text-center mt-3">A confirmation will be sent to your email</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BookAppointmentPage;
