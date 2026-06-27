import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import toast from 'react-hot-toast';

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/auth/forgot-password', { email });
      setSent(true);
      toast.success('Reset link sent to your email!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send reset link');
    } finally { setLoading(false); }
  };

  if (sent) return (
    <div className="text-center">
      <div className="text-5xl mb-4">📧</div>
      <h2 className="text-xl font-bold text-slate-800 mb-2">Check Your Email</h2>
      <p className="text-slate-500 text-sm mb-6">We've sent a password reset link to <strong>{email}</strong></p>
      <Link to="/login" className="btn btn-primary w-full">Back to Login</Link>
    </div>
  );

  return (
    <div>
      <h2 className="text-2xl font-display font-bold text-slate-800 mb-2">Forgot Password?</h2>
      <p className="text-slate-500 mb-6 text-sm">Enter your email and we'll send you a reset link</p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label">Email Address</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input" required placeholder="your@email.com" />
        </div>
        <button type="submit" disabled={loading} className="btn btn-primary w-full btn-lg">
          {loading ? <span className="spinner w-5 h-5" /> : 'Send Reset Link'}
        </button>
      </form>
      <p className="text-center text-slate-500 text-sm mt-6">
        Remember it? <Link to="/login" className="text-primary-600 hover:underline">Login here</Link>
      </p>
    </div>
  );
};

export default ForgotPasswordPage;
