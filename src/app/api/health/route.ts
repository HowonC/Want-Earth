import { NextResponse } from 'next/server';

import { getCommunityMetrics, getUsers } from '@/lib/repository';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const users = getUsers();
  const metrics = getCommunityMetrics();

  return NextResponse.json({
    ok: true,
    app: 'want-earth',
    users: users.length,
    metrics,
    timestamp: new Date().toISOString(),
  });
}
