import { useEffect, useMemo, useState } from 'react';

import { getToken } from '@/utils/auth';
import { resolveMediaUrl } from '@/utils/media';

/** Image source for private API media: resolves the URL and attaches the bearer token. */
export function useAuthImageSource(url?: string | null) {
  const [token, setToken] = useState<string | null | undefined>(undefined);

  useEffect(() => {
    void getToken().then(setToken);
  }, []);

  const uri = resolveMediaUrl(url);

  // One object for as long as nothing changed: on the web a new one makes expo-image fetch the picture
  // again and drop the one it is still showing.
  return useMemo(
    () => (!uri || token === undefined ? null : { uri, headers: token ? { Authorization: `Bearer ${token}` } : undefined }),
    [uri, token],
  );
}
