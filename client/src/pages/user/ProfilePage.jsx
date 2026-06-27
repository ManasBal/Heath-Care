import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useForm } from 'react-hook-form';
import { useMutation } from '@tanstack/react-query';
import { useAuth } from '../../hooks/useAuth';
import { setUser } from '../../store/slices/authSlice';
import api from '../../services/api';
import { BLOOD_GROUPS } from '../../utils/constants';
import { getInitials } from '../../utils/helpers';
import toast from 'react-hot-toast';

const ProfilePage = () => {
  const { user } = useAuth();
  const dispatch = useDispatch();
  const [tab, setTab] = useState('profile');

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: {
      name: user?.name || '', phone: user?.phone || '',
      gender: user?.gender || '', bloodGroup: user?.bloodGroup || '',
      'address.city': user?.address?.city || '', 'address.state': user?.address?.state || '',
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data) => api.put('/users/profile', data),
    onSuccess: (res) => {
      dispatch(setUser(res.data.data.user));
      localStorage.setItem('shh_user', JSON.stringify(res.data.data.user));
      toast.success('Profile updated!');
    },
    onError: () => toast.error('Update failed'),
  });

  const passwordMutation = useMutation({
    mutationFn: (data) => api.patch('/auth/update-password', data),
    onSuccess: () => toast.success('Password changed!'),
    onError: (err) => toast.error(err.response?.data?.message || 'Failed'),
  });

  const tabs = [
    { id: 'profile', label: '👤 Profile' },
    { id: 'password', label: '🔒 Password' },
    { id: 'medical', label: '🩺 Medical Info' },
  ];

  return (
    <div>
      <div className="page-header">
        <div className="container-custom">
          <div className="flex items-center gap-5">
            <div className="w-20 h-20 gradient-primary rounded-2xl flex items-center justify-center text-white text-2xl font-bold border-2 border-white/30">
              {user?.avatar?.url ? (
                <img src={user.avatar.url} alt={user.name} className="w-full h-full rounded-2xl object-cover" />
              ) : getInitials(user?.name)}
            </div>
            <div>
              <h1 className="text-2xl font-display font-bold">{user?.name}</h1>
              <p className="text-primary-100 capitalize">{user?.role?.replace('_',' ')}</p>
              <p className="text-primary-200 text-sm">{user?.email}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container-custom py-8 max-w-3xl">
        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-slate-200">
          {tabs.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors ${tab === t.id ? 'border-primary-500 text-primary-700' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'profile' && (
          <form onSubmit={handleSubmit((data) => updateMutation.mutate(data))} className="card p-6">
            <h2 className="text-lg font-semibold mb-5">Personal Information</h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="label">Full Name</label>
                <input {...register('name', { required: true })} className="input" />
              </div>
              <div>
                <label className="label">Phone</label>
                <input {...register('phone')} className="input" placeholder="+91 98765 43210" />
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
              <div>
                <label className="label">City</label>
                <input {...register('address.city')} className="input" placeholder="Your city" />
              </div>
              <div>
                <label className="label">State</label>
                <input {...register('address.state')} className="input" placeholder="Your state" />
              </div>
            </div>
            <button type="submit" disabled={updateMutation.isPending} className="btn btn-primary mt-5">
              {updateMutation.isPending ? <span className="spinner w-4 h-4" /> : 'Save Changes'}
            </button>
          </form>
        )}

        {tab === 'password' && (
          <form onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.target);
            passwordMutation.mutate({ currentPassword: fd.get('current'), newPassword: fd.get('new'), confirmPassword: fd.get('confirm') });
          }} className="card p-6">
            <h2 className="text-lg font-semibold mb-5">Change Password</h2>
            <div className="space-y-4">
              <div>
                <label className="label">Current Password</label>
                <input type="password" name="current" className="input" required />
              </div>
              <div>
                <label className="label">New Password</label>
                <input type="password" name="new" className="input" required minLength={8} />
              </div>
              <div>
                <label className="label">Confirm New Password</label>
                <input type="password" name="confirm" className="input" required />
              </div>
            </div>
            <button type="submit" disabled={passwordMutation.isPending} className="btn btn-primary mt-5">
              {passwordMutation.isPending ? <span className="spinner w-4 h-4" /> : 'Update Password'}
            </button>
          </form>
        )}

        {tab === 'medical' && (
          <form onSubmit={handleSubmit((data) => updateMutation.mutate(data))} className="card p-6">
            <h2 className="text-lg font-semibold mb-5">Medical Information</h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Blood Group</label>
                <select {...register('bloodGroup')} className="input">
                  <option value="">Select</option>
                  {BLOOD_GROUPS.map((b) => <option key={b} value={b}>{b}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Date of Birth</label>
                <input type="date" {...register('dateOfBirth')} className="input" />
              </div>
              <div className="col-span-2">
                <label className="label">Known Allergies (comma separated)</label>
                <input {...register('allergiesText')} className="input" placeholder="Penicillin, Pollen, etc." />
              </div>
              <div className="col-span-2">
                <label className="label">Emergency Contact Name</label>
                <input {...register('emergencyContact.name')} className="input" placeholder="Contact person name" />
              </div>
              <div>
                <label className="label">Emergency Contact Phone</label>
                <input {...register('emergencyContact.phone')} className="input" />
              </div>
              <div>
                <label className="label">Relation</label>
                <input {...register('emergencyContact.relation')} className="input" placeholder="Spouse, Parent..." />
              </div>
            </div>
            <button type="submit" disabled={updateMutation.isPending} className="btn btn-primary mt-5">
              {updateMutation.isPending ? <span className="spinner w-4 h-4" /> : 'Save Medical Info'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;
