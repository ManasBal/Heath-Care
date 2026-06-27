import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { pharmacyService } from '../../services/pharmacyService';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Pagination from '../../components/common/Pagination';
import StarRating from '../../components/common/StarRating';
import EmptyState from '../../components/common/EmptyState';
import { buildDirectionsUrl } from '../../utils/helpers';

const PharmaciesPage = () => {
  const [filters, setFilters] = useState({ city: '', delivery: '', open24x7: '' });
  const [page, setPage] = useState(1);
  const setFilter = (k, v) => { setFilters((f) => ({ ...f, [k]: v })); setPage(1); };

  const { data, isLoading } = useQuery({
    queryKey: ['pharmacies', filters, page],
    queryFn: () => pharmacyService.getAll({ ...filters, page, limit: 12 }),
    select: (d) => d.data,
  });

  const pharmacies = data?.data || [];

  return (
    <div>
      <div className="page-header">
        <div className="container-custom">
          <h1 className="text-3xl font-display font-bold mb-2">Find Pharmacies</h1>
          <p className="text-primary-100">Locate medicine shops and pharmacies near you</p>
        </div>
      </div>
      <div className="container-custom py-8">
        <div className="card p-4 mb-6">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            <input className="input" placeholder="Search by city..." value={filters.city} onChange={(e) => setFilter('city', e.target.value)} />
            <select className="input" value={filters.delivery} onChange={(e) => setFilter('delivery', e.target.value)}>
              <option value="">Home Delivery</option>
              <option value="true">Available</option>
              <option value="false">Not Available</option>
            </select>
            <select className="input" value={filters.open24x7} onChange={(e) => setFilter('open24x7', e.target.value)}>
              <option value="">All Hours</option>
              <option value="true">Open 24/7</option>
            </select>
          </div>
        </div>

        {isLoading ? <LoadingSpinner /> : pharmacies.length === 0 ? (
          <EmptyState icon="💊" title="No pharmacies found" message="Try a different city" />
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {pharmacies.map((p) => (
              <div key={p._id} className="card p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-start gap-3">
                    <div className="w-11 h-11 bg-green-50 rounded-xl flex items-center justify-center text-xl">💊</div>
                    <div>
                      <h3 className="font-semibold text-slate-800">{p.name}</h3>
                      <p className="text-sm text-slate-500">{p.address?.city}</p>
                    </div>
                  </div>
                  {p.isOpen24x7 && <span className="badge badge-success text-xs">24/7</span>}
                </div>
                <StarRating rating={p.rating} showCount count={p.numReviews} />
                <div className="flex gap-2 mt-3 flex-wrap">
                  {p.homeDelivery && <span className="badge badge-primary text-xs">🚴 Home Delivery</span>}
                  {p.onlineOrderAccepted && <span className="badge badge-gray text-xs">📱 Online Order</span>}
                </div>
                {p.contact?.phone?.[0] && (
                  <a href={`tel:${p.contact.phone[0]}`} className="block text-sm text-slate-600 mt-3 hover:text-primary-600">📞 {p.contact.phone[0]}</a>
                )}
                {p.location?.coordinates && (
                  <a href={buildDirectionsUrl(p.location.coordinates[1], p.location.coordinates[0])}
                    target="_blank" rel="noreferrer"
                    className="btn btn-secondary btn-sm w-full mt-3">🗺️ Get Directions</a>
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

export default PharmaciesPage;
