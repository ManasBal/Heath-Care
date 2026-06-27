import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminService } from '../../services/adminService';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Pagination from '../../components/common/Pagination';
import Modal from '../../components/common/Modal';
import { formatDate, getRoleLabel, getStatusColor } from '../../utils/helpers';
import toast from 'react-hot-toast';

const AdminUsersPage = () => {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [editUser, setEditUser] = useState(null);
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['admin-users', page, search, roleFilter],
    queryFn: () => adminService.getUsers({ page, limit: 15, search, role: roleFilter }),
    select: (d) => d.data,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, ...data }) => adminService.updateUser(id, data),
    onSuccess: () => { toast.success('User updated'); qc.invalidateQueries(['admin-users']); setEditUser(null); },
    onError: () => toast.error('Update failed'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => adminService.deleteUser(id),
    onSuccess: () => { toast.success('User deleted'); qc.invalidateQueries(['admin-users']); },
    onError: () => toast.error('Delete failed'),
  });

  const users = data?.data || [];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-display font-bold text-slate-800">Users Management</h1>
        <span className="badge badge-primary">{data?.pagination?.total || 0} total</span>
      </div>

      <div className="card p-4 flex gap-3">
        <input className="input flex-1" placeholder="Search by name or email..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className="input w-48" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
          <option value="">All Roles</option>
          {['user','doctor','hospital_manager','pharmacy_owner','admin'].map((r) => (
            <option key={r} value={r}>{getRoleLabel(r)}</option>
          ))}
        </select>
      </div>

      {isLoading ? <LoadingSpinner /> : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  {['User', 'Role', 'Status', 'Joined', 'Last Login', 'Actions'].map((h) => (
                    <th key={h} className="text-left px-4 py-3 font-medium text-slate-600">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 gradient-primary rounded-full flex items-center justify-center text-white text-xs font-bold">
                          {u.name?.charAt(0)}
                        </div>
                        <div>
                          <p className="font-medium text-slate-800">{u.name}</p>
                          <p className="text-xs text-slate-500">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3"><span className="badge badge-primary text-xs">{getRoleLabel(u.role)}</span></td>
                    <td className="px-4 py-3">
                      {u.isBanned ? <span className="badge badge-danger text-xs">Banned</span>
                        : u.isActive ? <span className="badge badge-success text-xs">Active</span>
                        : <span className="badge badge-gray text-xs">Inactive</span>}
                    </td>
                    <td className="px-4 py-3 text-slate-500">{formatDate(u.createdAt)}</td>
                    <td className="px-4 py-3 text-slate-500">{u.lastLogin ? formatDate(u.lastLogin) : 'Never'}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button onClick={() => setEditUser(u)} className="btn btn-secondary btn-sm">Edit</button>
                        <button onClick={() => { if (confirm('Delete this user?')) deleteMutation.mutate(u._id); }}
                          className="btn btn-danger btn-sm">Del</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
      <Pagination page={page} totalPages={data?.pagination?.pages || 1} onPageChange={setPage} />

      {editUser && (
        <Modal isOpen={!!editUser} onClose={() => setEditUser(null)} title="Edit User">
          <div className="space-y-4">
            <div>
              <label className="label">Role</label>
              <select className="input" defaultValue={editUser.role}
                onChange={(e) => setEditUser((u) => ({ ...u, role: e.target.value }))}>
                {['user','doctor','hospital_manager','pharmacy_owner','admin'].map((r) => (
                  <option key={r} value={r}>{getRoleLabel(r)}</option>
                ))}
              </select>
            </div>
            <div className="flex gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={editUser.isActive} onChange={(e) => setEditUser((u) => ({ ...u, isActive: e.target.checked }))} />
                <span className="text-sm">Active</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={editUser.isBanned} onChange={(e) => setEditUser((u) => ({ ...u, isBanned: e.target.checked }))} />
                <span className="text-sm text-red-600">Banned</span>
              </label>
            </div>
            <div className="flex gap-3">
              <button onClick={() => updateMutation.mutate({ id: editUser._id, role: editUser.role, isActive: editUser.isActive, isBanned: editUser.isBanned })}
                disabled={updateMutation.isPending} className="btn btn-primary flex-1">
                {updateMutation.isPending ? <span className="spinner w-4 h-4" /> : 'Save Changes'}
              </button>
              <button onClick={() => setEditUser(null)} className="btn btn-secondary">Cancel</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default AdminUsersPage;
