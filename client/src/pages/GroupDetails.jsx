import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Receipt, UserCheck, History, IndianRupee } from 'lucide-react';

function GroupDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [newExpense, setNewExpense] = useState({ description: '', amount: '', payer_id: '', split_member_ids: [] });

  const fetchData = async () => {
    try {
      const res = await fetch(`/api/groups/${id}`);
      const json = await res.json();
      setData(json);
      if (json.members.length > 0) {
        setNewExpense(prev => ({ 
          ...prev, 
          payer_id: json.members[0].id,
          split_member_ids: json.members.map(m => m.id)
        }));
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  const handleAddExpense = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/expenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...newExpense, group_id: id, amount: parseFloat(newExpense.amount) })
      });
      if (res.ok) {
        setShowAddExpense(false);
        setNewExpense({ description: '', amount: '', payer_id: data.members[0].id, split_member_ids: data.members.map(m => m.id) });
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const toggleSplitMember = (memberId) => {
    setNewExpense(prev => ({
      ...prev,
      split_member_ids: prev.split_member_ids.includes(memberId)
        ? prev.split_member_ids.filter(mid => mid !== memberId)
        : [...prev.split_member_ids, memberId]
    }));
  };

  if (!data) return <div className="animate-fade-in">Loading group...</div>;

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <button onClick={() => navigate('/')} className="btn btn-outline">
          <ArrowLeft size={18} /> Dashboard
        </button>
        <button onClick={() => setShowAddExpense(true)} className="btn btn-primary">
          <Plus size={18} /> Add Expense
        </button>
      </div>

      <header style={{ marginBottom: '3rem' }}>
        <h1 style={{ fontSize: '2.5rem' }}>{data.group.name}</h1>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
          {data.members.map(m => (
            <span key={m.id} className="badge badge-info">{m.name}</span>
          ))}
        </div>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', marginBottom: '3rem' }}>
        <div className="glass-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <UserCheck className="text-muted" />
            <h2 style={{ margin: 0 }}>Balances</h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {data.balances.map(b => (
              <div key={b.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', background: 'rgba(255,255,255,0.03)', borderRadius: '0.75rem' }}>
                <span>{b.name}</span>
                <span style={{ fontWeight: '700', color: b.net >= 0 ? 'var(--success)' : 'var(--danger)' }}>
                  {b.net >= 0 ? '+' : ''}{b.net.toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <IndianRupee className="text-muted" />
            <h2 style={{ margin: 0 }}>Settlements</h2>
          </div>
          {data.settlements.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>All settled up! 🎉</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {data.settlements.map((s, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem', borderLeft: '3px solid var(--primary)', background: 'rgba(99, 102, 241, 0.05)', borderRadius: '0 0.75rem 0.75rem 0' }}>
                  <span style={{ fontWeight: '600' }}>{s.from}</span>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>owes</span>
                  <span style={{ fontWeight: '600' }}>{s.to}</span>
                  <span style={{ marginLeft: 'auto', fontWeight: '700', color: 'var(--primary)' }}>Rs. {s.amount}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="glass-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
          <History className="text-muted" />
          <h2 style={{ margin: 0 }}>Expense History</h2>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ textAlign: 'left', borderBottom: '1px solid var(--glass-border)' }}>
                <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Description</th>
                <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Payer</th>
                <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Amount</th>
                <th style={{ padding: '1rem', color: 'var(--text-muted)' }}>Date</th>
              </tr>
            </thead>
            <tbody>
              {data.expenses.map(e => (
                <tr key={e.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                  <td style={{ padding: '1rem', fontWeight: '500' }}>{e.description}</td>
                  <td style={{ padding: '1rem' }}>{e.payer_name}</td>
                  <td style={{ padding: '1rem', fontWeight: '700', color: 'var(--secondary)' }}>Rs. {e.amount.toFixed(2)}</td>
                  <td style={{ padding: '1rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>{new Date(e.date).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {data.expenses.length === 0 && (
            <p style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>No expenses yet.</p>
          )}
        </div>
      </div>

      {showAddExpense && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, backdropFilter: 'blur(4px)' }}>
          <div className="glass-card" style={{ width: '100%', maxWidth: '500px', margin: '1rem' }}>
            <h2>Add New Expense</h2>
            <form onSubmit={handleAddExpense}>
              <div className="input-group">
                <label>Description</label>
                <input type="text" value={newExpense.description} onChange={e => setNewExpense({...newExpense, description: e.target.value})} required placeholder="What was it for?" />
              </div>
              <div className="input-group">
                <label>Amount (Rs)</label>
                <input type="number" step="0.01" value={newExpense.amount} onChange={e => setNewExpense({...newExpense, amount: e.target.value})} required placeholder="0.00" />
              </div>
              <div className="input-group">
                <label>Who Paid?</label>
                <select value={newExpense.payer_id} onChange={e => setNewExpense({...newExpense, payer_id: e.target.value})} required>
                  {data.members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                </select>
              </div>
              <div className="input-group">
                <label>Split Between</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                  {data.members.map(m => (
                    <label key={m.id} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', padding: '0.5rem', background: 'rgba(255,255,255,0.03)', borderRadius: '0.5rem' }}>
                      <input 
                        type="checkbox" 
                        checked={newExpense.split_member_ids.includes(m.id)} 
                        onChange={() => toggleSplitMember(m.id)}
                        style={{ width: 'auto' }}
                      />
                      {m.name}
                    </label>
                  ))}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                <button type="button" onClick={() => setShowAddExpense(false)} className="btn btn-outline" style={{ flex: 1 }}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Save Expense</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default GroupDetails;
