import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import APIObservabilityPage from '@/components/pages/APIObservabilityPage';

export default function APIObservabilityRoute() {
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col ml-64">
        <Header />
        <main className="flex-1 overflow-hidden mt-16">
          <APIObservabilityPage />
        </main>
      </div>
    </div>
  );
}
