import { useCallback, useEffect, useState } from 'react';
import { api } from '../api/client';

/** All feed state and actions, kept out of the UI components. */
export function useFeed(userId, q = '') {
  const [posts, setPosts] = useState([]);
  const [cursor, setCursor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async (next) => {
    setLoading(true);
    setError('');
    try {
      const res = await api(`posts?user=${userId ?? ''}&q=${encodeURIComponent(q)}&cursor=${next ?? ''}`);
      setPosts((old) => (next ? [...old, ...res.data] : res.data));
      setCursor(res.meta.next_cursor);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [userId, q]);

  useEffect(() => { load(); }, [load]);

  /** Sends a change, then merges the returned post into the list. */
  const send = async (path, body) => {
    setError('');
    try {
      const { data } = await api(path, { method: 'POST', body });
      setPosts((old) => (old.some((p) => p.id === data.id)
        ? old.map((p) => (p.id === data.id ? data : p))
        : userId && data.author.id !== userId ? old : [data, ...old]));
      return true;
    } catch (e) {
      setError(e.message);
      return false;
    }
  };

  return {
    posts, loading, error,
    hasMore: Boolean(cursor),
    loadMore: () => load(cursor),
    publish: (body, file, location = '') => {
      const form = new FormData();
      form.append('body', body);
      form.append('location', location);
      if (file) form.append('file', file);
      return send('posts', form);
    },
    edit: (id, body) => send(`posts/${id}`, { body }),
    remove: async (id) => {
      try {
        await api(`posts/${id}`, { method: 'DELETE' });
        // Reposts of a deleted post are removed by the database too
        await load();
      } catch (e) {
        setError(e.message);
      }
    },
    like: (id) => send(`posts/${id}/like`),
    comment: (id, body) => send(`posts/${id}/comments`, { body }),
    share: (id) => send(`posts/${id}/share`),
  };
}
