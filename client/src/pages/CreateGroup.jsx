import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, User, Trash2, ArrowLeft } from 'lucide-react';

function CreateGroup() {
  const [name, setName] = useState('');
  const [members, setMembers] = useState(['', '']);
  const navigate = useNavigate();

  const handleMemberChange = (index, value) => {
    const newMembers = [...members];
    newMembers[index] = value;
    setMembers(newMembers);
  };

  const addMember = () => setMembers([...members, '']);
  const removeMember = (index) => setMembers(members.filter((_, i) => i !== index));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const filteredMembers = members.filter(m => m.trim() !== '');
    if (!name || filteredMembers.length < 2) {
      alert('Please provide a group name and at least 2 members.');
      return;
    }

    try {
      const res = await fetch('/api/groups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, members: filteredMembers })
      });
      if (res.ok) {
        const data = await res.json();
        navigate(`/group/${data.id}`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="animate-fade-in" style={{ maxWidth: '600px', margin: '0 auto' }}>
      <button onClick={() => navigate(-1)} className="btn btn-outline" style={{ marginBottom: '2rem' }}>
        <ArrowLeft size={18} /> Back
      </button>

      <div className="glass-card">
        <h1>Create New Group</h1>
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label>Group Name</label>
            <input 
              type="text" 
              placeholder="e.g. Dream Team Apartment" 
              value={name} 
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="input-group">
            <label>Members</label>
            {members.map((member, index) => (
              <div key={index} style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.05)', padding: '0 0.75rem', borderRadius: '0.75rem 0 0 0.75rem', border: '1px solid var(--glass-border)', borderRight: 'none' }}>
                  <User size={16} className="text-muted" />
                </div>
                <input 
                  type="text" 
                  placeholder={`Member ${index + 1} name`}
                  value={member}
                  onChange={(e) => handleMemberChange(index, e.target.value)}
                  style={{ borderRadius: '0 0.75rem 0.75rem 0' }}
                  required
                />
                {members.length > 2 && (
                  <button type="button" onClick={() => removeMember(index)} className="btn btn-outline" style={{ padding: '0.5rem' }}>
                    <Trash2 size={16} color="var(--danger)" />
                  </button>
                )}
              </div>
            ))}
            <button type="button" onClick={addMember} className="btn btn-outline" style={{ width: '100%', marginTop: '0.5rem', borderStyle: 'dashed' }}>
              <Plus size={18} /> Add Member
            </button>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem' }}>
            Create Group
          </button>
        </form>
      </div>
    </div>
  );
}

export default CreateGroup;
