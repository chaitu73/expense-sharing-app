import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Users, ChevronRight, TrendingUp } from 'lucide-react';

function Home() {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/groups')
      .then(res => res.json())
      .then(data => {
        setGroups(data);
        setLoading(false);
      })
      .catch(err => console.error(err));
  }, []);

  if (loading) return <div className="animate-fade-in">Loading groups...</div>;

  return (
    <div className="animate-fade-in">
      <header style={{ marginBottom: '3rem' }}>
        <h1 style={{ fontSize: '3rem' }}>Welcome back!</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.2rem' }}>
          Track your shared expenses and manage group balances effortlessly.
        </p>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '2rem' }}>
        {groups.map(group => (
          <Link to={`/group/${group.id}`} key={group.id} style={{ textDecoration: 'none', color: 'inherit' }}>
            <div className="glass-card" style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
                <div style={{ padding: '1rem', background: 'rgba(99, 102, 241, 0.1)', borderRadius: '1rem', color: 'var(--primary)' }}>
                  <Users size={32} />
                </div>
                <ChevronRight className="text-muted" />
              </div>
              <h3>{group.name}</h3>
              <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', flex: 1 }}>
                Created {new Date(group.created_at).toLocaleDateString()}
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--success)', fontWeight: '600' }}>
                <TrendingUp size={16} />
                <span>Active</span>
              </div>
            </div>
          </Link>
        ))}

        <Link to="/create" style={{ textDecoration: 'none' }}>
          <div className="glass-card" style={{ height: '100%', borderStyle: 'dashed', background: 'transparent', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center', gap: '1rem' }}>
            <div style={{ fontSize: '2rem', color: 'var(--text-muted)' }}>+</div>
            <h3 style={{ color: 'var(--text-muted)', margin: 0 }}>Create New Group</h3>
          </div>
        </Link>
      </div>
    </div>
  );
}

export default Home;
