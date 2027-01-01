const paths = {
  dashboard: 'M4 4h7v9H4zM13 4h7v5h-7zM13 11h7v9h-7zM4 15h7v5H4z',
  chart: 'M4 4v16h16M7 15l4-4 3 3 5-6',
  bookings: 'M8 4H6v16h12V4h-2M8 3h8v4H8zM9 12h6M9 16h4',
  calendar: 'M5 5h14v15H5zM5 10h14M8 3v4M16 3v4',
  plus: 'M12 5v14M5 12h14',
  room: 'M4 20V6l8-3 8 3v14M2 20h20M10 20v-5h4v5',
  closed: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM6 6l12 12',
  place: 'M12 21s7-6.2 7-12A7 7 0 0 0 5 9c0 5.8 7 12 7 12zM12 11.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  users: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21c0-4 3-6 7-6s7 2 7 6M17 4a4 4 0 0 1 0 7M19 15c2 .8 3 2.800 3 6',
  audit: 'M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7',
  reviews: 'M12 3l2.8 5.7 6.2.9-4.500 4.4 1.100 6.200L12 17.300l-5.600 2.900 1.100-6.200L3 9.600l6.200-.9L12 3Z',
  settings: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2',
  menu: 'M4 6h16M4 12h16M4 18h16',
  taxi: 'M5 17h14v-5l-2-5H7l-2 5zM5 12h14M9 4h6v3H9zM7 17v2M17 17v2M8 14.5h1M15 14.5h1',
  ride: 'M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM8 17h7a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7',
  fare: 'M3 6h18v12H3zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 9v.01M18 15v.01',
  logout: 'M10 4H5v16h5M15 8l4 4-4 4M19 12H9',
  user: 'M12 12a4.500 4.500 0 1 0 0-9 4.500 4.500 0 0 0 0 9zM4 21c0-4.500 3.500-6.500 8-6.500s8 2 8 6.500',
} as const;

export type IconName = keyof typeof paths;

export function NavIcon({ name }: { name: IconName }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      className="size-5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}
