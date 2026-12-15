/** Shows an attached image, video or PDF. */
export default function Media({ media }) {
  if (!media) return null;
  if (media.type === 'image') return <img className="media" src={media.url} alt="Post attachment" loading="lazy" />;
  if (media.type === 'video') return <video className="media" src={media.url} controls preload="metadata" />;
  return <a className="btn ghost file" href={media.url} target="_blank" rel="noreferrer">Open PDF</a>;
}
