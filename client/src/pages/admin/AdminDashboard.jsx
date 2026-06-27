import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, LineChart, Line, Area, AreaChart
} from 'recharts';
import { adminService } from '../../services/adminService';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatDate, getStatusColor } from '../../utils/helpers';

const COLORS = ['#0ea5e9', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

const StatCard = ({ icon, label, value, change, color, to }) => (
  <Link to={to || '#'} className="card p-5 hover:shadow-card-hover transition-all">
    <div className="flex items-center justify-between mb-3">
      <div className={`w-11 h-11 ${color} rounded-xl flex items-center justify-center text-xl`}>{icon}</div>
      {change !== undefined && (
        <span className={`text-xs font-medium px-2 py-1 rounded-full ${change >= 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          {change >= 0 ? '↑' : '↓'} {Math.abs(change)}%
        </span>
      )}
    </div>
    <p className="text-2xl font-display font-bold text-slate-800">{value?.toLocaleString()}</p>
    <p className="text-sm text-slate-500 mt-1">{label}</p>
  </Link>
);

const AdminDashboard = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: adminService.getDashboard,
    select: (d) => d.data.data,
    refetchInterval: 60000,
  });

  if (isLoading) return <LoadingSpinner />;

  const { stats, charts, recentAppointments, recentUsers } = data || {};

  const statCards = [
    { icon: '👥', label: 'Total Users', value: stats?.totalUsers, color: 'bg-blue-50', to: '/admin/users' },
    { icon: '🏥', label: 'Hospitals', value: stats?.totalHospitals, color: 'bg-green-50', to: '/admin/hospitals' },
    { icon: '👨‍⚕️', label: 'Doctors', value: stats?.totalDoctors, color: 'bg-purple-50', to: '/admin/doctors' },
    { icon: '💊', label: 'Pharmacies', value: stats?.totalPharmacies, color: 'bg-amber-50', to: '/admin/pharmacies' },
    { icon: '🚑', label: 'Ambulances', value: stats?.totalAmbulances, color: 'bg-red-50', to: '/admin/ambulances' },
    { icon: '📅', label: 'Appointments', value: stats?.totalAppointments, color: 'bg-cyan-50', to: '/admin/appointments' },
    { icon: '⭐', label: 'Reviews', value: stats?.totalReviews, color: 'bg-yellow-50', to: '/admin/reviews' },
    { icon: '✏️', label: 'Pending Reviews', value: stats?.pendingContributions, color: 'bg-orange-50', to: '/admin/contributions' },
  ];

  const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const monthlyData = charts?.monthlyAppointments?.map((m) => ({
    name: monthNames[m._id.month - 1],
    appointments: m.count,
  })) || [];

  const statusData = charts?.appointmentsByStatus?.map((s) => ({
    name: s._id?.charAt(0).toUpperCase() + s._id?.slice(1),
    value: s.count,
  })) || [];

  const roleData = charts?.usersByRole?.map((r) => ({
    name: r._id?.replace('_',' '),
    value: r.count,
  })) || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-slate-800">Dashboard Overview</h1>
        <p className="text-slate-500 text-sm mt-1">Welcome back, Admin! Here's what's happening today.</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((s) => <StatCard key={s.label} {...s} />)}
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-3 gap-5">
        {/* Monthly Appointments */}
        <div className="card p-5 lg:col-span-2">
          <h3 className="font-semibold text-slate-800 mb-4">📈 Monthly Appointments</h3>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={monthlyData}>
              <defs>
                <linearGradient id="appointGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip />
              <Area type="monotone" dataKey="appointments" stroke="#0ea5e9" fill="url(#appointGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Appointment Status */}
        <div className="card p-5">
          <h3 className="font-semibold text-slate-800 mb-4">📊 Appointment Status</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={statusData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} dataKey="value" paddingAngle={3}>
                {statusData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '12px' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Users by Role + Recent Data */}
      <div className="grid lg:grid-cols-3 gap-5">
        {/* Users by Role */}
        <div className="card p-5">
          <h3 className="font-semibold text-slate-800 mb-4">👥 Users by Role</h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={roleData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis type="number" tick={{ fontSize: 11 }} />
              <YAxis dataKey="name" type="category" tick={{ fontSize: 11 }} width={90} />
              <Tooltip />
              <Bar dataKey="value" fill="#0ea5e9" radius={[0,4,4,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Recent Appointments */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-800">📅 Recent Appointments</h3>
            <Link to="/admin/appointments" className="text-xs text-primary-600 hover:underline">View all</Link>
          </div>
          <div className="space-y-3">
            {recentAppointments?.slice(0,4).map((a) => (
              <div key={a._id} className="flex items-center gap-3">
                <div className="w-9 h-9 gradient-primary rounded-full flex items-center justify-center text-white text-sm flex-shrink-0">
                  {a.patient?.name?.charAt(0) || 'P'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-800 truncate">{a.patient?.name}</p>
                  <p className="text-xs text-slate-500">{a.doctor?.name} • {formatDate(a.appointmentDate)}</p>
                </div>
                <span className={`badge ${getStatusColor(a.status)} text-xs`}>{a.status}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Users */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-800">👤 Recent Users</h3>
            <Link to="/admin/users" className="text-xs text-primary-600 hover:underline">View all</Link>
          </div>
          <div className="space-y-3">
            {recentUsers?.slice(0,4).map((u) => (
              <div key={u._id} className="flex items-center gap-3">
                <div className="w-9 h-9 bg-slate-100 rounded-full flex items-center justify-center text-slate-600 text-sm font-bold flex-shrink-0">
                  {u.name?.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-800 truncate">{u.name}</p>
                  <p className="text-xs text-slate-500 capitalize">{u.role?.replace('_',' ')} • {formatDate(u.createdAt)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Pending Contributions Alert */}
      {stats?.pendingContributions > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">⚠️</span>
            <div>
              <p className="font-semibold text-amber-800">{stats.pendingContributions} contribution{stats.pendingContributions > 1 ? 's' : ''} pending review</p>
              <p className="text-sm text-amber-600">User submissions awaiting your approval</p>
            </div>
          </div>
          <Link to="/admin/contributions" className="btn btn-sm bg-amber-500 text-white hover:bg-amber-600">Review Now</Link>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
