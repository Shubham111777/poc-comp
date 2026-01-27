import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import ClusterDetailPage from '@/components/pages/ClusterDetailPage';

export default function ClusterDetailRoute() {
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col ml-64">
        <Header />
        <main className="flex-1 overflow-hidden mt-16">
          <ClusterDetailPage />
        </main>
      </div>
    </div>
  );
}
