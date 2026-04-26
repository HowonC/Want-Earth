import { NextRequest, NextResponse } from 'next/server';
import { createQuest, getQuestsForUser, getUserById } from '@/lib/repository';

export async function GET(request: NextRequest) {
  const userId = request.headers.get('x-demo-user-id') ?? 'contributor-verified';
  return NextResponse.json({ quests: getQuestsForUser(userId) });
}

export async function POST(request: NextRequest) {
  const userId = request.headers.get('x-demo-user-id') ?? 'organizer';
  const user = getUserById(userId);

  const canCreateMission =
    user?.role === 'partner' || user?.role === 'foundation' || user?.role === 'government';

  if (!user || !canCreateMission) {
    return NextResponse.json(
      { error: 'Only partner, foundation, or government stakeholders can create missions in the MVP.' },
      { status: 403 },
    );
  }

  const body = await request.json();

  if (!body.title || !body.summary) {
    return NextResponse.json(
      { error: 'Title and summary are required.' },
      { status: 400 },
    );
  }

  const questId = createQuest({
    title: body.title,
    summary: body.summary,
    region: body.region || 'Global design / SEA-led proof',
    category: body.category || 'community contribution',
    rewardCredits: Number(body.rewardCredits || 25),
    createdBy: userId,
  });

  return NextResponse.json({ ok: true, questId });
}
