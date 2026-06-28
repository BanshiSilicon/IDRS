import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

const emptyForm = {
  employee_id: '', name: '', department: '', email: '', phone: '',
  address: '', role_position: '', date_of_joining: '', custom_attributes: '', group_ids: [],
};

export default function Employees() {
  const [employees, setEmployees] = useState([]);
  const [groups, setGroups] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const { canWrite, canDelete } = useAuth();

  const load = () => {
    api.get('/employees/').then((res) => setEmployees(res.data));
    api.get('/groups/').then((res) => setGroups(res.data));
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEdit = (emp) => {
    setEditing(emp);
    setForm({
      employee_id: emp.employee_id,
      name: emp.name,
      department: emp.department || '',
      email: emp.email || '',
      phone: emp.phone || '',
      address: emp.address || '',
      role_position: emp.role_position || '',
      date_of_joining: emp.date_of_joining || '',
      custom_attributes: emp.custom_attributes || '',
      group_ids: emp.groups?.map((g) => g.id) || [],
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { ...form, group_ids: form.group_ids.map(Number) };
    if (editing) {
      const { employee_id, ...updateData } = payload;
      await api.put(`/employees/${editing.id}`, updateData);
    } else {
      await api.post('/employees/', payload);
    }
    setShowModal(false);
    load();
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this employee record?')) return;
    await api.delete(`/employees/${id}`);
    load();
  };

  const toggleGroup = (gid) => {
    setForm((f) => ({
      ...f,
      group_ids: f.group_ids.includes(gid)
        ? f.group_ids.filter((id) => id !== gid)
        : [...f.group_ids, gid],
    }));
  };

  return (
    <div>
      <div className="page-header">
        <h2>Employee Records</h2>
        <p>Manage detailed records of employees and key persons</p>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">All Employees ({employees.length})</h3>
          {canWrite() && (
            <button className="btn btn-primary" onClick={openCreate}>
              <Plus size={16} /> Add Employee
            </button>
          )}
        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>ID</th><th>Name</th><th>Department</th><th>Role</th>
                <th>Contact</th><th>Groups</th><th>Status</th>
                {canWrite() && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {employees.map((emp) => (
                <tr key={emp.id}>
                  <td><strong>{emp.employee_id}</strong></td>
                  <td>{emp.name}</td>
                  <td>{emp.department || '—'}</td>
                  <td>{emp.role_position || '—'}</td>
                  <td>{emp.email || emp.phone || '—'}</td>
                  <td>
                    {emp.groups?.map((g) => (
                      <span key={g.id} className="badge badge-info" style={{ marginRight: 4 }}>{g.name}</span>
                    )) || '—'}
                  </td>
                  <td>
                    <span className={`badge ${emp.is_active ? 'badge-success' : 'badge-danger'}`}>
                      {emp.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  {canWrite() && (
                    <td>
                      <div className="btn-group">
                        <button className="btn btn-secondary btn-sm" onClick={() => openEdit(emp)}>
                          <Pencil size={14} />
                        </button>
                        {canDelete() && (
                          <button className="btn btn-danger btn-sm" onClick={() => handleDelete(emp.id)}>
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
          {employees.length === 0 && <div className="empty-state">No employee records found</div>}
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editing ? 'Edit Employee' : 'Add Employee'}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>&times;</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-row">
                  <div className="form-group">
                    <label>Employee ID *</label>
                    <input className="form-control" value={form.employee_id}
                      onChange={(e) => setForm({ ...form, employee_id: e.target.value })}
                      required disabled={!!editing} />
                  </div>
                  <div className="form-group">
                    <label>Full Name *</label>
                    <input className="form-control" value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Department</label>
                    <input className="form-control" value={form.department}
                      onChange={(e) => setForm({ ...form, department: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label>Role / Position</label>
                    <input className="form-control" value={form.role_position}
                      onChange={(e) => setForm({ ...form, role_position: e.target.value })} />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Email</label>
                    <input className="form-control" type="email" value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label>Phone</label>
                    <input className="form-control" value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                  </div>
                </div>
                <div className="form-group">
                  <label>Address</label>
                  <textarea className="form-control" value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })} />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Date of Joining</label>
                    <input className="form-control" type="date" value={form.date_of_joining}
                      onChange={(e) => setForm({ ...form, date_of_joining: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label>Custom Attributes (JSON)</label>
                    <input className="form-control" value={form.custom_attributes}
                      onChange={(e) => setForm({ ...form, custom_attributes: e.target.value })}
                      placeholder='{"key": "value"}' />
                  </div>
                </div>
                <div className="form-group">
                  <label>Organizational Groups</label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                    {groups.map((g) => (
                      <label key={g.id} style={{ display: 'flex', alignItems: 'center', gap: 4, cursor: 'pointer' }}>
                        <input type="checkbox" checked={form.group_ids.includes(g.id)}
                          onChange={() => toggleGroup(g.id)} />
                        {g.name}
                      </label>
                    ))}
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editing ? 'Update' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
