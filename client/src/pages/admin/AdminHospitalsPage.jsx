import AdminEntityPage from './AdminEntityPage';
import { hospitalService } from '../../services/hospitalService';
const AdminHospitalsPage = () => (
  <AdminEntityPage type="hospital" title="Hospitals" icon="🏥"
    fetchFn={hospitalService.getAll}
    columns={[
      { key: 'name', label: 'Name' },
      { key: 'type', label: 'Type', render: (h) => <span className="capitalize">{h.type?.replace('_',' ')}</span> },
      { key: 'city', label: 'City', render: (h) => h.address?.city },
      { key: 'beds', label: 'Beds', render: (h) => h.beds?.available + '/' + h.beds?.total },
      { key: 'rating', label: 'Rating', render: (h) => h.rating?.toFixed(1) || '0.0' },
    ]}
  />
);
export default AdminHospitalsPage;
