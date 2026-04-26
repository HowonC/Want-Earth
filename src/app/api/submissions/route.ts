import { NextRequest, NextResponse } from 'next/server';
import { getUserById, submitQuest } from '@/lib/repository';

export async function POST(request: NextRequest) {
  const userId = request.headers.get('x-demo-user-id') ?? 'contributor-verified';
  const user = getUserById(userId);

  if (!user || !user.isVerified) {
    return NextResponse.json(
      { error: 'Only verified users can submit rewardable completions.' },
      { status: 403 },
    );
  }

  const body = await request.json();

  if (!body.questId || !body.evidence) {
    return NextResponse.json(
      { error: 'questId and evidence are required.' },
      { status: 400 },
    );
  }

  try {
    submitQuest({
      userId,
      questId: Number(body.questId),
      evidence: body.evidence,
    });
  } catch {
    return NextResponse.json(
      { error: 'A contributor can only submit once per quest in this MVP.' },
      { status: 409 },
    );
  }

  return NextResponse.json({ ok: true });
}
