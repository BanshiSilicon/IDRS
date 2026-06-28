import { useEffect, useState, useRef } from 'react';
import { Upload, Download, Trash2 } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function Documents() {
  const [documents, setDocuments] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ employee_id: '', title: '', description: '' });
  const [file, setFile] = useState(null);
  const fileRef = useRef();
  const { canWrite, canDelete } = useAuth();

  const load = () => {
    api.get('/documents/').then((res) => setDocuments(res.data));
    api.get('/employees/').then((res) => setEmployees(res.data));
  };

  useEffect(() => { load(); }, []);

  const getEmployeeName = (id) => employees.find((e) => e.id === id)?.name || `ID: ${id}`;

  const formatSize = (bytes) => {
    if (!bytes) return '—';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1048576).toFixed(1)} MB`;
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append('employee_id', form.employee_id);
    fd.append('title', form.title);
    if (form.description) fd.append('description', form.description);
    fd.append('file', file);
    await api.post('/documents/upload', fd);
    setShowModal(false);
    setForm({ employee_id: '', title: '', description: '' });
    setFile(null);
    load();
  };

  const handleDownload = async (doc) => {
    const res = await api.get(`/documents/${doc.id}/download`, { responseType: 'blob' });
    const url = window.URL.createObjectURL(res.data);
    const a = document.createElement('a');
    a.href = url;
    a.download = doc.file_name;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this document?')) return;
    await api.delete(`/documents/${id}`);
    load();
  };

  return (
    <div>
      <div className="page-header">
        <h2>Documents & Files</h2>
        <p>Digitally manage employee files and documents</p>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">All Documents ({documents.length})</h3>
          {canWrite() && (
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>
              <Upload size={16} /> Upload Document
            </button>
          )}
        </div>

        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Title</th><th>Employee</th><th>File</th><th>Size</th>
                <th>Uploaded By</th><th>Date</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {documents.map((doc) => (
                <tr key={doc.id}>
                  <td><strong>{doc.title}</strong></td>
                  <td>{getEmployeeName(doc.employee_id)}</td>
                  <td>{doc.file_name}</td>
                  <td>{formatSize(doc.file_size)}</td>
                  <td>{doc.uploaded_by || '—'}</td>
                  <td>{doc.uploaded_at ? new Date(doc.uploaded_at).toLocaleDateString() : '—'}</td>
                  <td>
                    <div className="btn-group">
                      <button className="btn btn-secondary btn-sm" onClick={() => handleDownload(doc)}>
                        <Download size={14} />
                      </button>
                      {canDelete() && (
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(doc.id)}>
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {documents.length === 0 && <div className="empty-state">No documents uploaded yet</div>}
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Upload Document</h3>
              <button className="modal-close" onClick={() => setShowModal(false)}>&times;</button>
            </div>
            <form onSubmit={handleUpload}>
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
                  <label>Document Title *</label>
                  <input className="form-control" value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>Description</label>
                  <textarea className="form-control" value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>File *</label>
                  <input className="form-control" type="file" ref={fileRef}
                    onChange={(e) => setFile(e.target.files[0])} required />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={!file}>Upload</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
