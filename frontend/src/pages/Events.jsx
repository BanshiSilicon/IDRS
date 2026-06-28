import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

const emptyForm = {
  title: '', description: '', event_type: '', location: '',
  start_date: '', end_date: '', organizer: '', status: 'scheduled', participant_ids: [],
};

export default function Events() {
  const [events, setEvents] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const { canWrite, canDelete } = useAuth();

  const load = () => {
    api.get('/events/').then((res) => setEvents(res.data));
    api.get('/employees/').then((res) => setEmployees(res.data));
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); setForm(emptyForm); setShowModal(true); };

  const openEdit = (ev) => {
    setEditing(ev);
    setForm({
      title: ev.title, description: ev.description || '', event_type: ev.event_type || '',
      location: ev.location || '', start_date: ev.start_date?.slice(0, 16) || '',
      end_date: ev.end_date?.slice(0, 16) || '', organizer: ev.organizer || '',
      status: ev.status, participant_ids: ev.participants?.map((p) => p.id) || [],
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { ...form, participant_ids: form.participant_ids.map(Number) };
    if (editing) {
      await api.put(`/events/${editing.id}`, payload);
    } else {
      await api.post('/events/', payload);
    }
    setShowModal(false);
    load();
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this event?')) return;
    await api.delete(`/events/${id}`);
    load();
  };

  const toggleParticipant = (id) => {
    setForm((f) => ({
      ...f,
      participant_ids: f.participant_ids.includes(id)
        ? f.participant_ids.filter((p) => p !== id)
        : [...f.participant_ids, id],
    }));
  };

  return (
    <div>
      <div className="page-header">
        <h2>Events & Activities</h2>
        <p>Record and manage organizational events linked to individuals</p>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">All Events ({events.length})</h3>
          {canWrite() && (
            <button className="btn btn-primary" onClick={openCreate}><Plus size={16} /> Add Event</button>
          )}
        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr><th>Title</th><th>Type</th><th>Location</th><th>Start</th><th>Status</th><th>Participants</th>
                {canWrite() && <th>Actions</th>}</tr>
            </thead>
            <tbody>
              {events.map((ev) => (
                <tr key={ev.id}>
                  <td><strong>{ev.title}</strong></td>
                  <td>{ev.event_type || '—'}</td>
                  <td>{ev.location || '—'}</td>
                  <td>{ev.start_date ? new Date(ev.start_date).toLocaleDateString() : '—'}</td>
                  <td><span className="badge badge-info">{ev.status}</span></td>
                  <td>{ev.participants?.map((p) => p.name).join(', ') || '—'}</td>
                  {canWrite() && (
                    <td>
                      <div className="btn-group">
                        <button className="btn btn-secondary btn-sm" onClick={() => openEdit(ev)}><Pencil size={14} /></button>
                        {canDelete() && (
                          <button className="btn btn-danger btn-sm" onClick={() => handleDelete(ev.id)}><Trash2 size={14} /></button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
          {events.length === 0 && <div className="empty-state">No events recorded</div>}
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editing ? 'Edit Event' : 'Add Event'}</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>&times;</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Title *</label>
                  <input className="form-control" value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Description</label>
                  <textarea className="form-control" value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })} />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Event Type</label>
                    <input className="form-control" value={form.event_type}
                      onChange={(e) => setForm({ ...form, event_type: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label>Location</label>
                    <input className="form-control" value={form.location}
                      onChange={(e) => setForm({ ...form, location: e.target.value })} />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Start Date</label>
                    <input className="form-control" type="datetime-local" value={form.start_date}
                      onChange={(e) => setForm({ ...form, start_date: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label>End Date</label>
                    <input className="form-control" type="datetime-local" value={form.end_date}
                      onChange={(e) => setForm({ ...form, end_date: e.target.value })} />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Organizer</label>
                    <input className="form-control" value={form.organizer}
                      onChange={(e) => setForm({ ...form, organizer: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label>Status</label>
                    <select className="form-control" value={form.status}
                      onChange={(e) => setForm({ ...form, status: e.target.value })}>
                      <option value="scheduled">Scheduled</option>
                      <option value="ongoing">Ongoing</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label>Link Participants</label>
                  <div style={{ maxHeight: 150, overflowY: 'auto', border: '1px solid var(--border)', borderRadius: 8, padding: '0.5rem' }}>
                    {employees.map((emp) => (
                      <label key={emp.id} style={{ display: 'block', padding: '0.25rem 0', cursor: 'pointer' }}>
                        <input type="checkbox" checked={form.participant_ids.includes(emp.id)}
                          onChange={() => toggleParticipant(emp.id)} />
                        {' '}{emp.employee_id} — {emp.name}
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
