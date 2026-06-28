import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

const emptyForm = {
  employee_id: '', program_name: '', provider: '', start_date: '',
  end_date: '', status: 'completed', certificate_number: '', notes: '',
};

export default function Training() {
  const [records, setRecords] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const { canWrite, canDelete } = useAuth();

  const load = () => {
    api.get('/training/').then((res) => setRecords(res.data));
    api.get('/employees/').then((res) => setEmployees(res.data));
  };

  useEffect(() => { load(); }, []);

  const getEmployeeName = (id) => employees.find((e) => e.id === id)?.name || `ID: ${id}`;

  const handleSubmit = async (e) => {
    e.preventDefault();
    await api.post('/training/', { ...form, employee_id: Number(form.employee_id) });
    setShowModal(false);
    setForm(emptyForm);
    load();
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this training record?')) return;
    await api.delete(`/training/${id}`);
    load();
  };

  return (
    <div>
      <div className="page-header">
        <h2>Training & Development</h2>
        <p>Manage training programs and development records for employees</p>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Training Records ({records.length})</h3>
          {canWrite() && (
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>
              <Plus size={16} /> Add Training
            </button>
          )}
        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Employee</th><th>Program</th><th>Provider</th>
                <th>Duration</th><th>Status</th><th>Certificate</th>
                {canDelete() && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {records.map((r) => (
                <tr key={r.id}>
                  <td>{getEmployeeName(r.employee_id)}</td>
                  <td><strong>{r.program_name}</strong></td>
                  <td>{r.provider || '—'}</td>
                  <td>{r.start_date || '—'} to {r.end_date || '—'}</td>
                  <td><span className="badge badge-success">{r.status}</span></td>
                  <td>{r.certificate_number || '—'}</td>
                  {canDelete() && (
                    <td>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(r.id)}>
                        <Trash2 size={14} />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
          {records.length === 0 && <div className="empty-state">No training records found</div>}
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Add Training Record</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>&times;</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Employee *</label>
                  <select className="form-control" value={form.employee_id}
                    onChange={(e) => setForm({ ...form, employee_id: e.target.value })} required>
                    <option value="">Select employee</option>
                    {employees.map((e) => (
                      <option key={e.id} value={e.id}>{e.employee_id} — {e.name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Program Name *</label>
                  <input className="form-control" value={form.program_name}
                    onChange={(e) => setForm({ ...form, program_name: e.target.value })} required />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Provider</label>
                    <input className="form-control" value={form.provider}
                      onChange={(e) => setForm({ ...form, provider: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label>Status</label>
                    <select className="form-control" value={form.status}
                      onChange={(e) => setForm({ ...form, status: e.target.value })}>
                      <option value="completed">Completed</option>
                      <option value="in_progress">In Progress</option>
                      <option value="planned">Planned</option>
                    </select>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Start Date</label>
                    <input className="form-control" type="date" value={form.start_date}
                      onChange={(e) => setForm({ ...form, start_date: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label>End Date</label>
                    <input className="form-control" type="date" value={form.end_date}
                      onChange={(e) => setForm({ ...form, end_date: e.target.value })} />
                  </div>
                </div>
                <div className="form-group">
                  <label>Certificate Number</label>
                  <input className="form-control" value={form.certificate_number}
                    onChange={(e) => setForm({ ...form, certificate_number: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Notes</label>
                  <textarea className="form-control" value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
