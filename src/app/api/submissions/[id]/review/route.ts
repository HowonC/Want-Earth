import { NextRequest, NextResponse } from 'next/server';
import { getUserById, reviewSubmission } from '@/lib/repository';

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const userId = request.headers.get('x-demo-user-id') ?? 'verifier';
  const user = getUserById(userId);

  const canReview =
    user?.role === 'partner' || user?.role === 'foundation' || user?.role === 'government';

  if (!user || !canReview) {
    return NextResponse.json(
      { error: 'Only partner, foundation, or government stakeholders can review submissions.' },
      { status: 403 },
    );
  }

  const body = await request.json();
  const decision = body.decision === 'rejected' ? 'rejected' : 'approved';

  reviewSubmission({
    submissionId: Number(id),
    verifierId: userId,
    decision,
    rationale: body.rationale || '',
  });

  return NextResponse.json({ ok: true });
}
