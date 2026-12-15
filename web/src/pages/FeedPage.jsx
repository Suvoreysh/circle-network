import emptyArt from '../assets/empty.webp';
import Header from '../components/layout/Header';
import Discover from '../components/layout/Discover';
import ProfileCard from '../components/profile/ProfileCard';
import Stories from '../components/feed/Stories';
import Composer from '../components/feed/Composer';
import PostCard from '../components/feed/PostCard';
import { useAuth } from '../context/AuthContext';
import { useFeed } from '../hooks/useFeed';

export default function FeedPage({ userId, view, q }) {
  const { user } = useAuth();
  const feed = useFeed(userId, q);
  const home = !userId && !q;

  return (
    <>
      <Header />
      <main className={`layout view-${userId ? 'profile' : view}`}>
        <div className="rail"><ProfileCard userId={userId ?? user.id} /></div>

        <div className="feed">
          {q && <h2>Results for “{q}”</h2>}
          {home && <Stories />}
          {home || userId === user.id ? (
            <section className="panel"><Composer onPublish={feed.publish} /></section>
          ) : null}
          {feed.error && <p className="error" role="alert">{feed.error}</p>}
          {feed.posts.map((post) => (
            <PostCard key={post.id} post={post} onLike={feed.like} onComment={feed.comment}
              onShare={feed.share} onEdit={feed.edit} onRemove={feed.remove} />
          ))}
          {feed.loading && <p className="status">Loading posts…</p>}
          {!feed.loading && !feed.posts.length && <div className="status empty-state"><img src={emptyArt} alt=""/><h3>No posts here yet.</h3><p>When something is shared, it will show up here.</p></div>}
          {!feed.loading && feed.hasMore && <button className="btn ghost" onClick={feed.loadMore}>Show more</button>}
        </div>

        <Discover q={q} />
      </main>
    </>
  );
}
