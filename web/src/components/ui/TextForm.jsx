import { useState } from 'react';

/** Reusable text box with a submit button (posts and comments). */
export default function TextForm({ placeholder, action, onSubmit, rows = 1, initial = '' }) {
  const [text, setText] = useState(initial);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    if (await onSubmit(text.trim())) setText(''); // keep the draft on failure
    setBusy(false);
  };

  return (
    <form className="text-form" onSubmit={submit}>
      <textarea rows={rows} value={text} placeholder={placeholder} aria-label={placeholder}
        onChange={(e) => setText(e.target.value)} />
      <button className="btn" disabled={busy || !text.trim()}>{action}</button>
    </form>
  );
}
