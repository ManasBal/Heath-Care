import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '../../hooks/useAuth';

const schema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().optional(),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
  role: z.enum(['user', 'doctor', 'hospital_manager', 'pharmacy_owner']),
}).refine((d) => d.password === d.confirmPassword, { message: 'Passwords do not match', path: ['confirmPassword'] });

const RegisterPage = () => {
  const { register: registerUser, loading, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { role: 'user' },
  });

  useEffect(() => { if (isAuthenticated) navigate('/'); }, [isAuthenticated]);
 const onSubmit = (data) => {
  registerUser(data);
};
  return (
    <div>
      <h2 className="text-2xl font-display font-bold text-slate-800 mb-2">Create Account</h2>
      <p className="text-slate-500 mb-6 text-sm">Join Smart Healthcare Hub for free</p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="col-span-2">
            <label className="label">Full Name *</label>
            <input {...register('name')} className={`input ${errors.name ? 'input-error' : ''}`} placeholder="Dr. John Doe" />
            {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
          </div>
          <div>
            <label className="label">Email *</label>
            <input type="email" {...register('email')} className={`input ${errors.email ? 'input-error' : ''}`} placeholder="john@email.com" />
            {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
          </div>
          <div>
            <label className="label">Phone</label>
            <input {...register('phone')} className="input" placeholder="+91 98765 43210" />
          </div>
          <div className="col-span-2">
            <label className="label">I am a *</label>
            <select {...register('role')} className="input">
              <option value="user">Patient / General User</option>
              <option value="doctor">Doctor</option>
              <option value="hospital_manager">Hospital Manager</option>
              <option value="pharmacy_owner">Pharmacy Owner</option>
            </select>
          </div>
          <div>
            <label className="label">Password *</label>
            <input type="password" {...register('password')} className={`input ${errors.password ? 'input-error' : ''}`} placeholder="Min 8 chars" />
            {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
          </div>
          <div>
            <label className="label">Confirm Password *</label>
            <input type="password" {...register('confirmPassword')} className={`input ${errors.confirmPassword ? 'input-error' : ''}`} placeholder="Repeat password" />
            {errors.confirmPassword && <p className="text-red-500 text-xs mt-1">{errors.confirmPassword.message}</p>}
          </div>
        </div>
        <button type="submit" disabled={loading} className="btn btn-primary w-full btn-lg">
          {loading ? <span className="spinner w-5 h-5" /> : '🚀 Create Free Account'}
        </button>
      </form>

      <p className="text-center text-slate-500 text-sm mt-6">
        Already have an account?{' '}
        <Link to="/login" className="text-primary-600 font-semibold hover:underline">Login here</Link>
      </p>
    </div>
  );
};

export default RegisterPage;
