import Icon from '../ui/Icon';
import { useEffect, useState } from 'react';
import { api } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import Avatar from '../ui/Avatar';

const FIELDS = { status: 'Status', headline: 'Headline', city: 'City', bio: 'About', skills: 'Skills, separated by commas' };

export default function ProfileCard({ userId }) {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api(`users/${userId}`).then(setProfile).catch((e) => setError(e.message));
  }, [userId]);

  const save = async (e) => {
    e.preventDefault();
    const form = new FormData(e.target);
    if (!form.get('avatar').size) form.delete('avatar');
    try {
      await api('profile', { method: 'POST', body: form });
      location.reload(); // refresh name cards everywhere
    } catch (err) {
      setError(err.message);
    }
  };

  if (!profile) return <aside className="panel">{error || 'Loading…'}</aside>;

  return (
    <aside className="panel card">
      <div className="cover" />
      <Avatar person={profile} size={96} />
      <h2>{profile.name}</h2>
      {profile.status && <p className="pill">{profile.status}</p>}
      <p>{profile.headline}</p>
      {profile.city && <small>📍 {profile.city}</small>}
      {profile.bio && <p className="body">{profile.bio}</p>}
      <div className="stats">
        <span><b>{profile.followers}</b> Followers</span>
        <span><b>{profile.following}</b> Following</span>
      </div>
      <div className="chips">
        {profile.skills?.split(',').filter((s) => s.trim()).map((s, i) => <span key={i}>{s.trim()}</span>)}
      </div>
      {userId !== user.id && (
        <button className="btn" onClick={() => api(`users/${userId}/follow`, { method: 'POST' })
          .then(() => api(`users/${userId}`)).then(setProfile).catch((e) => setError(e.message))}>
          <Icon name="network"/> {profile.followed ? 'Following' : 'Follow'}
        </button>
      )}
      {error && <p className="error">{error}</p>}
      {userId === user.id && (
        <button className="btn ghost" onClick={() => setEditing(!editing)}><Icon name="edit"/> {editing ? 'Cancel' : 'Edit profile'}</button>
      )}
      {editing && (
        <form className="edit" onSubmit={save}>
          {Object.entries(FIELDS).map(([name, label]) => (
            <input key={name} name={name} placeholder={label} aria-label={label} defaultValue={profile[name] ?? ''} />
          ))}
          <input type="file" name="avatar" accept="image/*" aria-label="Profile photo" />
          <button className="btn">Save profile</button>
        </form>
      )}
    </aside>
  );
}
