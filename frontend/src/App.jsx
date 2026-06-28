import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Employees from './pages/Employees';
import Search from './pages/Search';
import GroupCheck from './pages/GroupCheck';
import Events from './pages/Events';
import Training from './pages/Training';
import Performance from './pages/Performance';
import Documents from './pages/Documents';
import Groups from './pages/Groups';
import Users from './pages/Users';

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route index element={<Dashboard />} />
        <Route path="employees" element={<Employees />} />
        <Route path="search" element={<Search />} />
        <Route path="group-check" element={<GroupCheck />} />
        <Route path="events" element={<Events />} />
        <Route path="training" element={<Training />} />
        <Route path="performance" element={<Performance />} />
        <Route path="documents" element={<Documents />} />
        <Route path="groups" element={<Groups />} />
        <Route path="users" element={<Users />} />
      </Route>
    </Routes>
  );
}
