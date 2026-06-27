 import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { hospitalService } from '../../services/hospitalService';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Pagination from '../../components/common/Pagination';
import StarRating from '../../components/common/StarRating';
import EmptyState from '../../components/common/EmptyState';
import { HOSPITAL_TYPES } from '../../utils/constants';

const HospitalsPage = () => {
  const [filters, setFilters] = useState({ city: '', type: '', emergency: '', sort: '' });
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['hospitals', filters, page],
    queryFn: () => hospitalService.getAll({ ...filters, page, limit: 12 }),
    select: (d) => d.data,
  });

  const hospitals = data?.data || [];
  const pagination = data?.pagination;

  const setFilter = (key, val) => { setFilters((f) => ({ ...f, [key]: val })); setPage(1); };

  return (
    <div>
      <div className="page-header">
        <div className="container-custom">
          <h1 className="text-3xl font-display font-bold mb-2">Find Hospitals</h1>
          <p className="text-primary-100">Discover the best healthcare facilities near you</p>
        </div>
      </div>

      <div className="container-custom py-8">
        {/* Filters */}
        <div className="card p-4 mb-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <input className="input" placeholder="Search by city..." value={filters.city}
              onChange={(e) => setFilter('city', e.target.value)} />
            <select className="input" value={filters.type} onChange={(e) => setFilter('type', e.target.value)}>
              <option value="">All Types</option>
              {HOSPITAL_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
            <select className="input" value={filters.emergency} onChange={(e) => setFilter('emergency', e.target.value)}>
              <option value="">Emergency Services</option>
              <option value="true">Available</option>
              <option value="false">Not Available</option>
            </select>
            <select className="input" value={filters.sort} onChange={(e) => setFilter('sort', e.target.value)}>
              <option value="">Sort By</option>
              <option value="rating">Top Rated</option>
              <option value="beds">Most Beds Available</option>
              <option value="name">Name A-Z</option>
            </select>
          </div>
        </div>

        {isLoading ? <LoadingSpinner /> : hospitals.length === 0 ? (
          <EmptyState icon="🏥" title="No hospitals found" message="Try adjusting your filters" />
        ) : (
          <>
            <p className="text-sm text-slate-500 mb-4">{pagination?.total || 0} hospitals found</p>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
              {hospitals.map((h) => (
                <Link key={h._id} to={`/hospitals/${h._id}`} className="card-hover overflow-hidden">

                  {/* ── HOSPITAL IMAGE ── */}
                  <div className="h-44 w-full bg-gradient-to-br from-primary-100 to-primary-200 relative overflow-hidden">
                    {h.images?.[0]?.url ? (
                      <img
                        src={h.images[0].url}
                        alt={h.name}
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <span className="text-6xl opacity-40">🏥</span>
                      </div>
                    )}
                    {h.emergencyServices && (
                      <span className="absolute top-3 right-3 badge badge-danger text-xs">24/7</span>
                    )}
                    <span className="absolute top-3 left-3 badge badge-primary text-xs capitalize">
                      {h.type?.replace('_', ' ')}
                    </span>
                  </div>

                  {/* Card Body */}
                  <div className="p-5">
                    <h3 className="font-semibold text-slate-800 truncate mb-1">{h.name}</h3>
                    <p className="text-sm text-slate-500 mb-2">{h.address?.city}, {h.address?.state}</p>
                    <StarRating rating={h.rating} showCount count={h.numReviews} />
                    <div className="grid grid-cols-3 gap-2 mt-3">
                      {[
                        { label: 'Total Beds', value: h.beds?.total || 0 },
                        { label: 'Available', value: h.beds?.available || 0, green: true },
                        { label: 'ICU', value: h.beds?.icu || 0 },
                      ].map(({ label, value, green }) => (
                        <div key={label} className="bg-slate-50 rounded-lg p-2 text-center">
                          <p className={`text-lg font-bold ${green ? 'text-green-600' : 'text-slate-800'}`}>{value}</p>
                          <p className="text-xs text-slate-500">{label}</p>
                        </div>
                      ))}
                    </div>
                    {h.contact?.phone?.[0] && (
                      <p className="text-xs text-slate-500 mt-3">📞 {h.contact.phone[0]}</p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
            <Pagination page={page} totalPages={pagination?.pages || 1} onPageChange={setPage} />
          </>
        )}
      </div>
    </div>
  );
};

export default HospitalsPage;