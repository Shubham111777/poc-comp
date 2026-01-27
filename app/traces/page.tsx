import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import TracesPage from '@/components/pages/TracesPage';

export const dynamic = 'force-dynamic';

export default function TracesRoute() {
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col ml-64">
        <Header />
        <main className="flex-1 overflow-hidden mt-16">
          <TracesPage />
        </main>
      </div>
    </div>
  );
}
