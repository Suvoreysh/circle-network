import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { AuthProvider, useAuth } from './context/AuthContext';
import AuthPage from './pages/AuthPage';
import FeedPage from './pages/FeedPage';
import './styles/app.css';

/** Picks the screen based on the session. */
function App() {
  const { user, loading } = useAuth();
  const [hash, setHash] = useState(location.hash);

  // Tiny hash router: "#/u/5" opens a profile
  useEffect(() => {
    const onChange = () => { setHash(location.hash); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  const userId = Number(hash.match(/^#\/u\/(\d+)/)?.[1]) || null;

  const view = hash.startsWith('#/network') ? 'network' : 'feed';
  const q = decodeURIComponent(hash.match(/^#\/s\/(.*)/)?.[1] ?? '');

  if (loading) return <p className="status">Loading…</p>;
  return user ? <FeedPage key={hash} userId={userId} view={view} q={q} /> : <AuthPage />;
}

createRoot(document.getElementById('root')).render(<AuthProvider><App /></AuthProvider>);
