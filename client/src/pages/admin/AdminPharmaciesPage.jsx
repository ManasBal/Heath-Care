import AdminEntityPage from './AdminEntityPage';
import { pharmacyService } from '../../services/pharmacyService';
const AdminPharmaciesPage = () => (
  <AdminEntityPage type="pharmacy" title="Pharmacies" icon="💊"
    fetchFn={pharmacyService.getAll}
    columns={[
      { key: 'name', label: 'Name' },
      { key: 'city', label: 'City', render: (p) => p.address?.city },
      { key: 'homeDelivery', label: 'Delivery', render: (p) => p.homeDelivery ? '✅' : '❌' },
      { key: 'isOpen24x7', label: '24/7', render: (p) => p.isOpen24x7 ? '✅' : '❌' },
      { key: 'rating', label: 'Rating', render: (p) => p.rating?.toFixed(1) || '0.0' },
    ]}
  />
);
export default AdminPharmaciesPage;
