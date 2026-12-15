import { useState } from 'react';
import Byline from '../ui/Byline';
import ShareMenu from './ShareMenu';
import Icon from '../ui/Icon';
import Media from '../ui/Media';
import TextForm from '../ui/TextForm';
import { timeAgo } from '../../utils/format';

export default function PostCard({ post, onLike, onComment, onShare, onEdit, onRemove }) {
  const [open, setOpen] = useState(false);
  const [shared, setShared] = useState(false);

  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const save = async (text) => {
    const ok = await onEdit(post.id, text);
    if (ok) setEditing(false);
    return false; // keep the text in the box
  };

  const share = async () => setShared(await onShare(post.id));

  return (
    <article className="panel post">
      <Byline person={post.author} meta={`${post.author.headline ?? 'Member'}, ${timeAgo(post.created_at)}`} />
      {editing
        ? <TextForm rows={3} initial={post.body} placeholder="Edit your post" action="Save" onSubmit={save} />
        : post.body && <p className="body">{post.body}</p>}
      {post.location && (
        <a className="place" target="_blank" rel="noreferrer"
          href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(post.location)}`}>📍 {post.location}</a>
      )}
      <Media media={post.media} />

      {post.mine && (
        <div className="owner">
          <button className="link" onClick={() => setEditing(!editing)}>{editing ? 'Cancel' : 'Edit'}</button>
          <button className="link" onClick={() => (confirming ? onRemove(post.id) : setConfirming(true))}
            onBlur={() => setConfirming(false)}>{confirming ? 'Confirm delete' : 'Delete'}</button>
        </div>
      )}

      {post.original && (
        <blockquote>
          <Byline person={post.original.author} />
          <p className="body">{post.original.body}</p>
          <Media media={post.original.media} />
        </blockquote>
      )}

      {(post.likes > 0 || post.comments.length > 0) && (
        <small className="counts">{post.likes} likes, {post.comments.length} comments</small>
      )}
      <div className="actions">
        <button aria-pressed={post.liked} onClick={() => onLike(post.id)}>
          <Icon name="like" /> Like
        </button>
        <button aria-expanded={open} onClick={() => setOpen(!open)}>
          <Icon name="comment" /> Comment
        </button>
        <button onClick={share} disabled={shared}><Icon name="repost" /> {shared ? 'Reposted' : 'Repost'}</button>
        <ShareMenu post={post} />
      </div>

      {open && (
        <section className="comments">
          {post.comments.map((c) => (
            <div key={c.id} className="comment">
              <Byline person={c.author} />
              <p className="body">{c.body}</p>
            </div>
          ))}
          <TextForm placeholder="Add a comment" action="Reply" onSubmit={(t) => onComment(post.id, t)} />
        </section>
      )}
    </article>
  );
}
