import api from '@/middleware/http';

export const probeModuleEndpoint = async (
  method: string,
  url: string,
  payload?: unknown,
): Promise<unknown> => {
  const resolvedUrl = url.replace(':id', '1');
  if (method === 'GET') {
    const res = await api.get(resolvedUrl);
    return res.data;
  }
  const res = await api({ method, url: resolvedUrl, data: payload });
  return res.data;
};
