import Avatar from '../ui/Avatar';
import { useAuth } from '../../context/AuthContext';
import { useRef, useState } from 'react';
import Icon from '../ui/Icon';
import { compressImage } from '../../utils/compressImage';

const MAX_MB = 20;

/** New post box with an optional photo, video or PDF. */
export default function Composer({ onPublish }) {
  const { user } = useAuth();
  const [text, setText] = useState('');
  const [file, setFile] = useState(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [place, setPlace] = useState('');
  const input = useRef(null);

  const locate = () => navigator.geolocation.getCurrentPosition(
    ({ coords }) => setPlace(`${coords.latitude.toFixed(4)}, ${coords.longitude.toFixed(4)}`),
    () => setNote('Location is blocked. Type a place name instead.'),
  );

  const browse = (types) => {
    input.current.accept = types;
    input.current.click();
  };

  const clearFile = () => {
    setFile(null);
    input.current.value = '';
  };

  const pick = async (e) => {
    const chosen = e.target.files[0];
    if (!chosen) return;
    setNote('');
    setBusy(true);
    const ready = await compressImage(chosen).catch(() => chosen);
    setBusy(false);
    if (ready.size > MAX_MB * 1024 * 1024) {
      setNote(`Choose a file under ${MAX_MB} MB.`);
      return clearFile();
    }
    setFile(ready);
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    if (await onPublish(text.trim(), file, place)) {
      setText('');
      setPlace('');
      clearFile();
    }
    setBusy(false);
  };

  return (
    <form className="text-form composer" onSubmit={submit}>
      <div className="composer-top"><Avatar person={user} size={48}/><textarea id="new-post" rows={2} value={text} placeholder="What are you working on?" aria-label="New post"
        onChange={(e) => setText(e.target.value)} /></div>
      <input ref={input} type="file" hidden onChange={pick} />
      <input value={place} maxLength={120} placeholder="Location (optional)" aria-label="Location" onChange={(e) => setPlace(e.target.value)} />
      <div className="tools">
        <button type="button" onClick={() => browse('image/jpeg,image/png,image/webp,video/mp4,video/webm')}><Icon name="image" />Photo or video</button>
        <button type="button" onClick={() => browse('application/pdf')}><Icon name="file" />Document</button>
        <button type="button" onClick={locate}><Icon name="pin" />My location</button>
      </div>
      {file && <button type="button" className="link" onClick={clearFile}>Remove {file.name}</button>}
      {note && <p className="error" role="alert">{note}</p>}
      <button className="btn" disabled={busy || (!text.trim() && !file)}><Icon name="send"/> {busy ? 'Working…' : 'Post'}</button>
    </form>
  );
}
