import { FiPhone, FiMapPin, FiClock } from 'react-icons/fi';
import { MdAirlineSeatFlat } from 'react-icons/md';
import Badge from '../common/Badge';

export default function AmbulanceCard({ ambulance }) {
  const { serviceName, providerType, contact, address, isAvailable24x7, freeService, ambulanceTypes } = ambulance;
  return (
    <div className="card-hover p-5">
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="font-semibold text-slate-800 mb-1">{serviceName}</h3>
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <FiMapPin className="w-3.5 h-3.5" />{address?.city}
          </div>
        </div>
        <div className="flex flex-col items-end gap-1">
          <Badge variant={providerType === 'government' ? 'primary' : 'gray'}>{providerType}</Badge>
          {freeService && <Badge variant="success">Free</Badge>}
        </div>
      </div>
      {ambulanceTypes?.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-3">
          {ambulanceTypes.map((t) => (
            <span key={t.type} className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded">{t.type} ({t.available ?? '?'} avail.)</span>
          ))}
        </div>
      )}
      <div className="flex items-center justify-between pt-3 border-t border-slate-100">
        <div className="flex flex-col gap-1">
          {contact?.phone?.map((p, i) => (
            <a key={i} href={`tel:${p}`} className="flex items-center gap-1.5 text-sm font-semibold text-red-600 hover:text-red-700">
              <FiPhone className="w-4 h-4" />{p}
            </a>
          ))}
        </div>
        {isAvailable24x7 && (
          <Badge variant="success" className="flex items-center gap-1"><FiClock className="w-3 h-3" />24/7</Badge>
        )}
      </div>
    </div>
  );
}
