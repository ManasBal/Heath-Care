import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminService } from '../../services/adminService';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Modal from '../../components/common/Modal';
import toast from 'react-hot-toast';

const AdminEmergencyPage = () => {
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: '', number: '', type: 'ambulance', city: '', isNational: false });
  const qc = useQueryClient();

  const { data: contacts, isLoading } = useQuery({
    queryKey: ['admin-emergency'],
    queryFn: adminService.getEmergencyContacts,
    select: (d) => d.data.data.contacts,
  });

  const createMutation = useMutation({
    mutationFn: (data) => adminService.createEmergencyContact(data),
    onSuccess: () => { toast.success('Contact added'); qc.invalidateQueries(['admin-emergency']); setShowAdd(false); },
    onError: () => toast.error('Failed to add contact'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => adminService.deleteEmergencyContact(id),
    onSuccess: () => { toast.success('Contact deleted'); qc.invalidateQueries(['admin-emergency']); },
  });

  const contactTypes = ['ambulance','police','fire','hospital','disaster','women_helpline','child_helpline','other'];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-display font-bold text-slate-800">🆘 Emergency Contacts</h1>
        <button onClick={() => setShowAdd(true)} className="btn btn-primary">+ Add Contact</button>
      </div>

      {isLoading ? <LoadingSpinner /> : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                {['Name','Number','Type','City','National','Actions'].map((h) => (
                  <th key={h} className="text-left px-4 py-3 font-medium text-slate-600">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {contacts?.map((c) => (
                <tr key={c._id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium">{c.name}</td>
                  <td className="px-4 py-3"><a href={`tel:${c.number}`} className="text-primary-600 font-semibold">{c.number}</a></td>
                  <td className="px-4 py-3 capitalize text-slate-600">{c.type?.replace('_',' ')}</td>
                  <td className="px-4 py-3 text-slate-500">{c.city || '—'}</td>
                  <td className="px-4 py-3">{c.isNational ? '✅' : '—'}</td>
                  <td className="px-4 py-3">
                    <button onClick={() => { if (confirm('Delete?')) deleteMutation.mutate(c._id); }}
                      className="btn btn-danger btn-sm">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal isOpen={showAdd} onClose={() => setShowAdd(false)} title="Add Emergency Contact">
        <div className="space-y-4">
          <div><label className="label">Contact Name *</label>
            <input className="input" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="e.g., City Hospital Emergency" /></div>
          <div><label className="label">Number *</label>
            <input className="input" value={form.number} onChange={(e) => setForm((f) => ({ ...f, number: e.target.value }))} placeholder="108" /></div>
          <div><label className="label">Type *</label>
            <select className="input" value={form.type} onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}>
              {contactTypes.map((t) => <option key={t} value={t}>{t.replace('_',' ')}</option>)}
            </select>
          </div>
          <div><label className="label">City (optional)</label>
            <input className="input" value={form.city} onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))} /></div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={form.isNational} onChange={(e) => setForm((f) => ({ ...f, isNational: e.target.checked }))} />
            <span className="text-sm">National Number</span>
          </label>
          <div className="flex gap-3">
            <button onClick={() => createMutation.mutate(form)} disabled={createMutation.isPending || !form.name || !form.number}
              className="btn btn-primary flex-1">
              {createMutation.isPending ? <span className="spinner w-4 h-4" /> : 'Add Contact'}
            </button>
            <button onClick={() => setShowAdd(false)} className="btn btn-secondary">Cancel</button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default AdminEmergencyPage;
