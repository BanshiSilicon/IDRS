import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(username, password);
      navigate('/');
    } catch {
      setError('Invalid username or password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <h1>Institutional Digital Records System</h1>
        <p className="login-subtitle">Secure access to organizational records</p>

        {error && <div className="login-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Username</label>
            <input
              className="form-control"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter username"
              required
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              className="form-control"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              required
            />
          </div>
          <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: '0.5rem' }} disabled={loading}>
            <LogIn size={18} />
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="login-demo">
          <strong>Demo Accounts:</strong>
          <table style={{ width: '100%', marginTop: '0.5rem' }}>
            <thead>
              <tr><th>Role</th><th>Username</th><th>Password</th></tr>
            </thead>
            <tbody>
              <tr><td>Admin</td><td>admin</td><td>admin123</td></tr>
              <tr><td>HR</td><td>hr_manager</td><td>hr123</td></tr>
              <tr><td>Dept Head</td><td>dept_head</td><td>dept123</td></tr>
              <tr><td>User</td><td>user</td><td>user123</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
