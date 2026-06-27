import { useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import api from '../../services/api';
import toast from 'react-hot-toast';

const ResetPasswordPage = () => {
  const [params] = useSearchParams();
  const token = params.get('token');
  const navigate = useNavigate();
  const [form, setForm] = useState({ password: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) { toast.error('Passwords do not match'); return; }
    setLoading(true);
    try {
      await api.patch(`/auth/reset-password/${token}`, { password: form.password, confirmPassword: form.confirmPassword });
      toast.success('Password reset successful! Please login.');
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to reset password');
    } finally { setLoading(false); }
  };

  if (!token) return <div className="text-center"><p className="text-red-500">Invalid reset link.</p><Link to="/forgot-password" className="btn btn-primary mt-4">Request New Link</Link></div>;

  return (
    <div>
      <h2 className="text-2xl font-display font-bold text-slate-800 mb-2">Set New Password</h2>
      <p className="text-slate-500 mb-6 text-sm">Enter your new password below</p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label">New Password</label>
          <input type="password" value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} className="input" required minLength={8} placeholder="Min 8 characters" />
        </div>
        <div>
          <label className="label">Confirm Password</label>
          <input type="password" value={form.confirmPassword} onChange={(e) => setForm((f) => ({ ...f, confirmPassword: e.target.value }))} className="input" required placeholder="Repeat password" />
        </div>
        <button type="submit" disabled={loading} className="btn btn-primary w-full btn-lg">
          {loading ? <span className="spinner w-5 h-5" /> : 'Reset Password'}
        </button>
      </form>
    </div>
  );
};

export default ResetPasswordPage;
