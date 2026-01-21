'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navigation = [
  { name: 'System Flow', href: '/', icon: '🔀' },
  { name: 'Infrastructure Health', href: '/infrastructure', icon: '🖥️' },
  { name: 'Application Health', href: '/application', icon: '📱' },
  { name: 'API Operations', href: '/api', icon: '🔌' },
  { name: 'Messaging & Queues', href: '/messaging', icon: '📨' },
  { name: 'Logs & Events', href: '/logs', icon: '📋' },
  { name: 'Alerts & Incidents', href: '/alerts', icon: '🚨' },
  { name: 'Dependencies & Topology', href: '/dependencies', icon: '🕸️' },
  { name: 'SLO / MTTR & Reliability', href: '/reliability', icon: '📊' },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <div className="w-64 bg-[var(--sidebar-bg)] border-r border-[var(--border-color)] flex flex-col h-screen fixed left-0 top-0 z-50">
      <div className="p-6 border-b border-[var(--border-color)]">
        <h1 className="text-xl font-bold text-white">FlowMonitor</h1>
        <p className="text-xs text-[var(--text-secondary)] mt-1">Enterprise Monitoring</p>
      </div>
      <nav className="flex-1 overflow-y-auto p-4">
        <ul className="space-y-1">
          {navigation.map((item) => {
            const isActive = pathname === item.href || (item.href === '/' && pathname === '/');
            return (
              <li key={item.name}>
                <Link
                  href={item.href}
                  className={`
                    flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors
                    ${isActive 
                      ? 'bg-blue-600 text-white' 
                      : 'text-gray-300 hover:bg-[var(--sidebar-hover)] hover:text-white'
                    }
                  `}
                >
                  <span className="text-lg">{item.icon}</span>
                  <span>{item.name}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="p-4 border-t border-[var(--border-color)]">
        <div className="text-xs text-[var(--text-secondary)]">
          <div>Version 1.0.0</div>
          <div className="mt-1">© 2024 FlowMonitor</div>
        </div>
      </div>
    </div>
  );
}
