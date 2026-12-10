const reel = /^https:\/\/www\.instagram\.com\/reel\/[A-Za-z0-9_-]+\/$/;
const profile = /^https:\/\/www\.instagram\.com\/[A-Za-z0-9_.]+\/$/;

export function isReelUrl(value: unknown): value is `https://www.instagram.com/reel/${string}/` {
  return typeof value === 'string' && reel.test(value);
}

export function isInstagramProfile(value: unknown): value is `https://www.instagram.com/${string}/` {
  return typeof value === 'string' && profile.test(value);
}

export function normalizeInstagramUrl(input: string, kind: 'reel' | 'profile') {
  if (!/^https:\/\/(www\.)?instagram\.com\//i.test(input) || /[\\\x00-\x1f]/.test(input)) return null;

  try {
    const url = new URL(input);
    if (url.protocol !== 'https:' || !['instagram.com', 'www.instagram.com'].includes(url.hostname)
      || url.port || url.username || url.password) return null;

    const path = url.pathname.endsWith('/') ? url.pathname : url.pathname + '/';
    const canonical = 'https://www.instagram.com' + path;
    const isValid = kind === 'reel' ? isReelUrl(canonical) : isInstagramProfile(canonical);
    return isValid ? canonical : null;
  } catch {
    return null;
  }
}
