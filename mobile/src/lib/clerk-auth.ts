/**

 * Attach Clerk session JWT to backend requests.

 */

export async function getAuthenticatedHeaders(

  getToken: (options?: { template?: string }) => Promise<string | null>,

  options?: { includeJsonContentType?: boolean },

): Promise<Record<string, string>> {

  const token = await getToken();

  const includeJsonContentType = options?.includeJsonContentType ?? true;



  return {

    ...(includeJsonContentType ? { 'Content-Type': 'application/json' } : {}),

    ...(token ? { Authorization: `Bearer ${token}` } : {}),

  };

}


