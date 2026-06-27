import AdminEntityPage from './AdminEntityPage';
import { ambulanceService } from '../../services/ambulanceService';
const AdminAmbulancesPage = () => (
  <AdminEntityPage type="ambulance" title="Ambulances" icon="🚑"
    fetchFn={ambulanceService.getAll}
    columns={[
      { key: 'serviceName', label: 'Service Name' },
      { key: 'providerType', label: 'Type', render: (a) => <span className="capitalize">{a.providerType}</span> },
      { key: 'city', label: 'City', render: (a) => a.address?.city },
      { key: 'phone', label: 'Phone', render: (a) => a.contact?.phone?.[0] || '—' },
      { key: 'freeService', label: 'Free', render: (a) => a.freeService ? '✅' : '—' },
    ]}
  />
);
export default AdminAmbulancesPage;
