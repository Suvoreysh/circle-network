const PATHS = {
  search: 'M21 21l-5-5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
  mail: 'M3 5h18v14H3zM3 6l9 7 9-7',
  lock: 'M5 10h14v11H5zM8 10V6a4 4 0 0 1 8 0v4M12 14v3',
  briefcase: 'M3 7h18v14H3zM8 7V3h8v4M3 12h18',
  eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6',
  eyeoff: 'M3 3l18 18M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z',
  arrow: 'M3 12h18M15 6l6 6-6 6',
  edit: 'M4 20l4-1L20 7l-4-4L4 15z',
  trend: 'M3 18l7-7 4 4 7-9M15 6h6v6',

  home: 'M3 11l9-8 9 8v10h-6v-6H9v6H3z',
  user: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-4 4-6 8-6s8 2 8 6',
  network: 'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21c0-4 3-6 7-6s7 2 7 6M17 11a3 3 0 000-6M18 15c3 .5 4 3 4 6',
  plus: 'M12 5v14M5 12h14',
  like: 'M7 10v11H3V10zM7 10l5-8c3 0 2 5 2 6h5c2 0 2 2 2 3l-2 8c-.3 1-1 2-2 2H7',
  comment: 'M21 12a8 8 0 01-12 7l-6 2 2-6a8 8 0 1116-3z',
  repost: 'M17 2l4 4-4 4M3 11V9a3 3 0 013-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 01-3 3H3',
  send: 'M22 2L11 13M22 2l-7 20-4-9-9-4z',
  image: 'M3 4h18v16H3zM3 17l5-5 5 5 3-3 5 5',
  file: 'M6 2h8l5 5v15H6zM14 2v6h5',
  pin: 'M12 22s7-7 7-12a7 7 0 10-14 0c0 5 7 12 7 12zM12 12a2 2 0 100-4 2 2 0 000 4z',
};

export default function Icon({ name }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}
