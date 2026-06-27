import { Outlet, Link, NavLink, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { logoutUser } from '../store/slices/authSlice';

const adminLinks = [
  { to: '/admin', label: 'Dashboard', icon: '📊', end: true },
  { to: '/admin/users', label: 'Users', icon: '👥' },
  { to: '/admin/hospitals', label: 'Hospitals', icon: '🏥' },
  { to: '/admin/doctors', label: 'Doctors', icon: '👨‍⚕️' },
  { to: '/admin/pharmacies', label: 'Pharmacies', icon: '💊' },
  { to: '/admin/ambulances', label: 'Ambulances', icon: '🚑' },
  { to: '/admin/appointments', label: 'Appointments', icon: '📅' },
  { to: '/admin/contributions', label: 'Contributions', icon: '✏️' },
  { to: '/admin/reviews', label: 'Reviews', icon: '⭐' },
  { to: '/admin/emergency', label: 'Emergency Contacts', icon: '🆘' },
];

const AdminLayout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-100 flex flex-col fixed inset-y-0 z-30">
        <div className="p-5 border-b border-slate-100">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-9 h-9 gradient-primary rounded-xl flex items-center justify-center text-white font-bold text-lg">S</div>
            <div>
              <p className="text-sm font-bold text-slate-800">Healthcare Hub</p>
              <p className="text-xs text-primary-600 font-medium">Admin Panel</p>
            </div>
          </Link>
        </div>
        <nav className="flex-1 overflow-y-auto p-3">
          {adminLinks.map(({ to, label, icon, end }) => (
            <NavLink key={to} to={to} end={end}
              className={({ isActive }) => `sidebar-link mb-1 ${isActive ? 'sidebar-link-active' : 'sidebar-link-inactive'}`}>
              <span>{icon}</span>
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="p-3 border-t border-slate-100">
          <Link to="/" className="sidebar-link sidebar-link-inactive mb-1">🌐 View Site</Link>
          <button onClick={() => { dispatch(logoutUser()); navigate('/login'); }}
            className="sidebar-link sidebar-link-inactive w-full text-red-500 hover:bg-red-50">
            🚪 Logout
          </button>
        </div>
      </aside>
      {/* Main */}
      <div className="flex-1 ml-64">
        <header className="bg-white border-b border-slate-100 px-6 py-4 sticky top-0 z-20">
          <h1 className="text-lg font-semibold text-slate-800">Admin Panel</h1>
        </header>
        <main className="p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
