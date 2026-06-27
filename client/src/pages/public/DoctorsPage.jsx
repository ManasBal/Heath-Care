import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { doctorService } from '../../services/doctorService';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Pagination from '../../components/common/Pagination';
import StarRating from '../../components/common/StarRating';
import EmptyState from '../../components/common/EmptyState';
import { SPECIALIZATIONS } from '../../utils/constants';
import { formatCurrency } from '../../utils/helpers';

const DoctorsPage = () => {
  const [filters, setFilters] = useState({ specialization: '', available: '', online: '', sort: 'rating', minFee: '', maxFee: '' });
  const [page, setPage] = useState(1);
  const setFilter = (key, val) => { setFilters((f) => ({ ...f, [key]: val })); setPage(1); };

  const { data, isLoading } = useQuery({
    queryKey: ['doctors', filters, page],
    queryFn: () => doctorService.getAll({ ...filters, page, limit: 12 }),
    select: (d) => d.data,
  });

  const doctors = data?.data || [];
  const pagination = data?.pagination;

  return (
    <div>
      <div className="page-header">
        <div className="container-custom">
          <h1 className="text-3xl font-display font-bold mb-2">Find Doctors</h1>
          <p className="text-primary-100">Book appointments with top specialists</p>
        </div>
      </div>
      <div className="container-custom py-8">
        <div className="card p-4 mb-6">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            <select className="input" value={filters.specialization} onChange={(e) => setFilter('specialization', e.target.value)}>
              <option value="">All Specializations</option>
              {SPECIALIZATIONS.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <select className="input" value={filters.available} onChange={(e) => setFilter('available', e.target.value)}>
              <option value="">Availability</option>
              <option value="true">Available</option>
              <option value="false">Not Available</option>
            </select>
            <select className="input" value={filters.online} onChange={(e) => setFilter('online', e.target.value)}>
              <option value="">Consultation</option>
              <option value="true">Online Available</option>
            </select>
            <input className="input" type="number" placeholder="Min Fee (₹)" value={filters.minFee} onChange={(e) => setFilter('minFee', e.target.value)} />
            <input className="input" type="number" placeholder="Max Fee (₹)" value={filters.maxFee} onChange={(e) => setFilter('maxFee', e.target.value)} />
            <select className="input" value={filters.sort} onChange={(e) => setFilter('sort', e.target.value)}>
              <option value="rating">Top Rated</option>
              <option value="experience">Most Experienced</option>
              <option value="fee_asc">Fee: Low to High</option>
              <option value="fee_desc">Fee: High to Low</option>
            </select>
          </div>
        </div>

        {isLoading ? <LoadingSpinner /> : doctors.length === 0 ? (
          <EmptyState icon="👨‍⚕️" title="No doctors found" message="Try adjusting your filters" />
        ) : (
          <>
            <p className="text-sm text-slate-500 mb-4">{pagination?.total || 0} doctors found</p>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
              {doctors.map((d) => (
                <div key={d._id} className="card-hover p-5">
                  <div className="flex items-start gap-4 mb-4">
                    <img src={d.photo?.url || `https://ui-avatars.com/api/?name=${encodeURIComponent(d.name)}&background=0ea5e9&color=fff`}
                      alt={d.name} className="w-16 h-16 rounded-full object-cover" />
                    <div className="flex-1">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-semibold text-slate-800">{d.name}</h3>
                          <p className="text-sm text-primary-600 font-medium">{d.specialization}</p>
                        </div>
                        {d.isAvailable ? <span className="badge badge-success text-xs">Available</span>
                          : <span className="badge badge-gray text-xs">Busy</span>}
                      </div>
                      <p className="text-xs text-slate-500 mt-1">{d.experience} yrs experience</p>
                    </div>
                  </div>
                  <StarRating rating={d.rating} showCount count={d.numReviews} />
                  {d.hospital && <p className="text-xs text-slate-500 mt-1">🏥 {d.hospital.name}</p>}
                  <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-100">
                    <div>
                      <p className="text-xs text-slate-400">Consultation</p>
                      <p className="font-semibold text-slate-800">{formatCurrency(d.consultationFee)}</p>
                    </div>
                    <div className="flex gap-2">
                      <Link to={`/doctors/${d._id}`} className="btn btn-secondary btn-sm">Profile</Link>
                      <Link to={`/appointments/book/${d._id}`} className="btn btn-primary btn-sm">Book</Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <Pagination page={page} totalPages={pagination?.pages || 1} onPageChange={setPage} />
          </>
        )}
      </div>
    </div>
  );
};

export default DoctorsPage;
