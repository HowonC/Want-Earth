import { headers } from 'next/headers';

export async function getRequestDemoUserId() {
  const headerStore = await headers();
  return headerStore.get('x-demo-user-id') ?? 'contributor-verified';
}
