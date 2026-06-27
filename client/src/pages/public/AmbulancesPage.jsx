import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ambulanceService } from '../../services/ambulanceService';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';

const AmbulancesPage = () => {
  const [filters, setFilters] = useState({ city: '', free: '', available24x7: '' });
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['ambulances', filters, page],
    queryFn: () => ambulanceService.getAll({ ...filters, page, limit: 12 }),
    select: (d) => d.data,
  });

  const ambulances = data?.data || [];

  return (
    <div>
      <div className="page-header">
        <div className="container-custom">
          <div className="flex items-start gap-4">
            <div className="text-5xl">🚑</div>
            <div>
              <h1 className="text-3xl font-display font-bold mb-2">Ambulance Services</h1>
              <p className="text-primary-100">Find emergency ambulance services near you</p>
              <a href="tel:108" className="inline-flex items-center gap-2 bg-red-500 text-white px-4 py-2 rounded-full mt-3 font-bold text-lg hover:bg-red-600 transition-colors">
                🚨 Call 108 — National Emergency
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="container-custom py-8">
        <div className="card p-4 mb-6">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            <input className="input" placeholder="City..." value={filters.city} onChange={(e) => setFilters((f) => ({ ...f, city: e.target.value }))} />
            <select className="input" value={filters.free} onChange={(e) => setFilters((f) => ({ ...f, free: e.target.value }))}>
              <option value="">All Services</option>
              <option value="true">Free Services Only</option>
            </select>
            <select className="input" value={filters.available24x7} onChange={(e) => setFilters((f) => ({ ...f, available24x7: e.target.value }))}>
              <option value="">Availability</option>
              <option value="true">24/7 Available</option>
            </select>
          </div>
        </div>

        {isLoading ? <LoadingSpinner /> : ambulances.length === 0 ? (
          <EmptyState icon="🚑" title="No ambulance services found" message="Try a different city" />
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {ambulances.map((a) => (
              <div key={a._id} className="card p-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-slate-800">{a.serviceName}</h3>
                    <p className="text-sm text-slate-500 capitalize">{a.providerType} • {a.address?.city}</p>
                  </div>
                  {a.isAvailable24x7 && <span className="badge badge-success text-xs">24/7</span>}
                </div>
                {a.freeService && <span className="badge badge-warning mb-3">🆓 Free Service</span>}
                <div className="space-y-2">
                  {a.contact?.phone?.map((p) => (
                    <a key={p} href={`tel:${p}`} className="flex items-center gap-2 text-red-600 font-semibold text-sm hover:underline">
                      📞 {p}
                    </a>
                  ))}
                </div>
                {a.ambulanceTypes?.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-slate-100">
                    <p className="text-xs text-slate-500 mb-1">Available Types:</p>
                    <div className="flex flex-wrap gap-1">
                      {a.ambulanceTypes.map((t) => (
                        <span key={t.type} className="badge badge-gray text-xs capitalize">{t.type} ({t.available})</span>
                      ))}
                    </div>
                  </div>
                )}
                {a.averageResponseTime && (
                  <p className="text-xs text-slate-500 mt-2">⏱ Avg response: {a.averageResponseTime}</p>
                )}
              </div>
            ))}
          </div>
        )}
        <Pagination page={page} totalPages={data?.pagination?.pages || 1} onPageChange={setPage} />
      </div>
    </div>
  );
};

export default AmbulancesPage;
