'use client';

import { useRouter } from 'next/navigation';
import { RecentChange } from '@/types/infra';

interface RecentChangesProps {
  data: RecentChange[];
}

export default function RecentChanges({ data }: RecentChangesProps) {
  const router = useRouter();

  const getChangeTypeIcon = (type: string) => {
    switch (type) {
      case 'SERVER_RESTART':
        return '🔄';
      case 'CONFIG_CHANGE':
        return '⚙️';
      case 'NODE_DRAIN':
        return '⬇️';
      case 'MAINTENANCE_WINDOW':
        return '🔧';
      default:
        return '📝';
    }
  };

  const getChangeTypeColor = (type: string) => {
    switch (type) {
      case 'SERVER_RESTART':
        return 'bg-blue-900/20 border-blue-800/50';
      case 'CONFIG_CHANGE':
        return 'bg-purple-900/20 border-purple-800/50';
      case 'NODE_DRAIN':
        return 'bg-orange-900/20 border-orange-800/50';
      case 'MAINTENANCE_WINDOW':
        return 'bg-yellow-900/20 border-yellow-800/50';
      default:
        return 'bg-[var(--surface)] border-[var(--border-color)]';
    }
  };

  return (
    <div className="bg-[var(--surface)] border border-[var(--border-color)] rounded-lg p-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-semibold text-[var(--foreground)]">Recent Changes</h2>
          <button
            onClick={(e) => {
              e.stopPropagation();
            }}
            className="text-xs text-[var(--foreground-secondary)] hover:text-[var(--foreground)]"
            title="Recent infrastructure changes including server restarts, config changes, and maintenance windows"
          >
            ℹ️
          </button>
        </div>
        <button
          onClick={() => router.push('/operations/changes')}
          className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
        >
          View All
        </button>
      </div>

      <div className="space-y-3">
        {data.length === 0 ? (
          <div className="text-center py-8 text-[var(--text-secondary)]">No recent changes</div>
        ) : (
          data.map((change) => (
            <div
              key={change.id}
              className={`cursor-pointer p-3 rounded-lg border ${getChangeTypeColor(change.type)} hover:opacity-80 transition-opacity`}
              onClick={() => router.push(`/operations/changes/${change.id}`)}
            >
              <div className="flex items-start gap-2">
                <span className="text-lg">{getChangeTypeIcon(change.type)}</span>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-[var(--foreground)] mb-1">
                    {change.description}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)] flex-wrap">
                    <span>{change.timestamp.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}</span>
                    {change.serverName && (
                      <>
                        <span>•</span>
                        <span>{change.serverName}</span>
                      </>
                    )}
                    {change.clusterName && (
                      <>
                        <span>•</span>
                        <span>{change.clusterName}</span>
                      </>
                    )}
                    <span>•</span>
                    <span className={change.source === 'AUTOMATION' ? 'text-blue-600 dark:text-blue-400' : ''}>
                      {change.changedBy}
                    </span>
                    <span className={`px-1.5 py-0.5 rounded text-xs ${
                      change.source === 'AUTOMATION' 
                        ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300' 
                        : 'bg-[var(--surface)] text-gray-700 dark:text-gray-300'
                    }`}>
                      {change.source}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
