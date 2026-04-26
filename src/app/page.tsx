import { WantEarthApp } from '@/components/WantEarthApp';
import { getDashboardBootstrap } from '@/lib/repository';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export default function Home() {
  const bootstrap = getDashboardBootstrap('contributor-verified');

  return (
    <WantEarthApp bootstrap={bootstrap} />
  );
}
