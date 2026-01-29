import { Suspense } from 'react';
import Sidebar from '@/components/Sidebar';
import Header from '@/components/Header';
import TraceRCAPage from '@/components/pages/TraceRCAPage';

export default function TraceRCARoute() {
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col ml-64">
        <Header />
        <main className="flex-1 overflow-hidden mt-16">
          <Suspense fallback={<div className="flex items-center justify-center h-full">Loading trace...</div>}>
            <TraceRCAPage />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
