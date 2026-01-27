'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import LineChart from '@/components/charts/LineChart';

const mockQueues = [
  {
    id: 'mq-1',
    name: 'RH AMQ Queue - EAPI',
    type: 'Queue',
    status: 'degraded',
    queueDepth: 12500,
    consumerLag: 450,
    throughput: 0,
    failureRate: 5.2,
    producers: ['EAPI Service'],
    consumers: ['Backend Service 1'],
  },
  {
    id: 'mq-2',
    name: 'RH AMQ Queue - PAPI',
    type: 'Queue',
    status: 'healthy',
    queueDepth: 250,
    consumerLag: 5,
    throughput: 420,
    failureRate: 0.2,
    producers: ['PAPI Service'],
    consumers: ['Backend Service 2'],
  },
  {
    id: 'topic-1',
    name: 'RH AMQ Topic - Events',
    type: 'Topic',
    status: 'healthy',
    queueDepth: 0,
    consumerLag: 0,
    throughput: 850,
    failureRate: 0.1,
    producers: ['SAPI Service', 'Backend Service 2'],
    consumers: ['Event Processor', 'Analytics Service'],
  },
];

export default function MessagingQueuesPage() {
  const router = useRouter();
  const [selectedQueue, setSelectedQueue] = useState<string | null>(null);

  const selectedQueueData = mockQueues.find(q => q.id === selectedQueue);

  const handleViewInFlow = (queueId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    // Map queue IDs to component IDs in flow
    const componentMap: Record<string, string> = {
      'mq-1': 'mq-1',
      'mq-2': 'mq-2',
      'topic-1': 'mq-2', // Use existing queue component
    };
    const componentId = componentMap[queueId] || queueId;
    router.push(`/?component=${componentId}`);
  };

  // Generate trend data for charts
  const generateTrendData = (baseValue: number, variance: number = 0.1) => {
    const now = Date.now();
    const dataPoints = [];
    for (let i = 59; i >= 0; i--) {
      const timestamp = new Date(now - i * 60000);
      const variation = (Math.random() - 0.5) * variance;
      dataPoints.push({
        timestamp,
        value: Math.max(0, baseValue * (1 + variation)),
      });
    }
    return dataPoints;
  };

  const getQueueTrendData = (queue: typeof mockQueues[0]) => {
    return {
      queueDepth: generateTrendData(queue.queueDepth, 0.1),
      consumerLag: generateTrendData(queue.consumerLag, 0.2),
      throughput: generateTrendData(queue.throughput, 0.15),
    };
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy':
        return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300';
      case 'degraded':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300';
      case 'down':
        return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300';
      default:
        return 'bg-[var(--surface)] text-gray-800 dark:bg-gray-800 dark:text-gray-300';
    }
  };

  return (
    <div className="h-full flex">
      {/* Queue List - 60% */}
      <div className="w-[60%] border-r border-[var(--border-color)] overflow-y-auto p-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold mb-2">Messaging & Queues</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Visibility into asynchronous communication health
          </p>
        </div>

        <div className="space-y-4">
          {mockQueues.map((queue) => (
            <div
              key={queue.id}
              onClick={() => setSelectedQueue(queue.id)}
              className={`bg-[var(--surface)] dark:bg-gray-800 border rounded-lg p-4 cursor-pointer transition-all ${
                selectedQueue === queue.id
                  ? 'border-blue-500 ring-2 ring-blue-200 dark:ring-blue-800'
                  : 'border-[var(--border-color)] hover:border-blue-300'
              }`}
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="text-lg font-semibold mb-1">{queue.name}</h3>
                  <div className="flex gap-2">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(queue.status)}`}>
                      {queue.status.toUpperCase()}
                    </span>
                    <span className="px-2 py-1 rounded text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300">
                      {queue.type}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-4">
                <div>
                  <div className="text-xs text-[var(--text-secondary)] mb-1">Queue Depth</div>
                  <div className={`text-lg font-semibold ${queue.queueDepth > 10000 ? 'text-red-600' : 'text-green-600'}`}>
                    {queue.queueDepth.toLocaleString()}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[var(--text-secondary)] mb-1">Consumer Lag</div>
                  <div className={`text-lg font-semibold ${queue.consumerLag > 100 ? 'text-yellow-600' : 'text-green-600'}`}>
                    {queue.consumerLag} msgs
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[var(--text-secondary)] mb-1">Throughput</div>
                  <div className="text-lg font-semibold">{queue.throughput} msgs/s</div>
                </div>
                <div>
                  <div className="text-xs text-[var(--text-secondary)] mb-1">Failure Rate</div>
                  <div className={`text-lg font-semibold ${queue.failureRate > 5 ? 'text-red-600' : 'text-green-600'}`}>
                    {queue.failureRate}%
                  </div>
                </div>
              </div>

              <div className="mt-3 pt-3 border-t border-[var(--border-color)]">
                <button 
                  onClick={(e) => handleViewInFlow(queue.id, e)}
                  className="text-xs text-blue-600 hover:text-blue-700"
                >
                  View in Flow →
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Detail Panel - 40% */}
      <div className="flex-1 overflow-y-auto p-6">
        {selectedQueueData ? (
          <>
            <h2 className="text-xl font-bold mb-4">{selectedQueueData.name}</h2>

            {/* Queue Depth Chart */}
            <div className="mb-6">
              <h3 className="text-sm font-semibold mb-3">Queue Depth Trend</h3>
              <div className="bg-[var(--surface)] dark:bg-gray-800 rounded-lg border border-[var(--border-color)] p-4 overflow-hidden">
                <LineChart
                  data={getQueueTrendData(selectedQueueData).queueDepth}
                  height={180}
                  color={selectedQueueData.queueDepth > 10000 ? '#ef4444' : '#10b981'}
                  title={`${selectedQueueData.name} - Queue Depth`}
                  yAxisLabel="messages"
                />
              </div>
            </div>

            {/* Consumer Lag Chart */}
            <div className="mb-6">
              <h3 className="text-sm font-semibold mb-3">Consumer Lag Trend</h3>
              <div className="bg-[var(--surface)] dark:bg-gray-800 rounded-lg border border-[var(--border-color)] p-4 overflow-hidden">
                <LineChart
                  data={getQueueTrendData(selectedQueueData).consumerLag}
                  height={180}
                  color={selectedQueueData.consumerLag > 100 ? '#f59e0b' : '#10b981'}
                  title={`${selectedQueueData.name} - Consumer Lag`}
                  yAxisLabel="messages"
                />
              </div>
            </div>

            {/* Producer-Consumer Relationships */}
            <div className="mb-6">
              <h3 className="text-sm font-semibold mb-3">Producer-Consumer Relationships</h3>
              <div className="space-y-4">
                <div>
                  <div className="text-xs text-[var(--text-secondary)] mb-2">Producers</div>
                  <div className="space-y-2">
                    {selectedQueueData.producers.map((producer, idx) => (
                      <div key={idx} className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded p-3">
                        <div className="text-sm font-medium">{producer}</div>
                        <div className="text-xs text-[var(--text-secondary)] mt-1">Producing to {selectedQueueData.name}</div>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[var(--text-secondary)] mb-2">Consumers</div>
                  <div className="space-y-2">
                    {selectedQueueData.consumers.map((consumer, idx) => (
                      <div key={idx} className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded p-3">
                        <div className="text-sm font-medium">{consumer}</div>
                        <div className="text-xs text-[var(--text-secondary)] mt-1">Consuming from {selectedQueueData.name}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Message Throughput */}
            <div>
              <h3 className="text-sm font-semibold mb-3">Message Throughput</h3>
              <div className="bg-[var(--surface)] dark:bg-gray-800 rounded-lg border border-[var(--border-color)] p-4 overflow-hidden">
                <LineChart
                  data={getQueueTrendData(selectedQueueData).throughput}
                  height={180}
                  color="#3b82f6"
                  title={`${selectedQueueData.name} - Throughput`}
                  yAxisLabel="msgs/s"
                />
              </div>
            </div>
          </>
        ) : (
          <div className="text-center text-[var(--text-secondary)] mt-20">
            <p>Select a queue or topic to view detailed information</p>
          </div>
        )}
      </div>
    </div>
  );
}
