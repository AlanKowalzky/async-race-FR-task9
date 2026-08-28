export function svgCar(color: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 40" width="80" height="32">
    <rect x="10" y="18" width="80" height="16" rx="4" fill="${color}"/>
    <rect x="22" y="8" width="46" height="14" rx="4" fill="${color}"/>
    <rect x="25" y="10" width="18" height="10" rx="2" fill="#a8d8ea" opacity="0.8"/>
    <rect x="57" y="10" width="8" height="10" rx="2" fill="#a8d8ea" opacity="0.8"/>
    <circle cx="25" cy="34" r="6" fill="#222"/>
    <circle cx="25" cy="34" r="3" fill="#555"/>
    <circle cx="75" cy="34" r="6" fill="#222"/>
    <circle cx="75" cy="34" r="3" fill="#555"/>
    <rect x="88" y="22" width="6" height="4" rx="1" fill="#ffe066"/>
    <rect x="6" y="22" width="4" height="4" rx="1" fill="#ff4444"/>
  </svg>`;
}
