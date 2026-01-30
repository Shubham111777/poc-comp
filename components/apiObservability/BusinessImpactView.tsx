'use client';

import { APIBusinessMapping, BusinessCriticality } from '@/types/apiObservability';

// Mock data generator
const generateBusinessMappings = (): APIBusinessMapping[] => {
  return [
    {
      endpoint: '/api/v1/checkout',
      businessFlow: 'checkout',
      criticality: {
        level: 'critical',
        businessFlow: 'checkout',
        revenueImpact: 'high',
        userImpact: 'high',
        description: 'Direct revenue impact. Every failed checkout = lost revenue.',
      },
      trafficVolume: 8500,
      businessImpactScore: 95,
      revenuePerRequest: 125.50,
    },
    {
      endpoint: '/api/v1/payments',
      businessFlow: 'payments',
      criticality: {
        level: 'critical',
        businessFlow: 'payments',
        revenueImpact: 'high',
        userImpact: 'high',
        description: 'Payment processing. Critical for revenue.',
      },
      trafficVolume: 4200,
      businessImpactScore: 98,
      revenuePerRequest: 250.00,
    },
    {
      endpoint: '/api/v1/auth/login',
      businessFlow: 'authentication',
      criticality: {
        level: 'high',
        businessFlow: 'authentication',
        revenueImpact: 'medium',
        userImpact: 'high',
        description: 'User access. Blocks all user activity if down.',
      },
      trafficVolume: 12500,
      businessImpactScore: 85,
    },
    {
      endpoint: '/api/v1/users',
      businessFlow: 'user_management',
      criticality: {
        level: 'medium',
        businessFlow: 'user_management',
        revenueImpact: 'low',
        userImpact: 'medium',
        description: 'User profile management. Important but not blocking.',
      },
      trafficVolume: 18000,
      businessImpactScore: 60,
    },
    {
      endpoint: '/api/v1/health',
      businessFlow: 'monitoring',
      criticality: {
        level: 'low',
        businessFlow: 'monitoring',
        revenueImpact: 'low',
        userImpact: 'low',
        description: 'Health checks. High traffic but no business impact.',
      },
      trafficVolume: 95000,
      businessImpactScore: 10,
    },
  ];
};

export default function BusinessImpactView() {
  const mappings = generateBusinessMappings();

  const getCriticalityColor = (level: string) => {
    switch (level) {
      case 'critical':
        return 'bg-red-600 text-white';
      case 'high':
        return 'bg-orange-600 text-white';
      case 'medium':
        return 'bg-yellow-600 text-white';
      case 'low':
        return 'bg-blue-600 text-white';
      default:
        return 'bg-gray-600 text-white';
    }
  };

  const getImpactScoreColor = (score: number) => {
    if (score >= 80) return 'text-red-600';
    if (score >= 60) return 'text-orange-600';
    if (score >= 40) return 'text-yellow-600';
    return 'text-green-600';
  };

  return (
    <div className="space-y-6">
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="text-sm font-semibold text-blue-900 mb-2">Business Impact vs Traffic Impact</h3>
        <div className="text-xs text-blue-800 space-y-1">
          <p><strong>Traffic Impact:</strong> How many requests are affected (technical metric)</p>
          <p><strong>Business Impact:</strong> How much revenue/users are affected (business metric)</p>
          <p className="mt-2"><strong>Example:</strong> /health has high traffic but low business impact. /checkout has lower traffic but critical business impact.</p>
        </div>
      </div>

      <div className="bg-white border border-(--border-color) rounded-lg">
        <div className="p-4 border-b border-(--border-color)">
          <h3 className="text-lg font-semibold">API Business Impact Mapping</h3>
          <p className="text-xs text-(--text-secondary) mt-1">
            APIs mapped to business flows with criticality and revenue impact
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-(--text-secondary)">API Endpoint</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-(--text-secondary)">Business Flow</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-(--text-secondary)">Criticality</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-(--text-secondary)">Traffic (RPM)</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-(--text-secondary)">Business Impact Score</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-(--text-secondary)">Revenue/Request</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-(--text-secondary)">Impact Type</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-(--border-color)">
              {mappings.map((mapping, idx) => (
                <tr key={idx} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="font-mono text-sm">{mapping.endpoint}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-sm font-medium">{mapping.businessFlow}</div>
                    <div className="text-xs text-(--text-secondary)">{mapping.criticality.description}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getCriticalityColor(mapping.criticality.level)}`}>
                      {mapping.criticality.level.toUpperCase()}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-sm">{mapping.trafficVolume.toLocaleString()}</div>
                  </td>
                  <td className="px-4 py-3">
                    <div className={`text-lg font-semibold ${getImpactScoreColor(mapping.businessImpactScore)}`}>
                      {mapping.businessImpactScore}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-sm">
                      {mapping.revenuePerRequest ? `$${mapping.revenuePerRequest.toFixed(2)}` : 'N/A'}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-xs space-y-1">
                      <div className={`px-2 py-0.5 rounded inline-block ${
                        mapping.criticality.revenueImpact === 'high' ? 'bg-red-100 text-red-800' :
                        mapping.criticality.revenueImpact === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-green-100 text-green-800'
                      }`}>
                        Revenue: {mapping.criticality.revenueImpact}
                      </div>
                      <div className={`px-2 py-0.5 rounded inline-block ml-1 ${
                        mapping.criticality.userImpact === 'high' ? 'bg-red-100 text-red-800' :
                        mapping.criticality.userImpact === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-green-100 text-green-800'
                      }`}>
                        Users: {mapping.criticality.userImpact}
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="p-4 bg-gray-50 border-t border-(--border-color)">
          <div className="text-xs text-(--text-secondary)">
            <strong>Business Impact Score Calculation:</strong> Combines criticality level, revenue impact, user impact, and traffic volume.
            Higher score = higher priority for business continuity.
          </div>
        </div>
      </div>
    </div>
  );
}
