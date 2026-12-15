import { useState } from 'react';

import Icon from '../ui/Icon';

/** Share a post outside the app. */
export default function ShareMenu({ post }) {
  const [copied, setCopied] = useState(false);
  const url = `${location.origin}/#/u/${post.author.id}`;
  const text = post.body || post.original?.body || `A post by ${post.author.name}`;
  const t = encodeURIComponent(text);
  const u = encodeURIComponent(url);
  const targets = {
    WhatsApp: `https://wa.me/?text=${t}%20${u}`,
    Telegram: `https://t.me/share/url?url=${u}&text=${t}`,
    Facebook: `https://www.facebook.com/sharer/sharer.php?u=${u}`,
    LinkedIn: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`,
    X: `https://twitter.com/intent/tweet?text=${t}&url=${u}`,
  };

  const copy = () => navigator.clipboard.writeText(`${text} ${url}`).then(() => setCopied(true));

  return (
    <details className="share">
      <summary><Icon name="send" /> Send</summary>
      <div className="menu">
        {Object.entries(targets).map(([name, href]) => (
          <a key={name} href={href} target="_blank" rel="noreferrer">{name}</a>
        ))}
        <button type="button" onClick={copy}>{copied ? 'Copied' : 'Copy text and link'}</button>
      </div>
    </details>
  );
}
