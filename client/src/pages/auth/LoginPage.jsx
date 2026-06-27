import { useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '../../hooks/useAuth';

const schema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(1, 'Password required'),
});

const LoginPage = () => {
  const { login, loading, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';

  const { register, handleSubmit, formState: { errors } } = useForm({ resolver: zodResolver(schema) });

  useEffect(() => { if (isAuthenticated) navigate(from, { replace: true }); }, [isAuthenticated]);

  const onSubmit = (data) => login(data);

  return (
    <div>
      <h2 className="text-2xl font-display font-bold text-slate-800 mb-2">Welcome Back</h2>
      <p className="text-slate-500 mb-6 text-sm">Login to your Smart Healthcare Hub account</p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="label">Email Address</label>
          <input type="email" {...register('email')} className={`input ${errors.email ? 'input-error' : ''}`} placeholder="your@email.com" />
          {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
        </div>
        <div>
          <div className="flex justify-between items-center mb-1.5">
            <label className="label mb-0">Password</label>
            <Link to="/forgot-password" className="text-xs text-primary-600 hover:underline">Forgot password?</Link>
          </div>
          <input type="password" {...register('password')} className={`input ${errors.password ? 'input-error' : ''}`} placeholder="••••••••" />
          {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
        </div>
        <button type="submit" disabled={loading} className="btn btn-primary w-full btn-lg">
          {loading ? <span className="spinner w-5 h-5" /> : 'Login'}
        </button>
      </form>

      <div className="mt-6 text-center">
        <p className="text-slate-500 text-sm">
          Don't have an account?{' '}
          <Link to="/register" className="text-primary-600 font-semibold hover:underline">Create one free</Link>
        </p>
      </div>

      <div className="mt-6 p-4 bg-amber-50 rounded-xl border border-amber-200">
        <p className="text-xs font-semibold text-amber-800 mb-2">🔑 Demo Credentials</p>
        <p className="text-xs text-amber-700">Admin: admin@smarthealthcarehub.com / Admin@123456</p>
      </div>
    </div>
  );
};

export default LoginPage;
