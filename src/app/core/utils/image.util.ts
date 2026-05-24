/** Normalize variant/product image values from API (string, JSON array, or data URL). */
export function resolveImageUrl(raw: string | null | undefined): string {
  if (!raw || typeof raw !== 'string') {
    return '';
  }

  let value = raw.trim();
  if (!value) {
    return '';
  }

  // Double-encoded JSON from DB, e.g. ["data:image/jpeg;base64,..."]
  if (value.startsWith('[') || value.startsWith('"[')) {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return resolveImageUrl(String(parsed[0]));
      }
      if (typeof parsed === 'string') {
        return resolveImageUrl(parsed);
      }
    } catch {
      /* fall through */
    }
  }

  if (value.startsWith('data:') || value.startsWith('http://') || value.startsWith('https://')) {
    return value;
  }

  if (value.startsWith('/')) {
    return value;
  }

  return value;
}

export function resolveImageList(raw: string | string[] | null | undefined): string[] {
  if (!raw) {
    return [];
  }
  if (Array.isArray(raw)) {
    return raw.map((v) => resolveImageUrl(v)).filter(Boolean);
  }
  const trimmed = raw.trim();
  if (trimmed.startsWith('[')) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed.map((v) => resolveImageUrl(String(v))).filter(Boolean);
      }
    } catch {
      /* fall through */
    }
  }
  const single = resolveImageUrl(trimmed);
  return single ? [single] : [];
}
