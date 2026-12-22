// Drawings are 48 x 48. A product stores only the key, so prices and names stay in data.
const LEAF = '#3f9142'
const LIGHT_LEAF = '#7dbb4e'

const stem = (d, color = LEAF, width = 3) => (
  <path d={d} stroke={color} strokeWidth={width} strokeLinecap="round" fill="none" />
)

const DRAWINGS = {
  potato: (
    <>
      <path d="M9 27c0-10 9-17 19-15 9 2 13 10 11 17-2 8-11 11-18 10S9 35 9 27z" fill="#c99a5b" />
      <path d="M18 22h2M29 20h2M24 30h2M33 28h1M16 31h1" stroke="#8f6632" strokeWidth="2.5" strokeLinecap="round" />
    </>
  ),
  onion: (
    <>
      {stem('M24 13c0-4-2-6-4-8M24 13c0-4 2-6 4-8', LIGHT_LEAF, 2.5)}
      <path d="M24 11c3 6 16 8 16 18 0 7-7 11-16 11S8 36 8 29c0-10 13-12 16-18z" fill="#b0476f" />
      <path d="M24 13c-4 7-8 9-8 16 0 5 3 9 8 11M24 13c4 7 8 9 8 16 0 5-3 9-8 11" stroke="#e3a3bb" strokeWidth="1.6" fill="none" />
      {stem('M21 41l-1 3M24 41v3M27 41l1 3', '#8a6a4a', 1.5)}
    </>
  ),
  tomato: (
    <>
      <circle cx="24" cy="27" r="16" fill="#dc402b" />
      <path d="M24 16l-9-3 4 6-2 5 7-4 7 4-2-5 4-6z" fill={LEAF} />
      {stem('M24 16c0-4 1-6 3-8')}
      <path d="M13 28c0 4 2 7 4 8" stroke="#f28b75" strokeWidth="2.5" strokeLinecap="round" fill="none" />
    </>
  ),
  'green-chilli': (
    <>
      <path d="M35 12c5 13-8 28-29 29 13-5 17-14 19-26 2-6 8-7 10-3z" fill="#4fa336" />
      <path d="M31 18c1 8-4 14-10 18" stroke="#9fd37b" strokeWidth="2" strokeLinecap="round" fill="none" />
      {stem('M31 11c1-4 4-6 8-6', '#2c6b2f')}
    </>
  ),
  carrot: (
    <>
      <path d="M31 17c-3-3-9-3-12 2L7 41c-1 2 0 3 2 2l21-13c5-3 5-9 1-13z" fill="#ee7d22" />
      {stem('M20 23l4 4M15 31l3 3', '#b9540c', 2)}
      {stem('M31 17c0-6 1-10 4-12M31 17c4-4 7-6 12-5M31 17c3-1 7 0 10 3')}
    </>
  ),
  cabbage: (
    <>
      <circle cx="24" cy="25" r="17" fill="#8cc765" />
      <path d="M9 19c6-10 24-10 30 0-3 9-9 14-15 14S12 28 9 19z" fill="#b9e08f" />
      <path d="M24 41V15M24 33c-6-1-11-5-13-10M24 33c6-1 11-5 13-10M24 23c-3-1-6-3-7-6M24 23c3-1 6-3 7-6" stroke="#f1f9e4" strokeWidth="2" strokeLinecap="round" fill="none" />
    </>
  ),
  cauliflower: (
    <>
      <path d="M6 22c0 12 8 20 18 20s18-8 18-20c-6 1-10 4-18 4S12 23 6 22z" fill="#5fa84a" />
      <g fill="#f4ecd2" stroke="#d9cba0" strokeWidth="1.2">
        <circle cx="15" cy="21" r="7" /><circle cx="33" cy="21" r="7" /><circle cx="24" cy="14" r="8" /><circle cx="24" cy="25" r="8" />
      </g>
      {stem('M24 41v-6M14 36l4-3M34 36l-4-3', '#cfe8b5', 2)}
    </>
  ),
  brinjal: (
    <>
      <path d="M31 14c6 5 5 13-1 20S13 45 9 39s1-10 6-14 6-8 9-11 5-1 7 0z" fill="#5c2d76" />
      <path d="M15 34c1-4 5-6 7-9" stroke="#a87bc0" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      <path d="M22 13c3-5 9-5 12-1 1 3 1 6-1 8-2-3-3-3-5-3-3 0-5-1-6-4z" fill={LEAF} />
      {stem('M31 11c1-3 3-5 6-6')}
    </>
  ),
  cucumber: (
    <>
      <rect x="4" y="17" width="40" height="14" rx="7" transform="rotate(-38 24 24)" fill="#3b8a3d" />
      <path d="M13 33l3-2M19 28l3-2M25 23l3-2M31 18l3-2M17 35l2-1M26 28l2-1M33 22l2-1" stroke="#a4d483" strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  spinach: (
    <>
      <path d="M24 34C14 31 13 15 24 5c11 10 10 26 0 29z" fill="#3f9142" />
      <path d="M21 37C10 38 5 29 6 19c10 1 16 8 15 18zM27 37c11 1 16-8 15-18-10 1-16 8-15 18z" fill="#2f7a37" />
      {stem('M24 12v31M10 23c5 4 9 9 11 19M38 23c-5 4-9 9-11 19', '#a9d98a', 1.8)}
      <path d="M18 39h12" stroke="#d99a3d" strokeWidth="3.5" strokeLinecap="round" />
    </>
  ),
  coriander: (
    <>
      {stem('M24 43V18M22 42L13 22M26 42l9-20', '#6fae45', 2.2)}
      <g fill="#4aa040">
        <circle cx="24" cy="8" r="5" /><circle cx="18.5" cy="14" r="5" /><circle cx="29.5" cy="14" r="5" />
        <circle cx="10" cy="16" r="4.5" /><circle cx="7" cy="22" r="4.5" /><circle cx="14" cy="22" r="4.5" />
        <circle cx="38" cy="16" r="4.5" /><circle cx="41" cy="22" r="4.5" /><circle cx="34" cy="22" r="4.5" />
      </g>
      <path d="M19 37h10" stroke="#d99a3d" strokeWidth="3.5" strokeLinecap="round" />
    </>
  ),
  lemon: (
    <>
      <path d="M5 26c3-1 4-3 6-6 5-8 18-9 25-1 2 2 4 3 7 3-2 2-3 4-4 7-3 10-18 12-26 5-2-2-4-5-8-8z" fill="#f4cd2e" />
      <path d="M16 22c3-4 8-5 12-4" stroke="#fdf0ab" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      <path d="M32 15c0-6 5-9 11-8 0 6-5 9-11 8z" fill={LEAF} />
    </>
  ),
  capsicum: (
    <>
      <path d="M24 15c5-5 16-3 16 8 0 9-5 19-10 19-3 0-4-2-6-2s-3 2-6 2C13 42 8 32 8 23c0-11 11-13 16-8z" fill="#3c9a3f" />
      <path d="M24 16c-3 7-3 16 0 24" stroke="#24702c" strokeWidth="2" fill="none" />
      <path d="M14 21c-1 4 0 9 2 12" stroke="#a5dc8f" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      {stem('M24 16c0-5 1-7 5-9', '#24702c', 3.5)}
    </>
  ),
  beetroot: (
    <>
      {stem('M24 20C22 13 17 9 12 7M24 20V5M24 20c2-7 7-11 12-13', '#b52a5b')}
      <path d="M8 4c6 0 9 3 9 8-6 0-9-3-9-8zM40 4c-6 0-9 3-9 8 6 0 9-3 9-8zM24 2c4 4 4 8 0 11-4-3-4-7 0-11z" fill={LEAF} />
      <path d="M24 18c9 0 14 5 14 11 0 7-8 10-12 12l-2 5-2-5c-4-2-12-5-12-12 0-6 5-11 14-11z" fill="#8c1d48" />
      <path d="M15 27c1-3 4-4 7-4" stroke="#d3719a" strokeWidth="2.2" strokeLinecap="round" fill="none" />
    </>
  ),
  ginger: (
    <>
      <path d="M5 30c0-5 5-7 9-5 1-3 0-6 2-9s8-3 9 1c0 3-1 4 0 6 3-1 4-5 8-6 5-1 8 4 6 8-1 3-4 3-4 5s4 4 2 8c-2 3-7 3-9 0-2 3-7 4-10 1-4 2-13 1-13-9z" fill="#d6a964" />
      {stem('M12 29c1 2 1 4 0 6M19 18c2 1 3 1 5 0M31 21c1 2 3 3 5 3M22 30c1 2 1 4 0 6', '#9c7135', 1.7)}
    </>
  ),
  garlic: (
    <>
      <path d="M22 5c1 8-1 10-6 14S7 27 9 33s9 8 15 8 13-2 15-8-2-10-7-14-7-6-6-14z" fill="#f3ebe6" stroke="#c9b3bd" strokeWidth="1.5" />
      {stem('M24 14c-6 9-8 18-3 26M24 14c6 9 8 18 3 26', '#c9a3b6', 1.7)}
      {stem('M20 42l-1 2M24 42v3M28 42l1 2', '#9a7f6a', 1.5)}
    </>
  ),
  'lady-finger': (
    <>
      <path d="M28 14c4-3 8 1 6 5C28 31 18 39 6 43c5-11 11-22 22-29z" fill="#6bab3c" />
      <path d="M30 19C23 25 15 33 9 40" stroke="#c3e3a0" strokeWidth="2" strokeLinecap="round" />
      <path d="M26 13c1-4 5-6 9-4 4 3 4 8 1 11-3-4-6-6-10-7z" fill="#3f8a34" />
      {stem('M35 11l5-6', '#3f8a34', 3.5)}
    </>
  ),
  'green-peas': (
    <>
      <path d="M5 33C15 41 38 34 43 11c-3 3-7 4-11 7-8 6-16 13-27 15z" fill="#3f9142" />
      <g fill="#a5dc62" stroke="#6bab3c" strokeWidth="1">
        <circle cx="16" cy="32" r="4.2" /><circle cx="24" cy="28" r="4.8" /><circle cx="31.5" cy="22" r="4.5" /><circle cx="37" cy="16" r="3" />
      </g>
      {stem('M43 11c0-3-1-4-3-6')}
    </>
  ),
  radish: (
    <>
      <path d="M31 17c4 4 3 9-2 13-7 5-13 7-22 13 5-9 7-16 12-23 4-5 8-7 12-3z" fill="#f6f3ee" stroke="#cfc6bb" strokeWidth="1.5" />
      {stem('M20 26l4 2M16 33l3 1', '#cfc6bb', 1.6)}
      <path d="M30 18c-3-7-1-12 4-14 3 5 1 10-4 14zM31 18c3-7 8-9 13-6-1 6-7 8-13 6z" fill={LEAF} />
    </>
  ),
  pumpkin: (
    <>
      <ellipse cx="13" cy="28" rx="9" ry="12" fill="#e07a1b" /><ellipse cx="35" cy="28" rx="9" ry="12" fill="#e07a1b" />
      <ellipse cx="24" cy="28" rx="10" ry="14" fill="#f29a35" />
      {stem('M24 15c0-5 1-7 5-8', '#4d7a2c', 4)}
      <path d="M20 21c-1 4-1 9 0 13" stroke="#ffcf8f" strokeWidth="2" strokeLinecap="round" fill="none" />
    </>
  ),
  generic: (
    <>
      <path d="M6 22h36l-4 18c0 2-2 3-4 3H14c-2 0-4-1-4-3z" fill="#c99a5b" />
      <path d="M24 21C15 18 15 8 24 3c9 5 9 15 0 18z" fill={LIGHT_LEAF} />
      {stem('M24 9v12', LEAF, 2)}
      <path d="M8 30h32M17 23l2 19M31 23l-2 19" stroke="#8f6632" strokeWidth="1.8" fill="none" />
    </>
  ),
}

export function VegetableIcon({ name, size = 48 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      {DRAWINGS[name] ?? DRAWINGS.generic}
    </svg>
  )
}
