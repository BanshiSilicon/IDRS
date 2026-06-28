import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

const emptyForm = {
  employee_id: '', review_period: '', rating: '', score: '',
  comments: '', reviewed_by: '', review_date: '',
};

export default function Performance() {
  const [records, setRecords] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const { canWrite, canDelete } = useAuth();

  const load = () => {
    api.get('/performance/').then((res) => setRecords(res.data));
    api.get('/employees/').then((res) => setEmployees(res.data));
  };

  useEffect(() => { load(); }, []);

  const getEmployeeName = (id) => employees.find((e) => e.id === id)?.name || `ID: ${id}`;

  const handleSubmit = async (e) => {
    e.preventDefault();
    await api.post('/performance/', {
      ...form,
      employee_id: Number(form.employee_id),
      rating: form.rating ? Number(form.rating) : null,
      score: form.score ? Number(form.score) : null,
    });
    setShowModal(false);
    setForm(emptyForm);
    load();
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this performance record?')) return;
    await api.delete(`/performance/${id}`);
    load();
  };

  return (
    <div>
      <div className="page-header">
        <h2>Performance Tracking</h2>
        <p>Track and manage employee performance reviews and ratings</p>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Performance Records ({records.length})</h3>
          {canWrite() && (
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>
              <Plus size={16} /> Add Review
            </button>
          )}
        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Employee</th><th>Review Period</th><th>Rating</th>
                <th>Score</th><th>Reviewed By</th><th>Date</th><th>Comments</th>
                {canDelete() && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {records.map((r) => (
                <tr key={r.id}>
                  <td>{getEmployeeName(r.employee_id)}</td>
                  <td><strong>{r.review_period}</strong></td>
                  <td>{r.rating ?? '—'}</td>
                  <td>{r.score != null ? `${r.score}%` : '—'}</td>
                  <td>{r.reviewed_by || '—'}</td>
                  <td>{r.review_date || '—'}</td>
                  <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {r.comments || '—'}
                  </td>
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
          {records.length === 0 && <div className="empty-state">No performance records found</div>}
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Add Performance Review</h3>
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
                  <label>Review Period *</label>
                  <input className="form-control" placeholder="e.g. FY 2024-25" value={form.review_period}
                    onChange={(e) => setForm({ ...form, review_period: e.target.value })} required />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Rating (out of 5)</label>
                    <input className="form-control" type="number" step="0.1" min="0" max="5"
                      value={form.rating} onChange={(e) => setForm({ ...form, rating: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label>Score (%)</label>
                    <input className="form-control" type="number" step="0.1" min="0" max="100"
                      value={form.score} onChange={(e) => setForm({ ...form, score: e.target.value })} />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Reviewed By</label>
                    <input className="form-control" value={form.reviewed_by}
                      onChange={(e) => setForm({ ...form, reviewed_by: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label>Review Date</label>
                    <input className="form-control" type="date" value={form.review_date}
                      onChange={(e) => setForm({ ...form, review_date: e.target.value })} />
                  </div>
                </div>
                <div className="form-group">
                  <label>Comments</label>
                  <textarea className="form-control" value={form.comments}
                    onChange={(e) => setForm({ ...form, comments: e.target.value })} />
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
