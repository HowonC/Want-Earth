import { NextRequest, NextResponse } from 'next/server';
import { getDashboardBootstrap, getPendingSubmissions } from '@/lib/repository';

export async function GET(request: NextRequest) {
  const userId = request.headers.get('x-demo-user-id') ?? 'contributor-verified';

  if (request.nextUrl.searchParams.get('pending') === '1') {
    return NextResponse.json({ pendingSubmissions: getPendingSubmissions() });
  }

  return NextResponse.json(getDashboardBootstrap(userId));
}
