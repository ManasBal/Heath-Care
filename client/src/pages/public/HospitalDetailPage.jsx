 import { useParams, Link } from 'react-router-dom';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { hospitalService } from '../../services/hospitalService';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StarRating from '../../components/common/StarRating';
import { formatCurrency, buildDirectionsUrl } from '../../utils/helpers';

const HospitalDetailPage = () => {
  const { id } = useParams();
  const [activeImg, setActiveImg] = useState(0);

  const { data, isLoading } = useQuery({
    queryKey: ['hospital', id],
    queryFn: () => hospitalService.getOne(id),
    select: (d) => d.data.data.hospital,
  });

  if (isLoading) return <LoadingSpinner />;
  if (!data) return <div className="container-custom py-16 text-center"><h2>Hospital not found</h2></div>;

  const h = data;
  const hasImages = h.images?.length > 0;

  return (
    <div>
      {/* ── HERO IMAGE BANNER ── */}
      {hasImages ? (
        <div className="w-full h-64 md:h-80 relative overflow-hidden bg-slate-900">
          <img
            src={h.images[activeImg]?.url}
            alt={h.name}
            className="w-full h-full object-cover opacity-80"
          />
          {/* Gradient overlay so text is readable */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

          {/* Thumbnail strip if multiple images */}
          {h.images.length > 1 && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
              {h.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImg(i)}
                  className={`w-12 h-8 rounded overflow-hidden border-2 transition-all ${
                    activeImg === i ? 'border-white' : 'border-white/30'
                  }`}
                >
                  <img src={img.url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}

          {/* Hospital name on top of image */}
          <div className="absolute bottom-0 left-0 right-0 p-6">
            <h1 className="text-2xl md:text-3xl font-display font-bold text-white mb-1">{h.name}</h1>
            <p className="text-white/80 text-sm">{h.address?.street}, {h.address?.city}, {h.address?.state} - {h.address?.pincode}</p>
            <div className="flex items-center gap-3 mt-2">
              <StarRating rating={h.rating} showCount count={h.numReviews} />
              {h.emergencyServices && <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">24/7 Emergency</span>}
              <span className="bg-white/20 text-white text-xs px-2 py-1 rounded-full capitalize">{h.type?.replace('_', ' ')}</span>
            </div>
          </div>
        </div>
      ) : (
        /* No images — use original gradient header */
        <div className="page-header">
          <div className="container-custom">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center text-3xl">🏥</div>
              <div>
                <h1 className="text-2xl md:text-3xl font-display font-bold mb-1">{h.name}</h1>
                <p className="text-primary-100">{h.address?.street}, {h.address?.city}, {h.address?.state} - {h.address?.pincode}</p>
                <div className="flex items-center gap-3 mt-2">
                  <StarRating rating={h.rating} showCount count={h.numReviews} />
                  {h.emergencyServices && <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">24/7 Emergency</span>}
                  <span className="bg-white/20 text-white text-xs px-2 py-1 rounded-full capitalize">{h.type?.replace('_', ' ')}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="container-custom py-8">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-5">

            {/* Bed Availability */}
            <div className="card p-5">
              <h2 className="text-lg font-semibold mb-4">🛏 Bed Availability</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: 'Total Beds', value: h.beds?.total, color: 'text-slate-800' },
                  { label: 'Available', value: h.beds?.available, color: 'text-green-600' },
                  { label: 'ICU Total', value: h.beds?.icu, color: 'text-slate-800' },
                  { label: 'ICU Available', value: h.beds?.icuAvailable, color: 'text-green-600' },
                ].map(({ label, value, color }) => (
                  <div key={label} className="bg-slate-50 rounded-xl p-4 text-center">
                    <p className={`text-2xl font-bold ${color}`}>{value ?? 'N/A'}</p>
                    <p className="text-xs text-slate-500 mt-1">{label}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* About */}
            {h.description && (
              <div className="card p-5">
                <h2 className="text-lg font-semibold mb-3">About</h2>
                <p className="text-slate-600 leading-relaxed">{h.description}</p>
              </div>
            )}

            {/* Services */}
            {h.services?.length > 0 && (
              <div className="card p-5">
                <h2 className="text-lg font-semibold mb-3">Services Offered</h2>
                <div className="flex flex-wrap gap-2">
                  {h.services.map((s) => <span key={s} className="badge badge-primary">{s}</span>)}
                </div>
              </div>
            )}

            {/* Specializations */}
            {h.specializations?.length > 0 && (
              <div className="card p-5">
                <h2 className="text-lg font-semibold mb-3">Specializations</h2>
                <div className="flex flex-wrap gap-2">
                  {h.specializations.map((s) => <span key={s} className="badge badge-gray">{s}</span>)}
                </div>
              </div>
            )}

            {/* Doctors */}
            {h.doctors?.length > 0 && (
              <div className="card p-5">
                <h2 className="text-lg font-semibold mb-4">Doctors at this Hospital</h2>
                <div className="grid md:grid-cols-2 gap-4">
                  {h.doctors.map((d) => (
                    <Link key={d._id} to={`/doctors/${d._id}`} className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors border border-slate-100">
                      <img
                        src={d.photo?.url || `https://ui-avatars.com/api/?name=${encodeURIComponent(d.name)}&background=0ea5e9&color=fff`}
                        alt={d.name}
                        className="w-11 h-11 rounded-full object-cover"
                      />
                      <div>
                        <p className="font-medium text-slate-800 text-sm">{d.name}</p>
                        <p className="text-xs text-primary-600">{d.specialization}</p>
                        <StarRating rating={d.rating} size="sm" />
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Contact */}
            <div className="card p-5">
              <h3 className="font-semibold mb-4">Contact Information</h3>
              <div className="space-y-3">
                {h.contact?.phone?.map((p) => (
                  <a key={p} href={`tel:${p}`} className="flex items-center gap-2 text-sm text-slate-700 hover:text-primary-600">
                    📞 {p}
                  </a>
                ))}
                {h.contact?.emergency && (
                  <a href={`tel:${h.contact.emergency}`} className="flex items-center gap-2 text-sm text-red-600 font-medium">
                    🚨 Emergency: {h.contact.emergency}
                  </a>
                )}
                {h.contact?.email && <p className="text-sm text-slate-600">✉️ {h.contact.email}</p>}
                {h.contact?.website && (
                  <a href={h.contact.website} target="_blank" rel="noreferrer" className="text-sm text-primary-600 hover:underline">
                    🌐 Visit Website
                  </a>
                )}
              </div>
            </div>

            {/* Timing */}
            {h.timings && (
              <div className="card p-5">
                <h3 className="font-semibold mb-3">Timings</h3>
                {Object.entries(h.timings).map(([key, val]) => val && (
                  <div key={key} className="flex justify-between text-sm py-1.5 border-b border-slate-50">
                    <span className="text-slate-500 capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                    <span className="font-medium text-slate-700">{val}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Facilities */}
            {h.facilities?.length > 0 && (
              <div className="card p-5">
                <h3 className="font-semibold mb-3">Facilities</h3>
                <div className="space-y-2">
                  {h.facilities.map((f) => (
                    <div key={f} className="flex items-center gap-2 text-sm text-slate-600">
                      <span className="text-green-500">✓</span> {f}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Map Button */}
            {h.location?.coordinates && (
              <a href={buildDirectionsUrl(h.location.coordinates[1], h.location.coordinates[0])}
                target="_blank" rel="noreferrer"
                className="btn btn-primary w-full">
                🗺️ Get Directions
              </a>
            )}

            <Link to={`/appointments/book`} className="btn btn-success w-full">📅 Book Appointment</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HospitalDetailPage;