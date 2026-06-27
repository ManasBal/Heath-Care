import { Outlet, Link } from 'react-router-dom';

const AuthLayout = () => (
  <div className="min-h-screen bg-gradient-to-br from-primary-600 via-primary-500 to-cyan-400 flex items-center justify-center p-4">
    <div className="w-full max-w-md">
      <div className="text-center mb-8">
        <Link to="/" className="inline-flex items-center gap-3 text-white">
          <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center text-2xl font-bold backdrop-blur-sm">S</div>
          <div className="text-left">
            <p className="font-display font-bold text-2xl">Smart Healthcare</p>
            <p className="text-primary-100 text-sm">Your Health, Our Priority</p>
          </div>
        </Link>
      </div>
      <div className="bg-white rounded-2xl shadow-2xl p-8 animate-slide-up">
        <Outlet />
      </div>
    </div>
  </div>
);

export default AuthLayout;
