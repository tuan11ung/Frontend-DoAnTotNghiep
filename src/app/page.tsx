import { PublicHeader } from '@/src/shared/components/layout/PublicHeader';
import { PublicFooter } from '@/src/shared/components/layout/PublicFooter';
import { HomePage as HomeFeaturePage } from '@/src/features/home/HomePage';
import { HomeWorkspaceRedirect } from '@/src/features/auth/components/HomeWorkspaceRedirect';

export default function HomePage() {
  return (
    <HomeWorkspaceRedirect><div className="min-h-screen flex flex-col bg-white overflow-x-hidden selection:bg-tint-border selection:text-primary">
      <PublicHeader />
      <main className="flex-1 flex flex-col">
        <HomeFeaturePage />
      </main>
      <PublicFooter />
    </div></HomeWorkspaceRedirect>
  );
}
