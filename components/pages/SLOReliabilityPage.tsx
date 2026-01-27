'use client';

import { useState, useMemo } from 'react';
import LineChart from '@/components/charts/LineChart';
import MultiLineChart from '@/components/charts/MultiLineChart';

const mockSLOData = [
  {
    service: 'EAPI Service',
    team: 'EAPI Team',
    slo: 99.9,
    current: 0,
    compliance: 0,
    errorBudget: 100,
    errorBudgetRemaining: 0,
    mttr: 0,
  },
  {
    service: 'PAPI Service',
    team: 'PAPI Team',
    slo: 99.9,
    current: 99.9,
    compliance: 100,
    errorBudget: 100,
    errorBudgetRemaining: 99.9,
    mttr: 15,
  },
  {
    service: 'SAPI Service',
    team: 'SAPI Team',
    slo: 99.9,
    current: 99.95,
    compliance: 100,
    errorBudget: 100,
    errorBudgetRemaining: 100,
    mttr: 12,
  },
  {
    service: 'Backend Service 1',
    team: 'Backend Team',
    slo: 99.5,
    current: 84.5,
    compliance: 85,
    errorBudget: 100,
    errorBudgetRemaining: 15,
    mttr: 45,
  },
];

const mockMTTRData = [
  { team: 'EAPI Team', avgMTTR: 0, incidents: 1 },
  { team: 'PAPI Team', avgMTTR: 15, incidents: 2 },
  { team: 'SAPI Team', avgMTTR: 12, incidents: 1 },
  { team: 'Backend Team', avgMTTR: 45, incidents: 3 },
  { team: 'Infrastructure Team', avgMTTR: 30, incidents: 2 },
];

export default function SLOReliabilityPage() {
  const [selectedView, setSelectedView] = useState<'slo' | 'mttr'>('slo');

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

  // SLO Compliance Trend data
  const sloComplianceTrend = useMemo(() => {
    return mockSLOData.map(service => ({
      name: service.service,
      data: generateTrendData(service.compliance, 0.05),
      color: service.compliance >= 95 ? '#10b981' : service.compliance >= 80 ? '#f59e0b' : '#ef4444',
    }));
  }, []);

  // MTTR Trend data
  const mttrTrend = useMemo(() => {
    return mockMTTRData.map(team => ({
      name: team.team,
      data: generateTrendData(team.avgMTTR, 0.2),
      color: team.avgMTTR <= 15 ? '#10b981' : team.avgMTTR <= 30 ? '#f59e0b' : '#ef4444',
    }));
  }, []);

  return (
    <div className="h-full overflow-y-auto p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-2">SLO / MTTR & Reliability</h1>
        <p className="text-sm text-[var(--text-secondary)] mb-4">
          Reliability insights for SREs and leadership
        </p>

        <div className="flex gap-2">
          <button
            onClick={() => setSelectedView('slo')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              selectedView === 'slo'
                ? 'bg-blue-600 text-white'
                : 'bg-[var(--surface)] dark:bg-gray-800 border border-[var(--border-color)] hover:bg-[var(--surface-elevated)] dark:hover:bg-gray-700'
            }`}
          >
            SLO Compliance
          </button>
          <button
            onClick={() => setSelectedView('mttr')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              selectedView === 'mttr'
                ? 'bg-blue-600 text-white'
                : 'bg-[var(--surface)] dark:bg-gray-800 border border-[var(--border-color)] hover:bg-[var(--surface-elevated)] dark:hover:bg-gray-700'
            }`}
          >
            MTTR Analysis
          </button>
        </div>
      </div>

      {selectedView === 'slo' ? (
        <>
          {/* SLO Summary */}
          <div className="grid grid-cols-4 gap-4 mb-6">
            <div className="bg-[var(--surface)] dark:bg-gray-800 border border-[var(--border-color)] rounded-lg p-4">
              <div className="text-sm text-[var(--text-secondary)] mb-1">Overall Compliance</div>
              <div className="text-2xl font-bold">71.25%</div>
              <div className="text-xs text-yellow-600 mt-1">2 services below SLO</div>
            </div>
            <div className="bg-[var(--surface)] dark:bg-gray-800 border border-[var(--border-color)] rounded-lg p-4">
              <div className="text-sm text-[var(--text-secondary)] mb-1">Services Meeting SLO</div>
              <div className="text-2xl font-bold text-green-600">2</div>
              <div className="text-xs text-[var(--text-secondary)] mt-1">of 4 services</div>
            </div>
            <div className="bg-[var(--surface)] dark:bg-gray-800 border border-[var(--border-color)] rounded-lg p-4">
              <div className="text-sm text-[var(--text-secondary)] mb-1">Error Budget Remaining</div>
              <div className="text-2xl font-bold">53.7%</div>
              <div className="text-xs text-yellow-600 mt-1">Average across services</div>
            </div>
            <div className="bg-[var(--surface)] dark:bg-gray-800 border border-[var(--border-color)] rounded-lg p-4">
              <div className="text-sm text-[var(--text-secondary)] mb-1">At Risk Services</div>
              <div className="text-2xl font-bold text-red-600">2</div>
              <div className="text-xs text-[var(--text-secondary)] mt-1">Below SLO threshold</div>
            </div>
          </div>

          {/* SLO Table */}
          <div className="bg-[var(--surface)] dark:bg-gray-800 border border-[var(--border-color)] rounded-lg overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 dark:bg-gray-900 border-b border-[var(--border-color)]">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-[var(--text-secondary)] uppercase">Service</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-[var(--text-secondary)] uppercase">Team</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-[var(--text-secondary)] uppercase">SLO Target</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-[var(--text-secondary)] uppercase">Current</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-[var(--text-secondary)] uppercase">Compliance</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-[var(--text-secondary)] uppercase">Error Budget</th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-[var(--text-secondary)] uppercase">MTTR</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-color)]">
                {mockSLOData.map((service, idx) => (
                  <tr key={idx} className="hover:bg-[var(--surface-elevated)] dark:hover:bg-gray-900">
                    <td className="px-6 py-4 text-sm font-medium">{service.service}</td>
                    <td className="px-6 py-4 text-sm text-[var(--text-secondary)]">{service.team}</td>
                    <td className="px-6 py-4 text-sm">{service.slo}%</td>
                    <td className={`px-6 py-4 text-sm font-semibold ${
                      service.current >= service.slo ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {service.current}%
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-24 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full ${
                              service.compliance >= 95 ? 'bg-green-500' :
                              service.compliance >= 80 ? 'bg-yellow-500' :
                              'bg-red-500'
                            }`}
                            style={{ width: `${service.compliance}%` }}
                          />
                        </div>
                        <span className="text-sm">{service.compliance}%</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-24 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full ${
                              service.errorBudgetRemaining >= 50 ? 'bg-green-500' :
                              service.errorBudgetRemaining >= 25 ? 'bg-yellow-500' :
                              'bg-red-500'
                            }`}
                            style={{ width: `${service.errorBudgetRemaining}%` }}
                          />
                        </div>
                        <span className="text-sm">{service.errorBudgetRemaining}%</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm">{service.mttr} min</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Reliability Trends */}
          <div className="mt-6 bg-[var(--surface)] dark:bg-gray-800 border border-[var(--border-color)] rounded-lg p-6 overflow-hidden">
            <h2 className="text-lg font-semibold mb-4">Reliability Trends</h2>
            <MultiLineChart
              series={sloComplianceTrend}
              height={250}
              title="SLO Compliance Trend (All Services)"
              yAxisLabel="Compliance %"
            />
          </div>
        </>
      ) : (
        <>
          {/* MTTR Summary */}
          <div className="grid grid-cols-4 gap-4 mb-6">
            <div className="bg-[var(--surface)] dark:bg-gray-800 border border-[var(--border-color)] rounded-lg p-4">
              <div className="text-sm text-[var(--text-secondary)] mb-1">Average MTTR</div>
              <div className="text-2xl font-bold">20.4 min</div>
              <div className="text-xs text-green-600 mt-1">↓ 5.2 min</div>
            </div>
            <div className="bg-[var(--surface)] dark:bg-gray-800 border border-[var(--border-color)] rounded-lg p-4">
              <div className="text-sm text-[var(--text-secondary)] mb-1">Total Incidents</div>
              <div className="text-2xl font-bold">9</div>
              <div className="text-xs text-[var(--text-secondary)] mt-1">Last 30 days</div>
            </div>
            <div className="bg-[var(--surface)] dark:bg-gray-800 border border-[var(--border-color)] rounded-lg p-4">
              <div className="text-sm text-[var(--text-secondary)] mb-1">Best Performing Team</div>
              <div className="text-2xl font-bold text-green-600">SAPI Team</div>
              <div className="text-xs text-[var(--text-secondary)] mt-1">12 min avg</div>
            </div>
            <div className="bg-[var(--surface)] dark:bg-gray-800 border border-[var(--border-color)] rounded-lg p-4">
              <div className="text-sm text-[var(--text-secondary)] mb-1">Needs Improvement</div>
              <div className="text-2xl font-bold text-red-600">Backend Team</div>
              <div className="text-xs text-[var(--text-secondary)] mt-1">45 min avg</div>
            </div>
          </div>

          {/* MTTR by Team */}
          <div className="bg-[var(--surface)] dark:bg-gray-800 border border-[var(--border-color)] rounded-lg overflow-hidden mb-6">
            <div className="p-6 border-b border-[var(--border-color)]">
              <h2 className="text-lg font-semibold">MTTR by Team</h2>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                {mockMTTRData.map((team, idx) => (
                  <div key={idx}>
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <div className="text-sm font-medium">{team.team}</div>
                        <div className="text-xs text-[var(--text-secondary)]">{team.incidents} incidents</div>
                      </div>
                      <div className={`text-lg font-semibold ${
                        team.avgMTTR <= 15 ? 'text-green-600' :
                        team.avgMTTR <= 30 ? 'text-yellow-600' :
                        'text-red-600'
                      }`}>
                        {team.avgMTTR} min
                      </div>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${
                          team.avgMTTR <= 15 ? 'bg-green-500' :
                          team.avgMTTR <= 30 ? 'bg-yellow-500' :
                          'bg-red-500'
                        }`}
                        style={{ width: `${Math.min(100, (team.avgMTTR / 60) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* MTTR Trends */}
          <div className="bg-[var(--surface)] dark:bg-gray-800 border border-[var(--border-color)] rounded-lg p-6 overflow-hidden">
            <h2 className="text-lg font-semibold mb-4">MTTR Trends</h2>
            <MultiLineChart
              series={mttrTrend}
              height={250}
              title="MTTR Trend by Team"
              yAxisLabel="MTTR (minutes)"
            />
          </div>
        </>
      )}
    </div>
  );
}
