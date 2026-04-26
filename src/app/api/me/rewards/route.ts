import { NextRequest, NextResponse } from 'next/server';
import { getRewardsForUser } from '@/lib/repository';

export async function GET(request: NextRequest) {
  const userId = request.headers.get('x-demo-user-id') ?? 'contributor-verified';
  return NextResponse.json({ rewards: getRewardsForUser(userId) });
}
