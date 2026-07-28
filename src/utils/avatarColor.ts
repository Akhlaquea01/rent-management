const AVATAR_PALETTE: Array<{ bg: string; fg: string }> = [
  { bg: '#E6F1FB', fg: '#0C447C' }, // blue
  { bg: '#EAF3DE', fg: '#3B6D11' }, // green
  { bg: '#EEEDFE', fg: '#3C3489' }, // purple
  { bg: '#FAECE7', fg: '#712B13' }, // coral
  { bg: '#FBEAF0', fg: '#72243E' }, // pink
  { bg: '#FAEEDA', fg: '#633806' }, // amber
];

function hashString(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    hash = (hash << 5) - hash + input.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function getAvatarColors(name: string): { bg: string; fg: string } {
  const index = hashString(name) % AVATAR_PALETTE.length;
  return AVATAR_PALETTE[index];
}
