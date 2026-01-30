'use client';

import { GuidedWorkflow, InvestigationStep } from '@/types/apiObservability';
import { useRouter } from 'next/navigation';

// Mock data generator
const generateGuidedWorkflow = (): GuidedWorkflow => {
  return {
    problemId: 'prob-001',
    currentStep: 3,
    steps: [
      {
        stepNumber: 1,
        title: 'Check Global API Health Score',
        description: 'Review the Overview section to understand overall system health',
        action: 'Navigate to Overview section',
        completed: true,
        result: 'Health Score: 68 (Critical) - Immediate action required',
        nextSteps: ['Proceed to identify hotspot APIs'],
      },
      {
        stepNumber: 2,
        title: 'Identify Hotspot APIs',
        description: 'Sort the Hotspot Table by Impact to find APIs affecting most users',
        action: 'Open Monitoring section → Sort by Impact',
        completed: true,
        result: 'Top hotspot: /api/v1/checkout with 18.2% traffic impact',
        nextSteps: ['Open Trace / RCA for detailed analysis'],
      },
      {
        stepNumber: 3,
        title: 'Open Trace / RCA',
        description: 'Click on the hotspot API to view detailed trace and root cause analysis',
        action: 'Click "View Trace / RCA" button or navigate to trace page',
        completed: false,
        nextSteps: ['Review execution timeline', 'Check root cause explanation', 'Validate with logs'],
      },
      {
        stepNumber: 4,
        title: 'Review Execution Timeline',
        description: 'Examine the step-by-step execution timeline to identify slow segments',
        action: 'Review Timeline section in Trace / RCA page',
        completed: false,
        nextSteps: ['Identify bottleneck (e.g., DB query taking 800ms)'],
      },
      {
        stepNumber: 5,
        title: 'Check Root Cause Panel',
        description: 'Read the human-readable root cause explanation',
        action: 'Review Root Cause Panel',
        completed: false,
        nextSteps: ['Validate root cause with logs'],
      },
      {
        stepNumber: 6,
        title: 'Validate with Logs',
        description: 'View logs preview (5-10 lines) and click "View Full Logs" if needed',
        action: 'Click "View Full Logs" button in Trace / RCA page',
        completed: false,
        nextSteps: ['Correlate with change intelligence'],
      },
      {
        stepNumber: 7,
        title: 'Correlate with Changes',
        description: 'Check Change Intelligence section for deployments/config changes',
        action: 'Review Change Intelligence section',
        completed: false,
        nextSteps: ['Take remediation action'],
      },
      {
        stepNumber: 8,
        title: 'Take Action',
        description: 'Based on root cause, take appropriate action (rollback, fix, scale, etc.)',
        action: 'Execute remediation (e.g., rollback deployment, increase connection pool)',
        completed: false,
        nextSteps: ['Monitor resolution'],
      },
    ],
    estimatedTimeRemaining: 15,
    recommendations: [
      'Root cause identified: DB lock contention after deployment v3.2.1',
      'Recommended action: Rollback deployment v3.2.1 to v3.2.0',
      'Alternative: Increase database connection pool size if rollback not possible',
      'Monitor for 10 minutes after remediation to confirm resolution',
    ],
  };
};

export default function GuidedWorkflowView() {
  const router = useRouter();
  const workflow = generateGuidedWorkflow();

  return (
    <div className="space-y-6">
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="text-sm font-semibold text-blue-900 mb-2">Guided Investigation Workflow</h3>
        <div className="text-xs text-blue-800 space-y-1">
          <p><strong>Purpose:</strong> Step-by-step workflow to guide engineers through incident investigation.</p>
          <p><strong>Benefits:</strong> Reduces onboarding time, prevents incident fatigue, ensures consistent investigation process.</p>
          <p><strong>Workflow:</strong> Health Score → Hotspot → Trace / RCA → Logs → Changes → Action</p>
        </div>
      </div>

      <div className="bg-white border border-(--border-color) rounded-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-semibold">Investigation Workflow: {workflow.problemId}</h3>
            <p className="text-xs text-(--text-secondary) mt-1">
              Current Step: {workflow.currentStep} of {workflow.steps.length} | 
              Estimated Time Remaining: {workflow.estimatedTimeRemaining} minutes
            </p>
          </div>
        </div>

        {/* Steps */}
        <div className="space-y-4">
          {workflow.steps.map((step, idx) => (
            <div
              key={idx}
              className={`border rounded-lg p-4 ${
                step.completed
                  ? 'bg-green-50 border-green-200'
                  : idx + 1 === workflow.currentStep
                  ? 'bg-blue-50 border-blue-300 ring-2 ring-blue-200'
                  : 'bg-white border-(--border-color)'
              }`}
            >
              <div className="flex items-start gap-4">
                <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                  step.completed
                    ? 'bg-green-600 text-white'
                    : idx + 1 === workflow.currentStep
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 text-gray-600'
                }`}>
                  {step.completed ? '✓' : step.stepNumber}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h4 className="font-semibold">{step.title}</h4>
                    {step.completed && (
                      <span className="px-2 py-0.5 bg-green-100 text-green-800 rounded text-xs">
                        COMPLETED
                      </span>
                    )}
                    {idx + 1 === workflow.currentStep && (
                      <span className="px-2 py-0.5 bg-blue-100 text-blue-800 rounded text-xs">
                        CURRENT STEP
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-(--text-secondary) mb-2">{step.description}</p>
                  <div className="text-xs font-semibold mb-1">Action:</div>
                  <div className="text-xs text-(--text-secondary) mb-3">{step.action}</div>
                  {step.result && (
                    <div className="mt-2 p-2 bg-white border border-green-200 rounded text-xs">
                      <div className="font-semibold text-green-800 mb-1">Result:</div>
                      <div className="text-green-700">{step.result}</div>
                    </div>
                  )}
                  {step.nextSteps && step.nextSteps.length > 0 && (
                    <div className="mt-3">
                      <div className="text-xs font-semibold mb-1">Next Steps:</div>
                      <ul className="list-disc list-inside text-xs text-(--text-secondary)">
                        {step.nextSteps.map((next, nIdx) => (
                          <li key={nIdx}>{next}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Recommendations */}
        {workflow.recommendations.length > 0 && (
          <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <h4 className="text-sm font-semibold text-yellow-900 mb-3">💡 Recommendations</h4>
            <ul className="space-y-2">
              {workflow.recommendations.map((rec, rIdx) => (
                <li key={rIdx} className="text-sm text-yellow-800 flex items-start gap-2">
                  <span>•</span>
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Quick Actions */}
        <div className="mt-6 flex gap-2">
          <button
            onClick={() => router.push('/api-observability')}
            className="px-4 py-2 bg-blue-600 text-white rounded text-sm font-medium hover:bg-blue-700"
          >
            Go to Overview
          </button>
          <button
            onClick={() => router.push('/api-observability/trace?traceId=trace-abc')}
            className="px-4 py-2 bg-gray-200 text-gray-800 rounded text-sm font-medium hover:bg-gray-300"
          >
            Open Trace / RCA
          </button>
          <button
            onClick={() => router.push('/logs?severity=ERROR&timeRange=1h')}
            className="px-4 py-2 bg-gray-200 text-gray-800 rounded text-sm font-medium hover:bg-gray-300"
          >
            View Logs
          </button>
        </div>
      </div>
    </div>
  );
}
