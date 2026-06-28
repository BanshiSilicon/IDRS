import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import api from '../api/client';

export default function Users() {
  const [users, setUsers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    username: '', email: '', password: '', full_name: '', role: 'regular_user', department: '',
  });

  const load = () => api.get('/auth/users').then((res) => setUsers(res.data));
  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await api.post('/auth/register', form);
    setShowModal(false);
    setForm({ username: '', email: '', password: '', full_name: '', role: 'regular_user', department: '' });
    load();
  };

  const roleBadge = (role) => {
    const map = {
      admin: 'badge-danger', hr: 'badge-purple',
      department_head: 'badge-warning', regular_user: 'badge-info',
    };
    return map[role] || 'badge-info';
  };

  return (
    <div>
      <div className="page-header">
        <h2>User Management</h2>
        <p>Manage system users and role-based access control</p>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">System Users ({users.length})</h3>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            <Plus size={16} /> Add User
          </button>
        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr><th>Username</th><th>Full Name</th><th>Email</th><th>Role</th><th>Department</th><th>Status</th></tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td><strong>{u.username}</strong></td>
                  <td>{u.full_name}</td>
                  <td>{u.email}</td>
                  <td><span className={`badge ${roleBadge(u.role)}`}>{u.role.replace('_', ' ')}</span></td>
                  <td>{u.department || '—'}</td>
                  <td><span className={`badge ${u.is_active ? 'badge-success' : 'badge-danger'}`}>
                    {u.is_active ? 'Active' : 'Inactive'}
                  </span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Add System User</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>&times;</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-row">
                  <div className="form-group">
                    <label>Username *</label>
                    <input className="form-control" value={form.username}
                      onChange={(e) => setForm({ ...form, username: e.target.value })} required />
                  </div>
                  <div className="form-group">
                    <label>Full Name *</label>
                    <input className="form-control" value={form.full_name}
                      onChange={(e) => setForm({ ...form, full_name: e.target.value })} required />
                  </div>
                </div>
                <div className="form-group">
                  <label>Email *</label>
                  <input className="form-control" type="email" value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Password *</label>
                  <input className="form-control" type="password" value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })} required />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Role *</label>
                    <select className="form-control" value={form.role}
                      onChange={(e) => setForm({ ...form, role: e.target.value })}>
                      <option value="admin">Admin</option>
                      <option value="hr">HR</option>
                      <option value="department_head">Department Head</option>
                      <option value="regular_user">Regular User</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Department</label>
                    <input className="form-control" value={form.department}
                      onChange={(e) => setForm({ ...form, department: e.target.value })} />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Create User</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
