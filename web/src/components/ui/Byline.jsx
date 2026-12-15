import Avatar from './Avatar';

/** Avatar, name and a secondary line. */
export default function Byline({ person, meta }) {
  return (
    <div className="byline">
      <Avatar person={person} />
      <div>
        <a className="name" href={`#/u/${person.id}`}>{person.name}</a>
        <small>{meta ?? person.headline}</small>
      </div>
    </div>
  );
}
