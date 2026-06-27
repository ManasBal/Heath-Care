import { useQuery } from '@tanstack/react-query';
import { emergencyService } from '../../services/emergencyService';
import { EMERGENCY_NUMBERS } from '../../utils/constants';

const EmergencyPage = () => {
  const { data: contacts } = useQuery({
    queryKey: ['emergency-contacts'],
    queryFn: () => emergencyService.getContacts(),
    select: (d) => d.data.data.contacts,
  });

  return (
    <div>
      <div className="bg-red-600 text-white py-12">
        <div className="container-custom text-center">
          <div className="text-6xl mb-4">🆘</div>
          <h1 className="text-3xl md:text-4xl font-display font-bold mb-3">Emergency Services</h1>
          <p className="text-red-100 text-lg mb-6">In case of emergency, tap to call immediately</p>
          <div className="flex flex-wrap justify-center gap-3">
            <a href="tel:108" className="inline-flex items-center gap-2 bg-white text-red-600 px-8 py-4 rounded-2xl font-bold text-2xl shadow-lg hover:scale-105 transition-transform">
              🚑 108 — Ambulance
            </a>
            <a href="tel:112" className="inline-flex items-center gap-2 bg-white/20 text-white px-6 py-4 rounded-2xl font-bold text-xl border border-white/30">
              📞 112 — Emergency
            </a>
          </div>
        </div>
      </div>

      <div className="container-custom py-10">
        {/* National Numbers */}
        <h2 className="text-2xl font-display font-bold text-slate-800 mb-6">National Emergency Numbers</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-10">
          {EMERGENCY_NUMBERS.map(({ name, number, icon, color }) => (
            <a key={number} href={`tel:${number}`}
              className="emergency-btn p-6 rounded-2xl text-white transition-all hover:scale-105 shadow-lg"
              style={{ background: color }}>
              <span className="text-4xl">{icon}</span>
              <span className="font-bold text-lg">{name}</span>
              <span className="text-3xl font-extrabold">{number}</span>
              <span className="text-white/80 text-sm">Tap to Call</span>
            </a>
          ))}
        </div>

        {/* Dynamic contacts from DB */}
        {contacts && contacts.length > 0 && (
          <div>
            <h2 className="text-2xl font-display font-bold text-slate-800 mb-6">Local Emergency Contacts</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {contacts.map((c) => (
                <div key={c._id} className="card p-4 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-semibold text-slate-800">{c.name}</p>
                    {c.city && <p className="text-sm text-slate-500">{c.city}</p>}
                    <span className="badge badge-gray text-xs capitalize mt-1">{c.type?.replace('_',' ')}</span>
                  </div>
                  <a href={`tel:${c.number}`} className="btn btn-danger btn-sm whitespace-nowrap">📞 {c.number}</a>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SOS Guide */}
        <div className="card p-6 mt-10 border-l-4 border-red-500">
          <h3 className="text-lg font-bold text-slate-800 mb-4">🩺 Emergency First Aid Guide</h3>
          <div className="grid md:grid-cols-2 gap-4">
            {[
              { title: 'Heart Attack', steps: ['Call 108 immediately', 'Have person sit/lie down', 'Loosen tight clothing', 'Begin CPR if unconscious'] },
              { title: 'Choking', steps: ['Ask "Are you choking?"', 'Perform 5 back blows', 'Perform 5 abdominal thrusts', 'Repeat until dislodged'] },
              { title: 'Severe Bleeding', steps: ['Apply direct pressure', 'Use clean cloth/bandage', 'Do not remove cloth', 'Elevate if possible'] },
              { title: 'Unconsciousness', steps: ['Check for breathing', 'Call 108 immediately', 'Place in recovery position', 'Monitor breathing'] },
            ].map(({ title, steps }) => (
              <div key={title} className="bg-slate-50 rounded-xl p-4">
                <h4 className="font-semibold text-slate-800 mb-2">🔴 {title}</h4>
                <ol className="space-y-1">
                  {steps.map((s, i) => <li key={i} className="text-sm text-slate-600 flex gap-2"><span className="text-red-500 font-bold">{i+1}.</span>{s}</li>)}
                </ol>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmergencyPage;
