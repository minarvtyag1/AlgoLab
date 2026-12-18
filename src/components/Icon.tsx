type IconName = 'play' | 'pause' | 'back' | 'next' | 'reset' | 'move' | 'plus' | 'link' | 'trash' | 'graph' | 'arrow'
const paths: Record<IconName, string> = {
  play: 'm8 5 11 7-11 7V5Z', pause: 'M8 5v14M16 5v14',
  back: 'M6 5v14M18 5 8 12l10 7V5Z', next: 'M18 5v14M6 5l10 7-10 7V5Z',
  reset: 'M3 10a9 9 0 1 1 2 8M3 4v6h6',
  move: 'M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3',
  plus: 'M12 5v14M5 12h14', link: 'm10 13 4-4M8 16l-1 1a4 4 0 0 1-6-6l5-5a4 4 0 0 1 6 0M16 8l1-1a4 4 0 0 1 6 6l-5 5a4 4 0 0 1-6 0',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 10v7M14 10v7',
  graph: 'm6 6 12 3-6 10-6-13M6 6l6 13M3 6a3 3 0 1 0 6 0 3 3 0 0 0-6 0M15 9a3 3 0 1 0 6 0 3 3 0 0 0-6 0M9 19a3 3 0 1 0 6 0 3 3 0 0 0-6 0',
  arrow: 'M5 12h14m-5-5 5 5-5 5',
}
export function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>
}
