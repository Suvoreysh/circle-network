import { initials } from '../../utils/format';

/** Initials avatar with a stable colour per person. */
export default function Avatar({ person, size = 44 }) {
  const hue = (person.id * 67) % 360;
  if (person.avatar_url) {
    return <img className="avatar" src={person.avatar_url} alt="" style={{ width: size, height: size }} />;
  }
  return (
    <span className="avatar" aria-hidden="true"
      style={{ width: size, height: size, background: `hsl(${hue} 45% 34%)` }}>
      {initials(person.name)}
    </span>
  );
}
