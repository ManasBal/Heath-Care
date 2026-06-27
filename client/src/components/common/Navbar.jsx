import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logoutUser } from '../../store/slices/authSlice';
import { toggleChatbot } from '../../store/slices/uiSlice';
import { getInitials } from '../../utils/helpers';

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useSelector((state) => state.auth);

  const navLinks = [
    { to: '/hospitals', label: 'Hospitals' },
    { to: '/doctors', label: 'Doctors' },
    { to: '/pharmacies', label: 'Pharmacies' },
    { to: '/ambulances', label: 'Ambulance' },
    { to: '/emergency', label: '🆘 Emergency', className: 'text-red-600 font-semibold' },
  ];

  return (
    <nav className="bg-white border-b border-slate-100 sticky top-0 z-40 shadow-sm">
      <div className="container-custom">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 gradient-primary rounded-xl flex items-center justify-center text-white font-bold text-lg">S</div>
            <div className="hidden sm:block">
              <span className="font-display font-bold text-slate-800 text-lg">Smart</span>
              <span className="font-display font-bold text-primary-600 text-lg">Healthcare</span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => (
              <NavLink key={link.to} to={link.to}
                className={({ isActive }) =>
                  `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${link.className || ''} ${isActive ? 'bg-primary-50 text-primary-700' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'}`
                }>
                {link.label}
              </NavLink>
            ))}
          </div>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            <button onClick={() => dispatch(toggleChatbot())}
              className="btn btn-secondary btn-sm hidden sm:flex" title="AI HealthBot">
              🤖 HealthBot
            </button>

            {isAuthenticated ? (
              <div className="relative">
                <button onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-slate-50 transition-colors">
                  {user?.avatar?.url ? (
                    <img src={user.avatar.url} alt={user.name} className="w-8 h-8 rounded-full object-cover" />
                  ) : (
                    <div className="w-8 h-8 gradient-primary rounded-full flex items-center justify-center text-white text-sm font-bold">
                      {getInitials(user?.name)}
                    </div>
                  )}
                  <span className="hidden sm:block text-sm font-medium text-slate-700 max-w-[100px] truncate">{user?.name}</span>
                  <span className="text-slate-400 text-xs">▾</span>
                </button>

                {profileOpen && (
                  <div className="absolute right-0 top-full mt-1 w-52 bg-white rounded-xl shadow-xl border border-slate-100 py-2 z-50 animate-fade-in">
                    <div className="px-4 py-2 border-b border-slate-100">
                      <p className="text-sm font-semibold text-slate-800 truncate">{user?.name}</p>
                      <p className="text-xs text-slate-500 capitalize">{user?.role?.replace('_',' ')}</p>
                    </div>
                    {[
                      { to: '/profile', label: '👤 My Profile' },
                      { to: '/appointments/my', label: '📅 My Appointments' },
                      { to: '/contributions/my', label: '✏️ My Contributions' },
                      ...(user?.role === 'admin' ? [{ to: '/admin', label: '⚙️ Admin Panel' }] : []),
                    ].map(({ to, label }) => (
                      <Link key={to} to={to} onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors">
                        {label}
                      </Link>
                    ))}
                    <div className="border-t border-slate-100 mt-1 pt-1">
                      <button onClick={() => { dispatch(logoutUser()); setProfileOpen(false); navigate('/'); }}
                        className="w-full text-left flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors">
                        🚪 Logout
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login" className="btn btn-secondary btn-sm">Login</Link>
                <Link to="/register" className="btn btn-primary btn-sm">Sign Up</Link>
              </div>
            )}

            {/* Mobile menu toggle */}
            <button onClick={() => setMenuOpen(!menuOpen)} className="lg:hidden btn btn-ghost p-2">
              {menuOpen ? '✕' : '☰'}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {menuOpen && (
          <div className="lg:hidden border-t border-slate-100 py-3 animate-slide-up">
            {navLinks.map((link) => (
              <NavLink key={link.to} to={link.to} onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `block px-4 py-2.5 text-sm font-medium rounded-lg mx-1 mb-1 ${link.className || ''} ${isActive ? 'bg-primary-50 text-primary-700' : 'text-slate-600 hover:bg-slate-50'}`
                }>
                {link.label}
              </NavLink>
            ))}
            <button onClick={() => { dispatch(toggleChatbot()); setMenuOpen(false); }}
              className="w-full text-left block px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 rounded-lg mx-1">
              🤖 AI HealthBot
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
