import { Link } from 'react-router-dom';
import { FaBed, FaPhone, FaMapMarkerAlt, FaAmbulance, FaTint } from 'react-icons/fa';
import { MdEmergency } from 'react-icons/md';
import StarRating from '../common/StarRating';
import Badge from '../common/Badge';

const HospitalCard = ({ hospital }) => {
  const { _id, name, type, address, beds, rating, numReviews, images, emergencyServices, ambulanceService, bloodBank, contact } = hospital;

  const typeColors = {
    government: 'green', private: 'blue', trust: 'purple',
    clinic: 'yellow', multispecialty: 'blue', super_specialty: 'purple'
  };

  return (
    <div className="card-hover group cursor-pointer">
      {/* Image */}
      <div className="h-44 bg-gradient-to-br from-primary-100 to-primary-200 relative overflow-hidden">
        {images?.[0]?.url ? (
          <img src={images[0].url} alt={name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-6xl opacity-40">🏥</span>
          </div>
        )}
        <div className="absolute top-3 left-3">
          <Badge variant={typeColors[type] || 'gray'}>{type?.replace('_', ' ')}</Badge>
        </div>
        {emergencyServices && (
          <div className="absolute top-3 right-3">
            <Badge variant="red"><MdEmergency /> 24/7</Badge>
          </div>
        )}
      </div>

      <div className="p-5">
        <Link to={`/hospitals/${_id}`}>
          <h3 className="font-semibold font-heading text-slate-900 text-base mb-1 hover:text-primary-600 transition-colors line-clamp-1">{name}</h3>
        </Link>
        <div className="flex items-center gap-1.5 text-slate-500 text-xs mb-3">
          <FaMapMarkerAlt className="text-primary-400 flex-shrink-0" />
          <span className="line-clamp-1">{address?.street}, {address?.city}</span>
        </div>

        <div className="flex items-center justify-between mb-4">
          <StarRating rating={rating || 0} count={numReviews} />
          <div className="flex gap-1.5">
            {ambulanceService && <span title="Ambulance" className="text-blue-500 text-sm"><FaAmbulance /></span>}
            {bloodBank && <span title="Blood Bank" className="text-red-500 text-sm"><FaTint /></span>}
          </div>
        </div>

        {/* Bed Stats */}
        <div className="grid grid-cols-3 gap-2 p-3 bg-slate-50 rounded-xl mb-4">
          {[
            { label: 'Total Beds', value: beds?.total || 0, color: 'text-slate-700' },
            { label: 'Available', value: beds?.available || 0, color: 'text-green-600' },
            { label: 'ICU', value: beds?.icuAvailable || 0, color: 'text-blue-600' },
          ].map(({ label, value, color }) => (
            <div key={label} className="text-center">
              <div className={`text-lg font-bold ${color}`}>{value}</div>
              <div className="text-slate-400 text-xs">{label}</div>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between">
          {contact?.phone?.[0] && (
            <a href={`tel:${contact.phone[0]}`} className="flex items-center gap-1.5 text-xs text-primary-600 hover:text-primary-700 font-medium">
              <FaPhone /> {contact.phone[0]}
            </a>
          )}
          <Link to={`/hospitals/${_id}`} className="btn-primary btn-sm">View Details</Link>
        </div>
      </div>
    </div>
  );
};

export default HospitalCard;
