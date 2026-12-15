import { useEffect, useState } from 'react';
import { api } from '../../api/client';
import { compressImage } from '../../utils/compressImage';
import Media from '../ui/Media';
import Byline from '../ui/Byline';

/** 24 hour photo and video status strip. */
export default function Stories() {
  const [items, setItems] = useState([]);
  const [active, setActive] = useState(null);
  const [note, setNote] = useState('');

  const load = () => api('stories').then((r) => setItems(r.data)).catch((e) => setNote(e.message));
  useEffect(() => { load(); }, []);

  const add = async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    setNote('Uploading…');
    try {
      const form = new FormData();
      form.append('file', await compressImage(file));
      form.append('is_story', '1');
      await api('posts', { method: 'POST', body: form });
      setNote('');
      load();
    } catch (err) {
      setNote(err.message);
    }
  };

  return (
    <section className="stories">
      <label className="story add">
        + Add status
        <input type="file" accept="image/*,video/mp4,video/webm" onChange={add} hidden />
      </label>
      {items.map((s) => (
        <button key={s.id} className="story" onClick={() => setActive(s)}>
          {s.media.type === 'image' ? <img src={s.media.url} alt="" /> : <video src={s.media.url} muted />}
          <span>{s.author.name}</span>
        </button>
      ))}
      {note && <p role="status">{note}</p>}
      {active && (
        <div className="viewer" role="dialog" aria-label="Status">
          <div className="panel">
            <Byline person={active.author} />
            <Media media={active.media} />
            <button className="btn" onClick={() => setActive(null)}>Close</button>
          </div>
        </div>
      )}
    </section>
  );
}
