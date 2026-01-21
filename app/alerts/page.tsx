import { Suspense } from 'react';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import AlertsIncidentsPage from '@/components/pages/AlertsIncidentsPage';

export default function AlertsPage() {
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col ml-64">
        <Header />
        <main className="flex-1 overflow-hidden mt-16">
          <Suspense fallback={<div className="flex items-center justify-center h-full">Loading...</div>}>
            <AlertsIncidentsPage />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
