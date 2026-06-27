 import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import api from '../../services/api';
import { SPECIALIZATIONS, HOSPITAL_TYPES } from '../../utils/constants';
import toast from 'react-hot-toast';

const ImageUpload = ({ label, multiple = true, onUploaded }) => {
  const [uploading, setUploading] = useState(false);
  const [previews, setPreviews] = useState([]);

  const handleChange = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    setUploading(true);
    try {
      const uploaded = await Promise.all(
        files.map(async (file) => {
          const fd = new FormData();
          fd.append('image', file);
          const { data } = await api.post('/upload/single', fd, {
            headers: { 'Content-Type': 'multipart/form-data' },
          });
          return { url: data.data.url, public_id: data.data.public_id };
        })
      );
      setPreviews((prev) => (multiple ? [...prev, ...uploaded] : uploaded));
      onUploaded((prev) => (multiple ? [...prev, ...uploaded] : uploaded));
      toast.success(`${uploaded.length} image(s) uploaded`);
    } catch {
      toast.error('Image upload failed');
    } finally {
      setUploading(false);
    }
  };

  const remove = (index) => {
    setPreviews((prev) => {
      const updated = prev.filter((_, i) => i !== index);
      onUploaded(() => updated);
      return updated;
    });
  };

  return (
    <div>
      <label className="label">{label}</label>
      <label className="flex flex-col items-center justify-center w-full h-28 border-2 border-dashed border-slate-300 rounded-xl cursor-pointer hover:border-primary-400 hover:bg-primary-50 transition-colors">
        {uploading ? (
          <span className="spinner w-6 h-6" />
        ) : (
          <div className="flex flex-col items-center gap-1">
            <span className="text-2xl">📷</span>
            <span className="text-sm font-medium text-slate-600">Click to upload</span>
            <span className="text-xs text-slate-400">JPG, PNG, WEBP · Max 5MB each</span>
          </div>
        )}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple={multiple}
          className="hidden"
          onChange={handleChange}
          disabled={uploading}
        />
      </label>

      {previews.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-3">
          {previews.map((img, i) => (
            <div key={i} className="relative">
              <img
                src={img.url}
                alt={`preview-${i}`}
                className="w-20 h-20 rounded-lg object-cover border border-slate-200"
              />
              <button
                type="button"
                onClick={() => remove(i)}
                className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 hover:bg-red-600 text-white rounded-full text-xs flex items-center justify-center shadow"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const ContributePage = () => {
  const [type, setType] = useState('hospital');
  const [images, setImages] = useState([]);

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const submitMutation = useMutation({
    mutationFn: (data) => api.post('/contributions', {
      type,
      data: {
        ...data,
        // hospital & pharmacy use images[], doctor uses photo
        ...(type === 'doctor'
          ? { photo: images[0] || null }
          : { images }),
      },
    }),
    onSuccess: () => {
      toast.success('Thank you! Your submission is under review.');
      reset();
      setImages([]);
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Submission failed'),
  });

  const types = [
    { id: 'hospital',  label: '🏥 Hospital'  },
    { id: 'doctor',    label: '👨‍⚕️ Doctor'    },
    { id: 'pharmacy',  label: '💊 Pharmacy'  },
    { id: 'ambulance', label: '🚑 Ambulance' },
  ];

  return (
    <div>
      <div className="page-header">
        <div className="container-custom">
          <h1 className="text-2xl font-display font-bold mb-2">Contribute to the Community</h1>
          <p className="text-primary-100">Help others by adding healthcare resources</p>
        </div>
      </div>

      <div className="container-custom py-8 max-w-2xl">
        {/* Type Switcher */}
        <div className="card p-4 mb-6 flex gap-2">
          {types.map((t) => (
            <button
              key={t.id}
              onClick={() => { setType(t.id); reset(); setImages([]); }}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
                type === t.id ? 'bg-primary-500 text-white' : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-2 mb-5 p-3 bg-amber-50 rounded-xl border border-amber-200">
            <span>ℹ️</span>
            <p className="text-sm text-amber-800">Your submission will be reviewed by our team before being published.</p>
          </div>

          <form onSubmit={handleSubmit((data) => submitMutation.mutate(data))} className="space-y-4">

            {/* ── HOSPITAL ── */}
            {type === 'hospital' && (
              <>
                <div>
                  <label className="label">Hospital Name *</label>
                  <input {...register('name', { required: true })} className="input" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label">Type *</label>
                    <select {...register('type', { required: true })} className="input">
                      {HOSPITAL_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="label">City *</label>
                    <input {...register('address.city', { required: true })} className="input" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div><label className="label">State</label><input {...register('address.state')} className="input" /></div>
                  <div><label className="label">Pincode</label><input {...register('address.pincode')} className="input" /></div>
                </div>
                <div><label className="label">Street Address</label><input {...register('address.street')} className="input" /></div>
                <div><label className="label">Phone (comma separated)</label><input {...register('contactPhone')} className="input" placeholder="98765 43210, 91234 56789" /></div>
                <div><label className="label">Emergency Number</label><input {...register('contact.emergency')} className="input" /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div><label className="label">Total Beds</label><input type="number" {...register('beds.total')} className="input" /></div>
                  <div><label className="label">ICU Beds</label><input type="number" {...register('beds.icu')} className="input" /></div>
                </div>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" {...register('emergencyServices')} className="rounded" />
                    <span className="text-sm">24/7 Emergency</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" {...register('ambulanceService')} className="rounded" />
                    <span className="text-sm">Ambulance Service</span>
                  </label>
                </div>
                <div><label className="label">Description</label><textarea {...register('description')} className="input min-h-[80px] resize-none" /></div>

                {/* ── HOSPITAL IMAGES ── */}
                <ImageUpload
                  label="Hospital Photos (optional — up to 5)"
                  multiple={true}
                  onUploaded={setImages}
                />
              </>
            )}

            {/* ── DOCTOR ── */}
            {type === 'doctor' && (
              <>
                <div><label className="label">Doctor Name *</label><input {...register('name', { required: true })} className="input" placeholder="Dr. Full Name" /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label">Specialization *</label>
                    <select {...register('specialization', { required: true })} className="input">
                      {SPECIALIZATIONS.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div><label className="label">Experience (years) *</label><input type="number" {...register('experience', { required: true })} className="input" /></div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div><label className="label">Consultation Fee (₹)</label><input type="number" {...register('consultationFee')} className="input" /></div>
                  <div><label className="label">City</label><input {...register('address.city')} className="input" /></div>
                </div>
                <div><label className="label">Hospital Name</label><input {...register('hospitalName')} className="input" /></div>
                <div><label className="label">Phone</label><input {...register('phone')} className="input" /></div>
                <div><label className="label">Email</label><input type="email" {...register('email')} className="input" /></div>
                <div><label className="label">About</label><textarea {...register('about')} className="input min-h-[80px] resize-none" /></div>

                {/* ── DOCTOR PHOTO ── */}
                <ImageUpload
                  label="Doctor Photo (optional)"
                  multiple={false}
                  onUploaded={setImages}
                />
              </>
            )}

            {/* ── PHARMACY ── */}
            {type === 'pharmacy' && (
              <>
                <div><label className="label">Pharmacy Name *</label><input {...register('name', { required: true })} className="input" /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div><label className="label">City *</label><input {...register('address.city', { required: true })} className="input" /></div>
                  <div><label className="label">State</label><input {...register('address.state')} className="input" /></div>
                </div>
                <div><label className="label">Street Address</label><input {...register('address.street')} className="input" /></div>
                <div><label className="label">Phone</label><input {...register('contactPhone')} className="input" /></div>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" {...register('homeDelivery')} className="rounded" />
                    <span className="text-sm">Home Delivery</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" {...register('isOpen24x7')} className="rounded" />
                    <span className="text-sm">Open 24/7</span>
                  </label>
                </div>

                {/* ── PHARMACY IMAGES ── */}
                <ImageUpload
                  label="Pharmacy Photos (optional)"
                  multiple={true}
                  onUploaded={setImages}
                />
              </>
            )}

            {/* ── AMBULANCE ── */}
            {type === 'ambulance' && (
              <>
                <div><label className="label">Service Name *</label><input {...register('serviceName', { required: true })} className="input" /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label">Provider Type</label>
                    <select {...register('providerType')} className="input">
                      <option value="government">Government</option>
                      <option value="private">Private</option>
                      <option value="ngo">NGO</option>
                      <option value="hospital">Hospital</option>
                    </select>
                  </div>
                  <div><label className="label">City *</label><input {...register('address.city', { required: true })} className="input" /></div>
                </div>
                <div><label className="label">Phone Numbers (comma separated) *</label><input {...register('contactPhone', { required: true })} className="input" /></div>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" {...register('isAvailable24x7')} className="rounded" />
                    <span className="text-sm">24/7 Available</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" {...register('freeService')} className="rounded" />
                    <span className="text-sm">Free Service</span>
                  </label>
                </div>
                <div><label className="label">Description</label><textarea {...register('description')} className="input min-h-[60px] resize-none" /></div>

                {/* ── AMBULANCE IMAGE ── */}
                <ImageUpload
                  label="Ambulance Photo (optional)"
                  multiple={false}
                  onUploaded={setImages}
                />
              </>
            )}

            <button
              type="submit"
              disabled={submitMutation.isPending}
              className="btn btn-primary w-full btn-lg"
            >
              {submitMutation.isPending ? <span className="spinner w-5 h-5" /> : '📤 Submit for Review'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ContributePage;