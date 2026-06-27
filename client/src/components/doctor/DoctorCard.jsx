import { Link } from 'react-router-dom';
import { FaUserMd, FaClock, FaMoneyBillWave, FaVideo, FaHospital } from 'react-icons/fa';
import StarRating from '../common/StarRating';
import Badge from '../common/Badge';
import { formatCurrency } from '../../utils/helpers';

const DoctorCard = ({ doctor }) => {
  const { _id, name, specialization, photo, experience, consultationFee, rating, numReviews, hospital, isAvailable, acceptsOnlineConsultation, qualifications } = doctor;

  return (
    <div className="card-hover group">
      <div className="p-5">
        <div className="flex items-start gap-4 mb-4">
          <div className="w-16 h-16 rounded-2xl overflow-hidden bg-primary-100 flex-shrink-0">
            {photo?.url ? (
              <img src={photo.url} alt={name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <FaUserMd className="text-3xl text-primary-400" />
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div>
                <Link to={`/doctors/${_id}`}>
                  <h3 className="font-semibold font-heading text-slate-900 hover:text-primary-600 transition-colors line-clamp-1">Dr. {name}</h3>
                </Link>
                <p className="text-primary-600 text-sm font-medium">{specialization}</p>
              </div>
              <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 mt-1.5 ${isAvailable ? 'bg-green-500' : 'bg-slate-400'}`} title={isAvailable ? 'Available' : 'Unavailable'} />
            </div>
            <StarRating rating={rating || 0} count={numReviews} />
          </div>
        </div>

        {/* Qualifications */}
        {qualifications?.[0] && (
          <p className="text-xs text-slate-500 mb-3 line-clamp-1">{qualifications[0].degree} • {qualifications[0].institution}</p>
        )}

        <div className="grid grid-cols-2 gap-2 mb-4">
          <div className="flex items-center gap-1.5 text-xs text-slate-600 bg-slate-50 rounded-lg px-2.5 py-2">
            <FaClock className="text-primary-400" /> {experience} yrs exp.
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-600 bg-slate-50 rounded-lg px-2.5 py-2">
            <FaMoneyBillWave className="text-green-500" /> {formatCurrency(consultationFee)}
          </div>
        </div>

        {hospital?.name && (
          <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-4">
            <FaHospital className="text-primary-400" /> <span className="line-clamp-1">{hospital.name}</span>
          </div>
        )}

        <div className="flex items-center gap-2">
          {acceptsOnlineConsultation && (
            <Badge variant="blue"><FaVideo /> Online</Badge>
          )}
          <Link to={`/book-appointment/${_id}`} className="ml-auto btn-primary btn-sm">Book Now</Link>
        </div>
      </div>
    </div>
  );
};

export default DoctorCard;
