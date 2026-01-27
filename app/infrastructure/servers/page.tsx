import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import ServersPage from '@/components/pages/ServersPage';

export const dynamic = 'force-dynamic';

export default function ServersListPage() {
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col ml-64">
        <Header />
        <main className="flex-1 overflow-hidden mt-16">
          <ServersPage />
        </main>
      </div>
    </div>
  );
}
