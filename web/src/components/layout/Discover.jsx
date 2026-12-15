import Icon from '../ui/Icon';
import { useEffect, useState } from 'react';
import { api } from '../../api/client';
import Byline from '../ui/Byline';

/** People to follow and trending tags. */
export default function Discover({ q }) {
  const [data, setData] = useState({ people: [], tags: {} });
  const [done, setDone] = useState([]);

  useEffect(() => {
    api(`discover?q=${encodeURIComponent(q)}`).then(setData).catch(() => {});
  }, [q]);

  const follow = async (id) => {
    await api(`users/${id}/follow`, { method: 'POST' });
    setDone((old) => (old.includes(id) ? old.filter((x) => x !== id) : [...old, id]));
  };

  return (
    <aside className="discover">
      <section className="panel stack">
        <h3><Icon name="network"/> {q ? 'People' : 'People you may know'}</h3>
        {data.people.map((p) => (
          <div className="person" key={p.id}>
            <Byline person={p} />
            {!q && <button className="btn ghost" onClick={() => follow(p.id)}>{done.includes(p.id) ? 'Following' : 'Follow'}</button>}
          </div>
        ))}
        {!data.people.length && <small>No one to show yet.</small>}
      </section>
      <section className="panel stack">
        <h3><Icon name="trend"/> Trending in your circle</h3>
        {Object.entries(data.tags).map(([tag, count]) => (
          <a className="tag" key={tag} href={`#/s/${encodeURIComponent(tag)}`}>{tag}<small>{count} posts</small></a>
        ))}
        {!Object.keys(data.tags).length && <small>Add a #hashtag to a post to start one.</small>}
      </section>
    </aside>
  );
}
