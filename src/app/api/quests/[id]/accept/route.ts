import { NextRequest, NextResponse } from 'next/server';
import { acceptQuest, getQuestById, getUserById } from '@/lib/repository';

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const userId = request.headers.get('x-demo-user-id') ?? 'contributor-verified';
  const user = getUserById(userId);

  if (!user) {
    return NextResponse.json({ error: 'User not found.' }, { status: 404 });
  }

  if (!user.isVerified) {
    return NextResponse.json(
      { error: 'Verified-human status is required for rewardable quests.' },
      { status: 403 },
    );
  }

  const quest = getQuestById(Number(id));

  if (!quest) {
    return NextResponse.json({ error: 'Quest not found.' }, { status: 404 });
  }

  acceptQuest(userId, Number(id));

  return NextResponse.json({ ok: true });
}
