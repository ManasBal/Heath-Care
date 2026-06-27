import { useSearchParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { searchService } from '../../services/searchService';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import SearchBar from '../../components/common/SearchBar';
import StarRating from '../../components/common/StarRating';

const iconMap = { hospital: '🏥', doctor: '👨‍⚕️', pharmacy: '💊', ambulance: '🚑' };
const linkMap = { hospital: '/hospitals', doctor: '/doctors', pharmacy: '/pharmacies', ambulance: '/ambulances' };

const SearchPage = () => {
  const [params] = useSearchParams();
  const q = params.get('q') || '';

  const { data, isLoading } = useQuery({
    queryKey: ['search', q],
    queryFn: () => searchService.search(q),
    select: (d) => d.data.data,
    enabled: q.length >= 2,
  });

  const results = data?.results || [];

  return (
    <div>
      <div className="page-header">
        <div className="container-custom">
          <h1 className="text-2xl font-display font-bold mb-4">Search Results</h1>
          <SearchBar className="max-w-2xl" />
        </div>
      </div>
      <div className="container-custom py-8">
        {q.length < 2 ? (
          <EmptyState icon="🔍" title="Enter a search term" message="Search for hospitals, doctors, pharmacies or ambulance services" />
        ) : isLoading ? <LoadingSpinner /> : results.length === 0 ? (
          <EmptyState icon="🔍" title={`No results for "${q}"`} message="Try different keywords" />
        ) : (
          <div>
            <p className="text-sm text-slate-500 mb-5">{results.length} results for "{q}"</p>
            <div className="space-y-3">
              {results.map((r) => (
                <Link key={r._id} to={`${linkMap[r._type]}/${r._id}`}
                  className="card-hover p-4 flex items-center gap-4">
                  <div className="w-12 h-12 gradient-primary rounded-xl flex items-center justify-center text-white text-xl flex-shrink-0">
                    {iconMap[r._type]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-slate-800 truncate">{r.name || r.serviceName}</h3>
                      <span className="badge badge-gray text-xs capitalize">{r._type}</span>
                    </div>
                    {r.specialization && <p className="text-sm text-primary-600">{r.specialization}</p>}
                    {r.address?.city && <p className="text-sm text-slate-500">{r.address.city}</p>}
                    {r.rating > 0 && <StarRating rating={r.rating} />}
                  </div>
                  <span className="text-slate-400">→</span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SearchPage;
