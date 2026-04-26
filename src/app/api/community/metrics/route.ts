import { NextResponse } from 'next/server';
import { getCommunityMetrics } from '@/lib/repository';

export async function GET() {
  return NextResponse.json({ metrics: getCommunityMetrics() });
}
