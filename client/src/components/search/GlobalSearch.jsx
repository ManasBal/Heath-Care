import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiSearch, FiX } from 'react-icons/fi';
import { searchService } from '../../services/api';
import { MdLocalHospital, MdLocalPharmacy } from 'react-icons/md';
import { FaUserMd, FaAmbulance } from 'react-icons/fa';

const typeIcons = { hospital: MdLocalHospital, doctor: FaUserMd, pharmacy: MdLocalPharmacy, ambulance: FaAmbulance };
const typeColors = { hospital: 'text-blue-600', doctor: 'text-green-600', pharmacy: 'text-purple-600', ambulance: 'text-red-600' };
const typePaths = { hospital: '/hospitals', doctor: '/doctors', pharmacy: '/pharmacies', ambulance: '/ambulances' };

export default function GlobalSearch() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const inputRef = useRef();
  const containerRef = useRef();
  const navigate = useNavigate();
  const timerRef = useRef();

  useEffect(() => {
    const handleClickOutside = (e) => { if (containerRef.current && !containerRef.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    clearTimeout(timerRef.current);
    if (query.length < 2) { setResults([]); return; }
    timerRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        const { data } = await searchService.search(query);
        setResults(data.data.results || []);
        setOpen(true);
      } catch (e) {} finally { setLoading(false); }
    }, 350);
  }, [query]);

  const handleSelect = (item) => {
    const path = `${typePaths[item._type]}/${item._id}`;
    navigate(path);
    setQuery(''); setResults([]); setOpen(false);
  };

  const handleSearchAll = () => {
    navigate(`/search?q=${encodeURIComponent(query)}`);
    setOpen(false);
  };

  return (
    <div ref={containerRef} className="relative">
      <div className="hidden sm:flex items-center gap-2 px-3 py-2 bg-slate-100 rounded-xl w-48 md:w-64 focus-within:bg-white focus-within:ring-2 focus-within:ring-primary-500 transition-all">
        <FiSearch className="text-slate-400 flex-shrink-0" size={14} />
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => query.length >= 2 && setOpen(true)}
          placeholder="Search hospitals, doctors..."
          className="flex-1 bg-transparent text-sm text-slate-700 placeholder-slate-400 outline-none"
        />
        {query && <button onClick={() => { setQuery(''); setResults([]); }} className="text-slate-400 hover:text-slate-600"><FiX size={12} /></button>}
      </div>

      {open && (
        <div className="absolute top-full right-0 mt-2 w-80 bg-white rounded-2xl shadow-lg border border-slate-100 py-2 z-50 animate-fade-in">
          {loading && <div className="px-4 py-3 text-sm text-slate-400">Searching...</div>}
          {!loading && results.length === 0 && query.length >= 2 && (
            <div className="px-4 py-3 text-sm text-slate-400">No results found for "{query}"</div>
          )}
          {results.map((item) => {
            const Icon = typeIcons[item._type] || FiSearch;
            return (
              <button key={item._id} onClick={() => handleSelect(item)} className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-slate-50 transition-colors text-left">
                <div className={`w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center ${typeColors[item._type]}`}><Icon size={14} /></div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-800 truncate">{item.name || item.serviceName}</p>
                  <p className="text-xs text-slate-400 capitalize">{item._type} {item.address?.city ? `• ${item.address.city}` : ''}</p>
                </div>
              </button>
            );
          })}
          {results.length > 0 && (
            <button onClick={handleSearchAll} className="w-full px-4 py-2.5 text-sm text-primary-600 hover:bg-primary-50 font-medium border-t border-slate-100 text-left mt-1">
              View all results for "{query}"
            </button>
          )}
        </div>
      )}
    </div>
  );
}
