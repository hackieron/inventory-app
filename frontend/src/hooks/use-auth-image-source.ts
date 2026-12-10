import { useEffect, useState } from 'react';

import { getToken } from '@/utils/auth';
import { resolveMediaUrl } from '@/utils/media';

/** Image source for private API media: resolves the URL and attaches the bearer token. */
export function useAuthImageSource(url?: string | null) {
  const [token, setToken] = useState<string | null | undefined>(undefined);

  useEffect(() => {
    void getToken().then(setToken);
  }, []);

  const uri = resolveMediaUrl(url);
  if (!uri || token === undefined) return null;
  return { uri, headers: token ? { Authorization: `Bearer ${token}` } : undefined };
}
