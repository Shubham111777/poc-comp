'use client';

import { useState, useEffect } from 'react';
import { APIInventoryItem } from '@/types/apiObservability';

// Mock data generator
const generateInventory = (): APIInventoryItem[] => {
  const apis = [
    { name: 'User Management API', endpoint: '/api/v1/users', service: 'user-service', owner: 'Team Alpha', runtime: 'Java 17' },
    { name: 'Order Processing API', endpoint: '/api/v1/orders', service: 'order-service', owner: 'Team Beta', runtime: 'Node.js 20' },
    { name: 'Product Catalog API', endpoint: '/api/v1/products', service: 'product-service', owner: 'Team Gamma', runtime: 'Python 3.11' },
    { name: 'Payment Gateway API', endpoint: '/api/v1/payments', service: 'payment-service', owner: 'Team Delta', runtime: 'Java 17' },
    { name: 'Authentication API', endpoint: '/api/v1/auth', service: 'auth-service', owner: 'Team Alpha', runtime: 'Go 1.21' },
    { name: 'Inventory API', endpoint: '/api/v1/inventory', service: 'inventory-service', owner: 'Team Beta', runtime: 'Java 17' },
    { name: 'Notification API', endpoint: '/api/v1/notifications', service: 'notification-service', owner: 'Team Gamma', runtime: 'Node.js 20' },
    { name: 'Reporting API', endpoint: '/api/v1/reports', service: 'reporting-service', owner: 'Team Delta', runtime: 'Python 3.11' },
    { name: 'Analytics API', endpoint: '/api/v1/analytics', service: 'analytics-service', owner: 'Team Alpha', runtime: 'Go 1.21' },
    { name: 'Legacy API v2', endpoint: '/api/v2/legacy', service: 'legacy-service', owner: 'Team Maintenance', runtime: 'Java 8' },
  ];

  return apis.map((api, idx) => {
    const traffic = idx < 8 ? Math.round(10000 + Math.random() * 90000) : Math.round(Math.random() * 100);
    const lastSeen = new Date(Date.now() - (idx * 30 + Math.random() * 60) * 60 * 1000);
    const hasSLA = idx < 7;
    const isNew = idx === 8;
    const isUnused = idx === 9;
    
    let health: 'healthy' | 'degraded' | 'critical';
    if (idx === 0) health = 'critical';
    else if (idx === 1 || idx === 2) health = 'degraded';
    else health = 'healthy';

    return {
      name: api.name,
      endpoint: api.endpoint,
      service: api.service,
      owner: api.owner,
      runtime: api.runtime,
      lastSeen,
      trafficLast24h: traffic,
      slaDefined: hasSLA,
      currentHealth: health,
      isNewlyDiscovered: isNew,
      isUnused,
    };
  });
};

export default function APIListTab() {
  const [inventory, setInventory] = useState<APIInventoryItem[]>([]);
  const [filter, setFilter] = useState<'all' | 'no_sla' | 'new' | 'unused'>('all');

  useEffect(() => {
    setInventory(generateInventory());
  }, []);

  const filteredInventory = inventory.filter(item => {
    switch (filter) {
      case 'no_sla':
        return !item.slaDefined;
      case 'new':
        return item.isNewlyDiscovered;
      case 'unused':
        return item.isUnused;
      default:
        return true;
    }
  });

  const getHealthColor = (status: string) => {
    switch (status) {
      case 'healthy':
        return 'bg-green-100 text-green-800';
      case 'degraded':
        return 'bg-yellow-100 text-yellow-800';
      case 'critical':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="h-full overflow-y-auto p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold mb-2">API Observability - API List</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Inventory and governance. Answer: "What APIs do we have and who owns them?"
        </p>
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        <button
          onClick={() => setFilter('all')}
          className={`px-4 py-2 rounded text-sm ${
            filter === 'all' ? 'bg-blue-600 text-white' : 'bg-gray-200'
          }`}
        >
          All APIs
        </button>
        <button
          onClick={() => setFilter('no_sla')}
          className={`px-4 py-2 rounded text-sm ${
            filter === 'no_sla' ? 'bg-blue-600 text-white' : 'bg-gray-200'
          }`}
        >
          Without SLA
        </button>
        <button
          onClick={() => setFilter('new')}
          className={`px-4 py-2 rounded text-sm ${
            filter === 'new' ? 'bg-blue-600 text-white' : 'bg-gray-200'
          }`}
        >
          Newly Discovered
        </button>
        <button
          onClick={() => setFilter('unused')}
          className={`px-4 py-2 rounded text-sm ${
            filter === 'unused' ? 'bg-blue-600 text-white' : 'bg-gray-200'
          }`}
        >
          Unused
        </button>
      </div>

      {/* API Inventory Table */}
      <div className="bg-white border border-[var(--border-color)] rounded-lg">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-[var(--text-secondary)]">API Name</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-[var(--text-secondary)]">Service</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-[var(--text-secondary)]">Owner</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-[var(--text-secondary)]">Runtime</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-[var(--text-secondary)]">Last Seen</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-[var(--text-secondary)]">Traffic (24h)</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-[var(--text-secondary)]">SLA Defined</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-[var(--text-secondary)]">Health</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-color)]">
              {filteredInventory.map((item, idx) => (
                <tr
                  key={idx}
                  className={`hover:bg-gray-50 ${
                    item.isNewlyDiscovered ? 'bg-blue-50' : ''
                  } ${item.isUnused ? 'bg-gray-50 opacity-60' : ''}`}
                >
                  <td className="px-4 py-3">
                    <div className="font-semibold text-sm">{item.name}</div>
                    <div className="font-mono text-xs text-[var(--text-secondary)]">{item.endpoint}</div>
                    {item.isNewlyDiscovered && (
                      <span className="inline-block mt-1 px-2 py-0.5 bg-blue-100 text-blue-800 rounded text-xs">
                        NEW
                      </span>
                    )}
                    {item.isUnused && (
                      <span className="inline-block mt-1 px-2 py-0.5 bg-gray-200 text-gray-700 rounded text-xs">
                        UNUSED
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-sm">{item.service}</td>
                  <td className="px-4 py-3 text-sm">{item.owner}</td>
                  <td className="px-4 py-3 text-sm font-mono text-xs">{item.runtime}</td>
                  <td className="px-4 py-3 text-sm text-[var(--text-secondary)]">
                    {item.lastSeen.toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-sm font-semibold">
                    {item.trafficLast24h.toLocaleString()}
                  </td>
                  <td className="px-4 py-3">
                    {item.slaDefined ? (
                      <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs font-medium">
                        Yes
                      </span>
                    ) : (
                      <span className="px-2 py-1 bg-red-100 text-red-800 rounded text-xs font-medium">
                        No
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getHealthColor(item.currentHealth)}`}>
                      {item.currentHealth.toUpperCase()}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-4 gap-4">
        <div className="bg-white border border-[var(--border-color)] rounded-lg p-4">
          <div className="text-xs text-[var(--text-secondary)] mb-1">Total APIs</div>
          <div className="text-2xl font-bold">{inventory.length}</div>
        </div>
        <div className="bg-white border border-[var(--border-color)] rounded-lg p-4">
          <div className="text-xs text-[var(--text-secondary)] mb-1">Without SLA</div>
          <div className="text-2xl font-bold text-red-600">
            {inventory.filter(i => !i.slaDefined).length}
          </div>
        </div>
        <div className="bg-white border border-[var(--border-color)] rounded-lg p-4">
          <div className="text-xs text-[var(--text-secondary)] mb-1">Newly Discovered</div>
          <div className="text-2xl font-bold text-blue-600">
            {inventory.filter(i => i.isNewlyDiscovered).length}
          </div>
        </div>
        <div className="bg-white border border-[var(--border-color)] rounded-lg p-4">
          <div className="text-xs text-[var(--text-secondary)] mb-1">Unused</div>
          <div className="text-2xl font-bold text-gray-600">
            {inventory.filter(i => i.isUnused).length}
          </div>
        </div>
      </div>
    </div>
  );
}
