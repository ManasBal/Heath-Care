import { FaMapMarkerAlt, FaPhone, FaClock, FaMotorcycle, FaBoxOpen } from 'react-icons/fa';
import StarRating from '../common/StarRating';
import Badge from '../common/Badge';

const PharmacyCard = ({ pharmacy }) => {
  const { name, address, contact, rating, numReviews, homeDelivery, isOpen24x7, timings, logo } = pharmacy;

  return (
    <div className="card-hover p-5">
      <div className="flex items-start gap-4 mb-4">
        <div className="w-14 h-14 rounded-xl bg-green-100 flex items-center justify-center flex-shrink-0 text-3xl">
          {logo?.url ? <img src={logo.url} alt={name} className="w-full h-full object-cover rounded-xl" /> : '💊'}
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold font-heading text-slate-900 line-clamp-1">{name}</h3>
          <div className="flex items-center gap-1 text-xs text-slate-500 mb-1">
            <FaMapMarkerAlt className="text-green-500" /> {address?.city}
          </div>
          <StarRating rating={rating || 0} count={numReviews} />
        </div>
      </div>

      <div className="flex gap-2 mb-4">
        {homeDelivery && <Badge variant="green"><FaMotorcycle /> Home Delivery</Badge>}
        {isOpen24x7 && <Badge variant="blue"><FaClock /> 24x7</Badge>}
      </div>

      {timings?.weekdays && (
        <div className="text-xs text-slate-500 mb-4 flex items-center gap-1.5">
          <FaClock className="text-green-500" /> {timings.weekdays}
        </div>
      )}

      <div className="flex items-center justify-between">
        {contact?.phone?.[0] && (
          <a href={`tel:${contact.phone[0]}`} className="flex items-center gap-1.5 text-xs text-primary-600 hover:text-primary-700 font-medium">
            <FaPhone /> {contact.phone[0]}
          </a>
        )}
        <button className="btn-outline btn-sm">View</button>
      </div>
    </div>
  );
};

export default PharmacyCard;
