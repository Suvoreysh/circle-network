import Logo from '../ui/Logo';
import { useAuth } from '../../context/AuthContext';
import Avatar from '../ui/Avatar';
import Icon from '../ui/Icon';

export default function Header() {
  const { user, signOut } = useAuth();
  const links = [
    ['#/', 'home', 'Home'],
    ['#/network', 'network', 'Network'],
    [`#/u/${user.id}`, 'user', 'Profile'],
  ];
  const current = location.hash || '#/';

  const search = (e) => {
    e.preventDefault();
    const term = e.target.q.value.trim();
    location.hash = term ? `/s/${encodeURIComponent(term)}` : '/';
  };

  return (
    <header className="topbar">
      <a className="logo" href="#/"><Logo /></a>
      <form className="search" onSubmit={search} role="search">
        <Icon name="search"/><input name="q" placeholder="Search people and posts" aria-label="Search" />
      </form>
      <nav>
        {links.map(([href, icon, label]) => (
          <a key={href} href={href} aria-current={(current === href || (label === "Profile" && current.startsWith("#/u/"))) ? 'page' : undefined}>
            <Icon name={icon} />{label}
          </a>
        ))}
      </nav>
      <Avatar person={user} size={36} />
      <button className="btn ghost" onClick={signOut}>Log out</button>
    </header>
  );
}
