import { useState } from 'react';
import { Search as SearchIcon } from 'lucide-react';
import api from '../api/client';

export default function Search() {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);
    try {
      const res = await api.get('/employees/search', { params: { q: query.trim() } });
      setResult(res.data);
    } finally {
      setLoading(false);
    }
  };

  const isPresent = result?.status === 'Data Present';

  return (
    <div>
      <div className="page-header">
        <h2>Search & Retrieval</h2>
        <p>Search employees by Name or Employee ID</p>
      </div>

      <div className="card">
        <form className="search-bar" onSubmit={handleSearch}>
          <input
            className="form-control"
            placeholder="Enter employee name or ID (e.g. EMP001 or Rajesh)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button className="btn btn-primary" type="submit" disabled={loading}>
            <SearchIcon size={16} />
            {loading ? 'Searching...' : 'Search'}
          </button>
        </form>

        {result && (
          <>
            <div className={`status-banner ${isPresent ? 'present' : 'not-found'}`}>
              <strong>Status: {result.status}</strong>
              <span>— {result.message}</span>
            </div>

            {isPresent && result.data && (
              <div>
                <h3 style={{ marginBottom: '1rem' }}>Employee Details</h3>
                <div className="detail-grid">
                  <div className="detail-item"><label>Employee ID</label><span>{result.data.employee_id}</span></div>
                  <div className="detail-item"><label>Full Name</label><span>{result.data.name}</span></div>
                  <div className="detail-item"><label>Department</label><span>{result.data.department || '—'}</span></div>
                  <div className="detail-item"><label>Role / Position</label><span>{result.data.role_position || '—'}</span></div>
                  <div className="detail-item"><label>Email</label><span>{result.data.email || '—'}</span></div>
                  <div className="detail-item"><label>Phone</label><span>{result.data.phone || '—'}</span></div>
                  <div className="detail-item"><label>Date of Joining</label><span>{result.data.date_of_joining || '—'}</span></div>
                  <div className="detail-item"><label>Status</label>
                    <span className={`badge ${result.data.is_active ? 'badge-success' : 'badge-danger'}`}>
                      {result.data.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>
                {result.data.address && (
                  <div className="detail-item" style={{ marginTop: '1rem' }}>
                    <label>Address</label><span>{result.data.address}</span>
                  </div>
                )}
                {result.data.groups?.length > 0 && (
                  <div style={{ marginTop: '1rem' }}>
                    <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Groups</label>
                    <div style={{ marginTop: '0.5rem' }}>
                      {result.data.groups.map((g) => (
                        <span key={g.id} className="badge badge-purple" style={{ marginRight: 6 }}>{g.name}</span>
                      ))}
                    </div>
                  </div>
                )}
                {result.data.custom_attributes && (
                  <div style={{ marginTop: '1rem' }}>
                    <label style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Custom Attributes</label>
                    <pre style={{ marginTop: '0.5rem', background: 'var(--bg)', padding: '0.75rem', borderRadius: 8, fontSize: '0.85rem' }}>
                      {result.data.custom_attributes}
                    </pre>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
