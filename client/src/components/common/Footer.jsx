import { Link } from 'react-router-dom';

const Footer = () => (
  <footer className="bg-slate-900 text-slate-400 pt-12 pb-6">
    <div className="container-custom">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-10">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-9 h-9 gradient-primary rounded-xl flex items-center justify-center text-white font-bold text-lg">S</div>
            <span className="text-white font-display font-bold text-xl">Smart Healthcare Hub</span>
          </div>
          <p className="text-sm leading-relaxed">Your complete healthcare solution. Find hospitals, doctors, pharmacies and book appointments online.</p>
          <div className="flex gap-3 mt-4">
            {['📧', '📱', '🐦'].map((icon, i) => (
              <button key={i} className="w-9 h-9 bg-slate-800 rounded-lg flex items-center justify-center hover:bg-slate-700 transition-colors">{icon}</button>
            ))}
          </div>
        </div>
        {[
          { title: 'Services', links: [{ to: '/hospitals', label: 'Find Hospitals' }, { to: '/doctors', label: 'Find Doctors' }, { to: '/pharmacies', label: 'Pharmacies' }, { to: '/ambulances', label: 'Ambulance Services' }, { to: '/emergency', label: 'Emergency' }] },
          { title: 'Quick Links', links: [{ to: '/appointments/book', label: 'Book Appointment' }, { to: '/search', label: 'Search' }, { to: '/contribute', label: 'Add Hospital/Doctor' }, { to: '/profile', label: 'My Profile' }] },
          { title: 'Emergency', links: [{ to: '#', label: '🚑 Ambulance: 108' }, { to: '#', label: '👮 Police: 100' }, { to: '#', label: '🚒 Fire: 101' }, { to: '#', label: '👩 Women: 1091' }] },
        ].map(({ title, links }) => (
          <div key={title}>
            <h4 className="text-white font-semibold mb-4">{title}</h4>
            <ul className="space-y-2">
              {links.map(({ to, label }) => (
                <li key={label}>
                  <Link to={to} className="text-sm hover:text-white transition-colors">{label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-slate-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <p className="text-sm">© {new Date().getFullYear()} Smart Healthcare Hub. All rights reserved.</p>
        <div className="flex gap-4 text-sm">
          <Link to="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
          <Link to="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
        </div>
      </div>
    </div>
  </footer>
);

export default Footer;
