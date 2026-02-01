import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { SocketProvider } from './contexts/SocketContext';
import axios from 'axios';
import Setup from './pages/Setup';
import Home from './pages/Home';
import Community from './pages/Community';
import PostDetail from './pages/PostDetail';
import SearchResults from './pages/SearchResults';
import './App.css';

import { useNavigate } from 'react-router-dom';

const Layout = ({ children }) => {
  const { user, joinedCommunities } = useAuth();
  const [searchQuery, setSearchQuery] = React.useState('');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  const [showCreateComm, setShowCreateComm] = React.useState(false);
  const [newComm, setNewComm] = React.useState({ id: '', name: '', description: '' });
  const { setJoinedCommunities } = useAuth();

  const handleCreateComm = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:5000/api/communities', newComm, {
        headers: { 'x-user-id': user._id }
      });
      setShowCreateComm(false);
      setNewComm({ id: '', name: '', description: '' });
      setJoinedCommunities(prev => [...prev, res.data.id]);
      navigate(`/c/${res.data.id}`);
    } catch (err) {
      alert(err.response?.data?.error || 'Error creating community');
    }
  };

  return (
    <div className="layout-root">
      <nav className="top-nav glass">
        <div className="nav-container">
          <div className="nav-left-group">
            <Link to="/" className="logo-text">AnonMod</Link>
          </div>

          <form className="search-bar-container" onSubmit={handleSearch}>
            <input
              type="text"
              placeholder="Search communities or posts..."
              className="search-input glass"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button type="submit" className="search-submit-btn">🔍</button>
          </form>

          <div className="nav-right">
            {user && (
              <div className="user-profile">
                <span className="welcome">Welcome, <strong>{user.username}</strong></span>
              </div>
            )}
          </div>
        </div>
      </nav>

      <div className="app-layout">
        <aside className="left-sidebar glass">
          <div className="sidebar-group">
            <h3>My Communities</h3>
            <div className="sidebar-links">
              <Link to="/" className="sidebar-link">Discovery Feed</Link>
              {joinedCommunities.map(id => (
                <Link key={id} to={`/c/${id}`} className="sidebar-link sub-link">
                  # {id}
                </Link>
              ))}
            </div>
          </div>
          <button className="create-comm-btn" onClick={() => setShowCreateComm(true)}>
            + Create Community
          </button>
        </aside>

        <main className="main-content-flow">
          {children}
        </main>
      </div>

      {showCreateComm && (
        <div className="modal-overlay">
          <div className="modal-content glass">
            <h2>Create New Community</h2>
            <form onSubmit={handleCreateComm}>
              <div className="input-group">
                <label>Community ID (slug, e.g., 'coding-fans')</label>
                <input
                  type="text"
                  placeholder="ID"
                  value={newComm.id}
                  onChange={(e) => setNewComm({ ...newComm, id: e.target.value.toLowerCase().replace(/\s+/g, '-') })}
                  required
                />
              </div>
              <div className="input-group">
                <label>Community Name</label>
                <input
                  type="text"
                  placeholder="Name"
                  value={newComm.name}
                  onChange={(e) => setNewComm({ ...newComm, name: e.target.value })}
                  required
                />
              </div>
              <div className="input-group">
                <label>Description</label>
                <textarea
                  placeholder="What is this community about?"
                  value={newComm.description}
                  onChange={(e) => setNewComm({ ...newComm, description: e.target.value })}
                ></textarea>
              </div>
              <div className="modal-buttons">
                <button type="button" className="btn-text" onClick={() => setShowCreateComm(false)}>Cancel</button>
                <button type="submit" className="btn-primary">Create Community</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) return <div>Loading...</div>;
  if (!isAuthenticated) return <Navigate to="/setup" />;

  return <Layout>{children}</Layout>;
};

function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <Router>
          <Routes>
            <Route path="/setup" element={<Setup />} />
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Home />
                </ProtectedRoute>
              }
            />
            <Route
              path="/c/:communityId"
              element={
                <ProtectedRoute>
                  <Community />
                </ProtectedRoute>
              }
            />
            <Route
              path="/p/:postId"
              element={
                <ProtectedRoute>
                  <PostDetail />
                </ProtectedRoute>
              }
            />
            <Route
              path="/search"
              element={
                <ProtectedRoute>
                  <SearchResults />
                </ProtectedRoute>
              }
            />
          </Routes>
        </Router>
      </SocketProvider>
    </AuthProvider>
  );
}

export default App;
