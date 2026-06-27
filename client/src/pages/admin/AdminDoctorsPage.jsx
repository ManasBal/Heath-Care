import AdminEntityPage from './AdminEntityPage';
import { doctorService } from '../../services/doctorService';
const AdminDoctorsPage = () => (
  <AdminEntityPage type="doctor" title="Doctors" icon="👨‍⚕️"
    fetchFn={doctorService.getAll}
    columns={[
      { key: 'name', label: 'Name' },
      { key: 'specialization', label: 'Specialization' },
      { key: 'experience', label: 'Exp', render: (d) => `${d.experience} yrs` },
      { key: 'consultationFee', label: 'Fee', render: (d) => `₹${d.consultationFee}` },
      { key: 'rating', label: 'Rating', render: (d) => d.rating?.toFixed(1) || '0.0' },
    ]}
  />
);
export default AdminDoctorsPage;
