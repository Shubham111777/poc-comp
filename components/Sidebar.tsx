'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

interface NavItem {
  name: string;
  href: string;
  icon: string;
  children?: NavItem[];
}

const navigation: NavItem[] = [
  { name: 'Overview', href: '/', icon: '📊' },
  { name: 'API Observability', href: '/api-observability', icon: '🔍' },
  {
    name: 'Infrastructure',
    href: '/infrastructure',
    icon: '🖥️',
    children: [
      { name: 'Servers', href: '/infrastructure/servers', icon: '🖥️' },
      { name: 'Kubernetes', href: '/infrastructure/kubernetes', icon: '☸️' },
    ],
  },
  {
    name: 'Operations',
    href: '/operations',
    icon: '⚙️',
    children: [
      { name: 'Incidents', href: '/operations/incidents', icon: '🚨' },
      { name: 'Capacity', href: '/operations/capacity', icon: '📈' },
      { name: 'Changes', href: '/operations/changes', icon: '🔄' },
    ],
  },
  {
    name: 'Administration',
    href: '/administration',
    icon: '⚙️',
    children: [
      { name: 'Groups', href: '/administration/groups', icon: '👥' },
      { name: 'Maintenance', href: '/administration/maintenance', icon: '🔧' },
    ],
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [expanded, setExpanded] = useState<string[]>(['Infrastructure', 'Operations', 'Administration']);

  const toggleExpanded = (name: string) => {
    setExpanded((prev) =>
      prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]
    );
  };

  const isActive = (href: string) => {
    if (href === '/') {
      return pathname === '/';
    }
    return pathname.startsWith(href);
  };

  return (
    <div className="w-64 bg-(--sidebar-bg) border-r border-(--border-color) flex flex-col h-screen fixed left-0 top-0 z-50">
      <div className="p-6 border-b border-(--border-color)">
        <h1 className="text-xl font-bold text-(--foreground-heading)">InfraMonitor</h1>
        <p className="text-xs text-(--text-secondary) mt-1">Enterprise Infrastructure</p>
      </div>
      <nav className="flex-1 overflow-y-auto p-4">
        <ul className="space-y-1">
          {navigation.map((item) => {
            const hasChildren = item.children && item.children.length > 0;
            const isItemActive = isActive(item.href);
            const isExpanded = expanded.includes(item.name);

            return (
              <li key={item.name}>
                <div className="flex items-center">
                  <Link
                    href={item.href}
                    className={`
                      flex-1 flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors
                      ${isItemActive 
                        ? 'bg-blue-600 text-white' 
                        : 'text-gray-300 hover:bg-(--sidebar-hover) hover:text-white'
                      }
                    `}
                  >
                    <span className="text-lg">{item.icon}</span>
                    <span>{item.name}</span>
                  </Link>
                  {hasChildren && (
                    <button
                      onClick={() => toggleExpanded(item.name)}
                      className={`px-2 py-3 text-(--foreground-secondary) hover:text-(--foreground) transition-transform ${
                        isExpanded ? 'rotate-90' : ''
                      }`}
                    >
                      ▶
                    </button>
                  )}
                </div>
                {hasChildren && isExpanded && item.children && (
                  <ul className="ml-4 mt-1 space-y-1 border-l border-(--border-color) pl-4">
                    {item.children.map((child) => {
                      const isChildActive = isActive(child.href);
                      return (
                        <li key={child.name}>
                          <Link
                            href={child.href}
                              className={`
                              flex items-center gap-2 px-3 py-2 rounded text-sm transition-colors
                              ${isChildActive 
                                ? 'text-(--foreground-heading) font-medium' 
                                : 'text-(--foreground-secondary) hover:text-(--foreground)'
                              }
                            `}
                          >
                            <span className="text-sm">{child.icon}</span>
                            <span>{child.name}</span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="p-4 border-t border-(--border-color)">
        <div className="text-xs text-(--text-secondary)">
          <div>Version 1.0.0</div>
          <div className="mt-1">© 2024 InfraMonitor</div>
        </div>
      </div>
    </div>
  );
}
