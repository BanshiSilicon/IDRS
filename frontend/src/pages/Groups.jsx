import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function Groups() {
  const [groups, setGroups] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', category: '' });
  const { canWrite, canDelete } = useAuth();

  const load = () => api.get('/groups/').then((res) => setGroups(res.data));
  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await api.post('/groups/', form);
    setShowModal(false);
    setForm({ name: '', description: '', category: '' });
    load();
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this group?')) return;
    await api.delete(`/groups/${id}`);
    load();
  };

  return (
    <div>
      <div className="page-header">
        <h2>Organizational Groups</h2>
        <p>Manage organizational units, cells, and categories</p>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">All Groups ({groups.length})</h3>
          {canWrite() && (
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>
              <Plus size={16} /> Add Group
            </button>
          )}
        </div>

        <div className="table-container">
          <table>
            <thead><tr><th>Name</th><th>Category</th><th>Description</th>{canDelete() && <th>Actions</th>}</tr></thead>
            <tbody>
              {groups.map((g) => (
                <tr key={g.id}>
                  <td><strong>{g.name}</strong></td>
                  <td><span className="badge badge-info">{g.category || '—'}</span></td>
                  <td>{g.description || '—'}</td>
                  {canDelete() && (
                    <td>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDelete(g.id)}>
                        <Trash2 size={14} />
                      </button>
                    </td>
                  )}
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
              <h3>Add Organizational Group</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>&times;</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label>Group Name *</label>
                  <input className="form-control" placeholder="e.g. Hindi Cell" value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Category</label>
                  <input className="form-control" placeholder="e.g. Language Cell" value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Description</label>
                  <textarea className="form-control" value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
