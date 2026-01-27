'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';

// Mock notification data - in real implementation, this would come from APIs
const mockNotifications = [
  {
    id: 'notif-1',
    type: 'critical',
    title: 'EAPI Service Down',
    description: 'Flow: Checkout → Payment',
    owner: 'EAPI Team',
    timestamp: new Date(Date.now() - 7 * 60 * 1000), // 7 minutes ago
    read: false,
    alertId: 'alert-1',
    componentId: 'eapi-cluster', // For navigation to System Flow
  },
  {
    id: 'notif-2',
    type: 'warning',
    title: 'DMZ Firewall Degraded',
    description: 'Flow: External → DMZ',
    owner: 'Security Team',
    timestamp: new Date(Date.now() - 10 * 60 * 1000), // 10 minutes ago
    read: false,
    alertId: 'alert-2',
    componentId: 'fw-1', // For navigation to System Flow
  },
  {
    id: 'notif-3',
    type: 'info',
    title: 'Flow Health Recovered',
    description: 'Checkout Flow: 99.5%',
    owner: 'Platform Team',
    timestamp: new Date(Date.now() - 600000), // 10 minutes ago
    read: true,
    alertId: 'alert-3',
  },
];

export default function NotificationBell() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState(mockNotifications);
  const panelRef = useRef<HTMLDivElement>(null);

  // Close panel when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const unreadCount = notifications.filter(n => !n.read).length;
  const criticalCount = notifications.filter(n => !n.read && n.type === 'critical').length;
  const warningCount = notifications.filter(n => !n.read && n.type === 'warning').length;

  const getBadgeColor = () => {
    if (criticalCount > 0) return 'bg-red-600';
    if (warningCount > 0) return 'bg-amber-500';
    return 'bg-blue-600';
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'critical':
        return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300 border-red-200 dark:border-red-800';
      case 'warning':
        return 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300 border-amber-200 dark:border-amber-800';
      case 'degraded':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300 border-yellow-200 dark:border-yellow-800';
      case 'info':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 border-blue-200 dark:border-blue-800';
      default:
        return 'bg-[var(--surface)] text-gray-800 dark:bg-gray-800 dark:text-gray-300';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'critical':
        return '🔴';
      case 'warning':
        return '🟠';
      case 'degraded':
        return '🟡';
      case 'info':
        return '🔵';
      default:
        return '⚪';
    }
  };

  const formatTimeAgo = (date: Date) => {
    const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
    if (seconds < 60) return `${seconds} sec ago`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes} min ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    const days = Math.floor(hours / 24);
    return `${days} day${days > 1 ? 's' : ''} ago`;
  };

  const handleAcknowledge = (id: string, e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
    }
    setNotifications(notifications.map(n => 
      n.id === id ? { ...n, read: true } : n
    ));
  };

  const handleMarkAllRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
  };

  const handleView = (notif: typeof mockNotifications[0], e: React.MouseEvent) => {
    e.stopPropagation();
    setIsOpen(false); // Close the notification panel
    
    // Navigate to alerts page with the specific alert ID
    if (notif.alertId) {
      router.push(`/alerts?alertId=${notif.alertId}`);
    } else {
      // Fallback: navigate to alerts page
      router.push('/alerts');
    }
  };

  const handleViewAllNotifications = () => {
    setIsOpen(false); // Close the notification panel
    router.push('/alerts');
  };

  const groupedNotifications = {
    critical: notifications.filter(n => n.type === 'critical' && !n.read),
    warning: notifications.filter(n => n.type === 'warning' && !n.read),
    info: notifications.filter(n => n.type === 'info' && !n.read),
    read: notifications.filter(n => n.read),
  };

  return (
    <div className="relative" ref={panelRef}>
      {/* Bell Icon */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-[var(--text-secondary)] hover:text-[var(--foreground)] transition-colors"
        aria-label="Notifications"
      >
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
          />
        </svg>
        
        {/* Badge */}
        {unreadCount > 0 && (
          <span
            className={`absolute top-1 right-1 ${getBadgeColor()} text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center ${
              criticalCount > 0 ? 'animate-pulse' : ''
            }`}
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Notification Panel */}
      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-96 bg-[var(--surface)] dark:bg-gray-800 border border-[var(--border-color)] rounded-lg shadow-xl z-50 max-h-[600px] overflow-hidden flex flex-col">
          {/* Header */}
          <div className="p-4 border-b border-[var(--border-color)] flex items-center justify-between">
            <h3 className="text-lg font-semibold">Notifications</h3>
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllRead}
                className="text-sm text-blue-600 hover:text-blue-700 font-medium"
              >
                Mark all read
              </button>
            )}
          </div>

          {/* Notifications List */}
          <div className="overflow-y-auto flex-1">
            {unreadCount === 0 ? (
              <div className="p-8 text-center text-[var(--text-secondary)]">
                <svg
                  className="w-12 h-12 mx-auto mb-4 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <p>No new notifications</p>
              </div>
            ) : (
              <div className="divide-y divide-[var(--border-color)]">
                {/* Critical Notifications */}
                {groupedNotifications.critical.length > 0 && (
                  <div>
                    <div className="px-4 py-2 bg-red-50 dark:bg-red-900/20 text-sm font-semibold text-red-800 dark:text-red-300">
                      🔴 Critical ({groupedNotifications.critical.length})
                    </div>
                    {groupedNotifications.critical.map((notif) => (
                      <div
                        key={notif.id}
                        className="p-4 hover:bg-[var(--surface-elevated)] dark:hover:bg-gray-900 transition-colors"
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span>{getTypeIcon(notif.type)}</span>
                              <h4 className="font-semibold text-sm">{notif.title}</h4>
                            </div>
                            <p className="text-xs text-[var(--text-secondary)] mb-1">
                              {notif.description}
                            </p>
                            <p className="text-xs text-[var(--text-secondary)]">
                              Owner: {notif.owner}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between mt-3">
                          <span className="text-xs text-[var(--text-secondary)]">
                            {formatTimeAgo(notif.timestamp)}
                          </span>
                          <div className="flex gap-2">
                            <button
                              onClick={(e) => handleAcknowledge(notif.id, e)}
                              className="text-xs px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                            >
                              Acknowledge
                            </button>
                            <button
                              onClick={(e) => handleView(notif, e)}
                              className="text-xs px-3 py-1 border border-[var(--border-color)] rounded hover:bg-[var(--surface-elevated)] dark:hover:bg-gray-700 transition-colors"
                            >
                              View
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Warning Notifications */}
                {groupedNotifications.warning.length > 0 && (
                  <div>
                    <div className="px-4 py-2 bg-amber-50 dark:bg-amber-900/20 text-sm font-semibold text-amber-800 dark:text-amber-300">
                      🟠 Warning ({groupedNotifications.warning.length})
                    </div>
                    {groupedNotifications.warning.map((notif) => (
                      <div
                        key={notif.id}
                        className="p-4 hover:bg-[var(--surface-elevated)] dark:hover:bg-gray-900 transition-colors"
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span>{getTypeIcon(notif.type)}</span>
                              <h4 className="font-semibold text-sm">{notif.title}</h4>
                            </div>
                            <p className="text-xs text-[var(--text-secondary)] mb-1">
                              {notif.description}
                            </p>
                            <p className="text-xs text-[var(--text-secondary)]">
                              Owner: {notif.owner}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between mt-3">
                          <span className="text-xs text-[var(--text-secondary)]">
                            {formatTimeAgo(notif.timestamp)}
                          </span>
                          <div className="flex gap-2">
                            <button
                              onClick={(e) => handleAcknowledge(notif.id, e)}
                              className="text-xs px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                            >
                              Acknowledge
                            </button>
                            <button
                              onClick={(e) => handleView(notif, e)}
                              className="text-xs px-3 py-1 border border-[var(--border-color)] rounded hover:bg-[var(--surface-elevated)] dark:hover:bg-gray-700 transition-colors"
                            >
                              View
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Info Notifications */}
                {groupedNotifications.info.length > 0 && (
                  <div>
                    <div className="px-4 py-2 bg-blue-50 dark:bg-blue-900/20 text-sm font-semibold text-blue-800 dark:text-blue-300">
                      🔵 Info ({groupedNotifications.info.length})
                    </div>
                    {groupedNotifications.info.map((notif) => (
                      <div
                        key={notif.id}
                        className="p-4 hover:bg-[var(--surface-elevated)] dark:hover:bg-gray-900 transition-colors opacity-75"
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span>{getTypeIcon(notif.type)}</span>
                              <h4 className="font-semibold text-sm">{notif.title}</h4>
                            </div>
                            <p className="text-xs text-[var(--text-secondary)] mb-1">
                              {notif.description}
                            </p>
                            <p className="text-xs text-[var(--text-secondary)]">
                              Owner: {notif.owner}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between mt-3">
                          <span className="text-xs text-[var(--text-secondary)]">
                            {formatTimeAgo(notif.timestamp)}
                          </span>
                          <button
                            onClick={(e) => handleView(notif, e)}
                            className="text-xs px-3 py-1 border border-[var(--border-color)] rounded hover:bg-[var(--surface-elevated)] dark:hover:bg-gray-700 transition-colors"
                          >
                            View
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Footer */}
          {unreadCount > 0 && (
            <div className="p-3 border-t border-[var(--border-color)]">
              <button
                onClick={handleViewAllNotifications}
                className="w-full text-sm text-blue-600 hover:text-blue-700 font-medium text-center py-2"
              >
                View All Notifications
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
