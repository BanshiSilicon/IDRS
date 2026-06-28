import { useEffect, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import api from '../api/client';

export default function GroupCheck() {
  const [employeeId, setEmployeeId] = useState('');
  const [groupName, setGroupName] = useState('');
  const [groups, setGroups] = useState([]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/groups/').then((res) => setGroups(res.data));
  }, []);

  const handleCheck = async (e) => {
    e.preventDefault();
    if (!employeeId.trim() || !groupName.trim()) return;
    setLoading(true);
    try {
      const res = await api.get('/employees/check-group', {
        params: { employee_id: employeeId.trim(), group_name: groupName.trim() },
      });
      setResult(res.data);
    } finally {
      setLoading(false);
    }
  };

  const getBannerClass = () => {
    if (!result) return '';
    if (result.status === 'Data Not Found') return 'not-found';
    if (result.belongs_to_group) return 'present';
    return 'neutral';
  };

  return (
    <div>
      <div className="page-header">
        <h2>Specialized Group Check</h2>
        <p>Verify if a person belongs to a specific organizational group or cell</p>
      </div>

      <div className="card">
        <form onSubmit={handleCheck}>
          <div className="form-row">
            <div className="form-group">
              <label>Employee ID</label>
              <input className="form-control" placeholder="e.g. EMP001"
                value={employeeId} onChange={(e) => setEmployeeId(e.target.value)} required />
            </div>
            <div className="form-group">
              <label>Group / Cell Name</label>
              <input className="form-control" list="groups-list" placeholder="e.g. Hindi Cell"
                value={groupName} onChange={(e) => setGroupName(e.target.value)} required />
              <datalist id="groups-list">
                {groups.map((g) => <option key={g.id} value={g.name} />)}
              </datalist>
            </div>
          </div>
          <button className="btn btn-primary" type="submit" disabled={loading}>
            <ShieldCheck size={16} />
            {loading ? 'Checking...' : 'Check Membership'}
          </button>
        </form>

        {result && (
          <div style={{ marginTop: '1.5rem' }}>
            <div className={`status-banner ${getBannerClass()}`}>
              <strong>Status: {result.status}</strong>
              {result.belongs_to_group
                ? <span>— {result.employee_name} belongs to {result.group_name}</span>
                : result.status === 'Data Not Found'
                  ? <span>— No employee found with ID {result.employee_id}</span>
                  : <span>— {result.employee_name} is NOT a member of {result.group_name}</span>
              }
            </div>

            {result.status !== 'Data Not Found' && (
              <div className="detail-grid">
                <div className="detail-item"><label>Employee ID</label><span>{result.employee_id}</span></div>
                <div className="detail-item"><label>Employee Name</label><span>{result.employee_name}</span></div>
                <div className="detail-item"><label>Group Checked</label><span>{result.group_name}</span></div>
                <div className="detail-item">
                  <label>Membership</label>
                  <span className={`badge ${result.belongs_to_group ? 'badge-success' : 'badge-warning'}`}>
                    {result.belongs_to_group ? 'Member' : 'Not a Member'}
                  </span>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="card" style={{ marginTop: '1.5rem' }}>
        <h3 className="card-title" style={{ marginBottom: '1rem' }}>Available Organizational Groups</h3>
        <div className="table-container">
          <table>
            <thead><tr><th>Group Name</th><th>Category</th><th>Description</th></tr></thead>
            <tbody>
              {groups.map((g) => (
                <tr key={g.id}>
                  <td><strong>{g.name}</strong></td>
                  <td><span className="badge badge-info">{g.category || '—'}</span></td>
                  <td>{g.description || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
