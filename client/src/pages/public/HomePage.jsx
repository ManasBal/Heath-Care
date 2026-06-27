import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import SearchBar from '../../components/common/SearchBar';
import StarRating from '../../components/common/StarRating';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { hospitalService } from '../../services/hospitalService';
import { doctorService } from '../../services/doctorService';
import { EMERGENCY_NUMBERS } from '../../utils/constants';
import { formatCurrency } from '../../utils/helpers';

const FeatureCard = ({ icon, title, desc, to, color }) => (
  <Link to={to} className="card-hover p-6 text-center group">
    <div className={`w-14 h-14 ${color} rounded-2xl flex items-center justify-center text-2xl mx-auto mb-4 group-hover:scale-110 transition-transform`}>{icon}</div>
    <h3 className="font-semibold text-slate-800 mb-1">{title}</h3>
    <p className="text-sm text-slate-500">{desc}</p>
  </Link>
);

const StatItem = ({ value, label, icon }) => (
  <div className="text-center">
    <div className="text-3xl md:text-4xl font-display font-bold text-white mb-1">{value}</div>
    <div className="text-primary-100 text-sm">{icon} {label}</div>
  </div>
);

const HospitalCard = ({ hospital }) => (
  <Link to={`/hospitals/${hospital._id}`} className="card-hover p-5">
    <div className="flex items-start gap-4">
      <div className="w-14 h-14 gradient-primary rounded-xl flex items-center justify-center text-white text-2xl flex-shrink-0">🏥</div>
      <div className="flex-1 min-w-0">
        <h3 className="font-semibold text-slate-800 truncate">{hospital.name}</h3>
        <p className="text-sm text-slate-500">{hospital.address?.city}, {hospital.address?.state}</p>
        <div className="flex items-center justify-between mt-2">
          <StarRating rating={hospital.rating} showCount count={hospital.numReviews} />
          {hospital.emergencyServices && <span className="badge badge-danger text-xs">24/7 Emergency</span>}
        </div>
        {hospital.beds && (
          <p className="text-xs text-green-600 mt-1">🛏 {hospital.beds.available} beds available</p>
        )}
      </div>
    </div>
  </Link>
);

const DoctorCard = ({ doctor }) => (
  <Link to={`/doctors/${doctor._id}`} className="card-hover p-5">
    <div className="flex items-start gap-4">
      <img src={doctor.photo?.url || `https://ui-avatars.com/api/?name=${encodeURIComponent(doctor.name)}&background=0ea5e9&color=fff`}
        alt={doctor.name} className="w-14 h-14 rounded-full object-cover flex-shrink-0" />
      <div className="flex-1 min-w-0">
        <h3 className="font-semibold text-slate-800 truncate">{doctor.name}</h3>
        <p className="text-sm text-primary-600">{doctor.specialization}</p>
        <p className="text-xs text-slate-500">{doctor.experience} yrs exp • {doctor.hospital?.name || 'Independent'}</p>
        <div className="flex items-center justify-between mt-2">
          <StarRating rating={doctor.rating} showCount count={doctor.numReviews} />
          <span className="text-sm font-semibold text-slate-700">{formatCurrency(doctor.consultationFee)}</span>
        </div>
      </div>
    </div>
  </Link>
);

const HomePage = () => {
  const { data: hospitals, isLoading: hLoading } = useQuery({
    queryKey: ['featured-hospitals'],
    queryFn: () => hospitalService.getAll({ limit: 4, sort: 'rating' }),
    select: (d) => d.data.data,
  });

  const { data: doctors, isLoading: dLoading } = useQuery({
    queryKey: ['featured-doctors'],
    queryFn: () => doctorService.getAll({ limit: 4, sort: 'rating' }),
    select: (d) => d.data.data,
  });

  return (
    <div>
      {/* Hero */}
      <section className="gradient-hero text-white py-20 md:py-28 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-40 h-40 bg-white rounded-full blur-3xl" />
          <div className="absolute bottom-10 right-10 w-60 h-60 bg-cyan-300 rounded-full blur-3xl" />
        </div>
        <div className="container-custom relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm text-white px-4 py-2 rounded-full text-sm font-medium mb-6">
              🏥 Smart Healthcare Hub — Your Health, Our Priority
            </div>
            <h1 className="text-4xl md:text-6xl font-display font-bold mb-6 leading-tight">
              Healthcare Made <span className="text-cyan-300">Simple</span> & Accessible
            </h1>
            <p className="text-primary-100 text-lg mb-8 leading-relaxed">
              Find nearby hospitals, book doctor appointments, locate pharmacies, and access emergency services — all in one place.
            </p>
            <SearchBar className="max-w-2xl mx-auto" placeholder="Search hospitals, doctors, specializations..." />
            <div className="flex flex-wrap justify-center gap-3 mt-6">
              {['🏥 Find Hospital', '👨‍⚕️ Find Doctor', '💊 Find Pharmacy', '🚑 Ambulance'].map((item) => (
                <span key={item} className="bg-white/20 backdrop-blur-sm text-white px-4 py-2 rounded-full text-sm font-medium">{item}</span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-primary-600 py-10">
        <div className="container-custom">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <StatItem value="500+" label="Hospitals" icon="🏥" />
            <StatItem value="2,000+" label="Doctors" icon="👨‍⚕️" />
            <StatItem value="1,500+" label="Pharmacies" icon="💊" />
            <StatItem value="50,000+" label="Appointments" icon="📅" />
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="section">
        <div className="container-custom">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-display font-bold text-slate-800 mb-3">Our Services</h2>
            <p className="text-slate-500 max-w-xl mx-auto">Everything you need for better healthcare — right at your fingertips</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { icon: '🏥', title: 'Hospitals', desc: 'Find nearby hospitals', to: '/hospitals', color: 'bg-blue-50' },
              { icon: '👨‍⚕️', title: 'Doctors', desc: 'Expert specialists', to: '/doctors', color: 'bg-green-50' },
              { icon: '📅', title: 'Appointments', desc: 'Book instantly', to: '/appointments/book', color: 'bg-purple-50' },
              { icon: '💊', title: 'Pharmacies', desc: 'Locate medicine shops', to: '/pharmacies', color: 'bg-amber-50' },
              { icon: '🚑', title: 'Ambulance', desc: 'Emergency transport', to: '/ambulances', color: 'bg-red-50' },
              { icon: '🆘', title: 'Emergency', desc: 'One-click SOS', to: '/emergency', color: 'bg-orange-50' },
            ].map((s) => <FeatureCard key={s.title} {...s} />)}
          </div>
        </div>
      </section>

      {/* Emergency Banner */}
      <section className="py-10 bg-red-50 border-y border-red-100">
        <div className="container-custom">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-display font-bold text-slate-800 mb-2">🆘 Emergency Services</h2>
            <p className="text-slate-600">One-click access to emergency services. Stay safe, stay prepared.</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {EMERGENCY_NUMBERS.map(({ name, number, icon, color }) => (
              <a key={number} href={`tel:${number}`}
                className="emergency-btn text-sm"
                style={{ background: color }}>
                <span className="text-2xl">{icon}</span>
                <span>{name}</span>
                <span className="text-xl font-bold">{number}</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Hospitals */}
      <section className="section">
        <div className="container-custom">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-display font-bold text-slate-800">Featured Hospitals</h2>
              <p className="text-slate-500 text-sm mt-1">Top-rated healthcare facilities near you</p>
            </div>
            <Link to="/hospitals" className="btn btn-secondary">View All →</Link>
          </div>
          {hLoading ? <LoadingSpinner /> : (
            <div className="grid md:grid-cols-2 gap-4">
              {hospitals?.map((h) => <HospitalCard key={h._id} hospital={h} />)}
            </div>
          )}
        </div>
      </section>

      {/* Featured Doctors */}
      <section className="section bg-slate-50">
        <div className="container-custom">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-display font-bold text-slate-800">Top Doctors</h2>
              <p className="text-slate-500 text-sm mt-1">Book appointments with expert specialists</p>
            </div>
            <Link to="/doctors" className="btn btn-secondary">View All →</Link>
          </div>
          {dLoading ? <LoadingSpinner /> : (
            <div className="grid md:grid-cols-2 gap-4">
              {doctors?.map((d) => <DoctorCard key={d._id} doctor={d} />)}
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="gradient-hero text-white py-16">
        <div className="container-custom text-center">
          <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">Know a Hospital or Doctor not listed?</h2>
          <p className="text-primary-100 mb-8 text-lg">Help us grow the community. Submit hospitals, doctors, pharmacies for review.</p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link to="/contribute" className="btn bg-white text-primary-700 hover:bg-primary-50 btn-lg font-semibold">
              ✏️ Contribute Now
            </Link>
            <Link to="/register" className="btn bg-white/20 text-white border border-white/30 hover:bg-white/30 btn-lg">
              🚀 Join Free
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
