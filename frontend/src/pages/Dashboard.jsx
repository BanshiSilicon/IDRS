import { useEffect, useState } from 'react';
import { Users, UserCheck, Calendar, Layers, GraduationCap } from 'lucide-react';
import api from '../api/client';

export default function Dashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get('/dashboard/stats').then((res) => setStats(res.data));
  }, []);

  if (!stats) return <div className="loading">Loading dashboard...</div>;

  const cards = [
    { label: 'Total Employees', value: stats.total_employees, icon: Users, color: 'blue' },
    { label: 'Active Employees', value: stats.active_employees, icon: UserCheck, color: 'green' },
    { label: 'Events', value: stats.total_events, icon: Calendar, color: 'purple' },
    { label: 'Org Groups', value: stats.total_groups, icon: Layers, color: 'orange' },
    { label: 'Training Records', value: stats.recent_trainings, icon: GraduationCap, color: 'blue' },
  ];

  return (
    <div>
      <div className="page-header">
        <h2>Dashboard</h2>
        <p>Overview of institutional digital records</p>
      </div>

      <div className="stats-grid">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="stat-card">
              <div className={`stat-icon ${card.color}`}>
                <Icon size={22} />
              </div>
              <div>
                <div className="stat-value">{card.value}</div>
                <div className="stat-label">{card.label}</div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">System Overview</h3>
        </div>
        <p style={{ color: 'var(--text-muted)', lineHeight: 1.8 }}>
          Welcome to the <strong>Institutional Digital Records System (IDRS)</strong>.
          This platform enables your organization to securely store, manage, and update
          important information about employees, key persons, and related events.
          Use the sidebar navigation to access employee records, search functionality,
          group membership checks, event tracking, training programs, performance data,
          and document management.
        </p>
      </div>
    </div>
  );
}
