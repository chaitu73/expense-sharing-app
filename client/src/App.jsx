import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Home from './pages/Home';
import CreateGroup from './pages/CreateGroup';
import GroupDetails from './pages/GroupDetails';
import { Wallet } from 'lucide-react';

function App() {
  return (
    <Router>
      <nav>
        <div className="nav-content">
          <Link to="/" className="logo">SplitEase</Link>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <Link to="/" className="btn btn-outline">Dashboard</Link>
            <Link to="/create" className="btn btn-primary">New Group</Link>
          </div>
        </div>
      </nav>

      <main className="container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/create" element={<CreateGroup />} />
          <Route path="/group/:id" element={<GroupDetails />} />
        </Routes>
      </main>
      
      <footer style={{ textAlign: 'center', padding: '4rem 0', color: 'var(--text-muted)' }}>
        <p>© 2024 SplitEase | Transparent Expense Sharing</p>
      </footer>
    </Router>
  );
}

export default App;
