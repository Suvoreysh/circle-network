import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../api/client';

export function useFeed(userId, q = '') {
  const [posts, setPosts] = useState([]);
  const [cursor, setCursor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const pending = useRef(new Set());
  const scope = useRef(0);
  const requestId = useRef(0);

  // Load posts from server
  const load = useCallback(async (next = null) => {
    const request = ++requestId.current;

    setLoading(true);
    setError('');

    try {
      const res = await api(
        `posts?user=${userId ?? ''}&q=${encodeURIComponent(q)}&cursor=${encodeURIComponent(next ?? '')}`
      );

      if (request !== requestId.current) return;

      setPosts(old => {
        if (!next) return res.data;

        const existing = new Set(old.map(p => p.id));

        return [
          ...old,
          ...res.data.filter(p => !existing.has(p.id))
        ];
      });

      setCursor(res.meta?.next_cursor ?? null);

    } catch (e) {
      if (request === requestId.current) {
        setError(e.message);
      }
    } finally {
      if (request === requestId.current) {
        setLoading(false);
      }
    }
  }, [userId, q]);

  useEffect(() => {
    scope.current += 1;
    load();

    return () => {
      scope.current += 1;
      requestId.current += 1;
    };
  }, [load]);

  // Synchronize updated post with API response
  const mergePost = (data) => {
    setPosts(old => {
      if (old.some(p => p.id === data.id)) {
        return old.map(p =>
          p.id === data.id ? data : p
        );
      }

      if (userId && String(data.author.id) !== String(userId)) {
        return old;
      }

      if (q && !data.body?.toLowerCase().includes(q.toLowerCase())) {
        return old;
      }

      return [data, ...old];
    });
  };

  // Standard API action
  const send = async (path, body, id = null) => {
    const key = id ?? path;
    const currentScope = scope.current;

    if (pending.current.has(key)) return false;

    pending.current.add(key);
    setError('');

    try {
      const { data } = await api(path, {
        method: 'POST',
        body
      });

      if (scope.current === currentScope) {
        mergePost(data);
      }

      return true;

    } catch (e) {
      if (scope.current === currentScope) {
        setError(e.message);
      }

      return false;

    } finally {
      pending.current.delete(key);
    }
  };

  // Instant Like / Unlike
  const like = async (id) => {
    if (pending.current.has(id)) return false;

    const previous = posts.find(p => p.id === id);

    if (!previous) return false;

    const currentScope = scope.current;

    pending.current.add(id);
    setError('');

    // Update UI immediately
    setPosts(old =>
      old.map(p =>
        p.id === id
          ? {
              ...p,
              liked: !p.liked,
              likes: Math.max(
                0,
                Number(p.likes ?? 0) + (p.liked ? -1 : 1)
              )
            }
          : p
      )
    );

    try {
      const { data } = await api(`posts/${id}/like`, {
        method: 'POST'
      });

      // Synchronize with actual database count
      if (scope.current === currentScope) {
        mergePost(data);
      }

      return true;

    } catch (e) {
      // Restore previous state if request fails
      if (scope.current === currentScope) {
        setPosts(old =>
          old.map(p =>
            p.id === id
              ? {
                  ...p,
                  liked: previous.liked,
                  likes: previous.likes
                }
              : p
          )
        );

        setError(e.message);
      }

      return false;

    } finally {
      pending.current.delete(id);
    }
  };

  // Delete post
  const remove = async (id) => {
    if (pending.current.has(id)) return false;

    const currentScope = scope.current;

    pending.current.add(id);
    setError('');

    try {
      await api(`posts/${id}`, {
        method: 'DELETE'
      });

      if (scope.current === currentScope) {
        setPosts(old => old.filter(p => p.id !== id));

        // Also synchronize deleted reposts
        await load();
      }

      return true;

    } catch (e) {
      if (scope.current === currentScope) {
        setError(e.message);
      }

      return false;

    } finally {
      pending.current.delete(id);
    }
  };

  return {
    posts,
    loading,
    error,

    hasMore: Boolean(cursor),

    loadMore: () => load(cursor),

    refresh: () => load(),

    publish: (body, file, location = '') => {
      const form = new FormData();

      form.append('body', body);
      form.append('location', location);

      if (file) {
        form.append('file', file);
      }

      return send('posts', form);
    },

    edit: (id, body) =>
      send(`posts/${id}`, { body }, id),

    remove,

    like,

    comment: (id, body) =>
      send(`posts/${id}/comments`, { body }, id),

    share: (id) =>
      send(`posts/${id}/share`, undefined, id),
  };
}