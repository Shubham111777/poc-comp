# API Observability Documentation

## Table of Contents
1. [Overview](#overview)
2. [System Architecture](#system-architecture)
3. [Key Concepts](#key-concepts)
4. [Section 1: Overview - Health & Impact](#section-1-overview---health--impact)
5. [Section 2: Monitoring - Debug & Prioritization](#section-2-monitoring---debug--prioritization)
6. [Section 3: API List - Inventory & Governance](#section-3-api-list---inventory--governance)
7. [Section 4: Trace / RCA (TRA) – Root Cause Analysis](#section-4-trace--rca-tra--root-cause-analysis)
8. [Problem-Centric Incident View](#problem-centric-incident-view)
9. [Business Impact & Criticality Mapping](#business-impact--criticality-mapping)
10. [Client / Consumer-Level Analysis](#client--consumer-level-analysis)
11. [Zone / Region Impact Analysis](#zone--region-impact-analysis)
12. [Change Intelligence](#change-intelligence)
13. [Unified Incident Timeline](#unified-incident-timeline)
14. [Alert Deduplication & Noise Reduction](#alert-deduplication--noise-reduction)
15. [API Contract & Schema Awareness](#api-contract--schema-awareness)
16. [API Security Signals](#api-security-signals)
17. [Guided Investigation Workflow](#guided-investigation-workflow)
18. [Auto-Remediation (Future Scope)](#auto-remediation-future-scope)
19. [Metrics Explained](#metrics-explained)
20. [Best Practices](#best-practices)
21. [Troubleshooting Guide](#troubleshooting-guide)
22. [API Reference](#api-reference)

---

## Overview

The API Observability system provides real-time monitoring, health assessment, and inventory management for all APIs in your infrastructure. It answers three critical questions in priority order:

1. **"Are users impacted right now?"** (Overview)
2. **"What is broken and what should I fix first?"** (Monitoring)
3. **"What APIs do we have and who owns them?"** (API List)

### Design Principles

- **Request-Weighted Aggregation**: All metrics are calculated based on individual requests, not servers
- **Percentile-Based Metrics**: Uses P50, P95, P99 instead of averages to show real user experience
- **Real-Time Analysis**: Near real-time updates (5-10 second intervals)
- **Traffic-Weighted Impact**: Prioritizes issues affecting the most traffic
- **Numbers-First UI**: Tables and numbers are primary; charts are minimal and secondary

---

## System Architecture

### Data Flow

```
Request → Instrumentation → Stream Processing → Real-Time Analytics → UI
```

1. **Request Ingestion**: Every API request is instrumented with:
   - Trace ID
   - Timestamp
   - Endpoint
   - HTTP Method
   - Status Code
   - Duration (with percentiles)
   - Service/Server context

2. **Stream Processing**: Requests are processed in real-time streams, not batches
   - Rolling percentile computation
   - Live anomaly detection
   - Impact calculation

3. **Real-Time Analytics (RTA)**:
   - Rolling windows (1 minute, 5 minutes, 1 hour)
   - Baseline learning (time-of-day and day-of-week aware)
   - Anomaly detection
   - Health score calculation

4. **UI Display**: Single page with three prioritized sections

### Data Model

**Atomic Unit: REQUEST**
- Every metric is request-weighted
- Filters apply at request level
- Aggregations preserve request context

**Trace ID Propagation**
- Every request gets a unique trace ID
- Trace ID flows through all services
- Enables correlation across metrics, traces, and logs

---

## Key Concepts

### Request-Weighted Aggregation

Unlike server-first thinking, all metrics are calculated from individual requests:

- **Example**: If Server A handles 1000 requests at 200ms and Server B handles 10 requests at 50ms:
  - Average latency: (200 + 50) / 2 = 125ms ❌ (Wrong - server-weighted)
  - Request-weighted: (1000 × 200 + 10 × 50) / 1010 = 198ms ✅ (Correct)

### Percentiles vs Averages

**Why Percentiles Matter:**
- **Average (Mean)**: Can hide problems. If 99% of requests are fast but 1% are slow, average looks good.
- **P95 (95th Percentile)**: 95% of requests are faster than this value. Shows worst-case for most users.
- **P99 (99th Percentile)**: 99% of requests are faster. Shows extreme outliers.

**Example:**
- Average latency: 50ms
- P95 latency: 200ms
- P99 latency: 500ms

This means while most requests are fast (average 50ms), 5% of users experience 200ms+ latency, and 1% experience 500ms+. **Averages hide this problem.**

### Baseline Comparison

The system learns normal patterns:
- **Time-of-Day Aware**: Knows that 2 AM traffic is different from 2 PM traffic
- **Day-of-Week Aware**: Knows Monday morning is different from Saturday morning
- **Anomaly Detection**: Flags deviations from learned baselines

---

## Section 1: Overview - Health & Impact

**Purpose**: Answer "Are users impacted right now?" in under 10 seconds.

### Global API Health Score (0-100)

**Calculation:**
```
Score = 100 - (SLA_Breaches × 10) - (P95_Deviation × 2) - (Error_Anomaly × 3) - (Impacted_Requests × 2)
```

**Health States:**
- **90-100**: Healthy (Green)
- **70-89**: Degraded (Yellow)
- **0-69**: Critical (Red)

**Factors:**
1. **SLA Breaches**: Number of active SLA violations
2. **P95 Latency Deviation**: How much P95 latency deviates from baseline (%)
3. **Error Rate Anomaly**: How much error rate deviates from baseline (%)
4. **Impacted Requests %**: Percentage of requests experiencing issues

**Interpretation:**
- Score < 70: Immediate action required
- Score 70-89: Monitor closely, investigate root causes
- Score ≥ 90: System operating normally

### Real-Time Impact Summary

**Metrics:**
1. **Requests per Minute**: Total API traffic volume
2. **% Impacted Requests**: Request-weighted percentage of requests with errors or high latency
3. **Error Rate %**: Percentage of requests returning errors (4xx, 5xx)
4. **P95 Latency**: 95th percentile response time in milliseconds

**Color Coding:**
- **Green**: Within normal thresholds
- **Yellow**: Approaching thresholds
- **Red**: Exceeding thresholds

**Thresholds:**
- Impacted Requests: >5% = Red, >2% = Yellow
- Error Rate: >1% = Red, >0.5% = Yellow
- P95 Latency: >200ms = Red, >100ms = Yellow

### SLA / SLO Summary

**SLA Target**: The committed service level (e.g., 99.9% uptime)

**Current Compliance**: Actual performance percentage

**Error Budget Remaining**: 
- Calculated as: `100 - (100 - Compliance) × 10`
- Shows how much "room" you have before SLA breach
- <20% = Critical, 20-50% = Warning, >50% = Healthy

**Active Breach Indicator**:
- Shows when SLA is currently being violated
- Displays breach details: start time, duration, affected endpoints

---

## Section 2: Monitoring - Debug & Prioritization

**Purpose**: Answer "What is broken and what should I fix first?"

### Real-Time Hotspot Table

**Sorting Options:**
1. **By Impact** (Default): Traffic-weighted impact score
2. **By Latency**: P95 latency (highest first)
3. **By Error Rate**: Error percentage (highest first)

**Columns:**
- **API Endpoint**: HTTP method and path
- **Status**: Health status (Healthy/Degraded/Critical)
- **P95 Latency**: 95th percentile latency with P50 and P99 shown below
- **Error Rate %**: Percentage of requests failing
- **Traffic Impact**: Request-weighted impact score (higher = more users affected)
- **Trend**: Up/Down/Flat indicator
- **Baseline Dev**: Deviation from learned baseline for latency and error rate

**How to Use:**
1. Sort by Impact to see what's affecting the most users
2. Click on a row to see dependency breakdown
3. Look for red/yellow status indicators
4. Check baseline deviations for anomalies

### Percentile-Based Metrics

**Why Not Averages:**
- Averages hide tail latency
- P95/P99 show real user experience
- Example: Average 50ms, P95 200ms means 5% of users see 200ms+

**Understanding Percentiles:**
- **P50 (Median)**: Half of requests are faster, half are slower
- **P95**: 95% of requests are faster than this
- **P99**: 99% of requests are faster than this

**When to Worry:**
- P95 > 200ms: Most users experiencing slowness
- P99 > 500ms: Extreme outliers affecting 1% of users
- Large gap between P50 and P95: Inconsistent performance

### Baseline Comparison

**What is a Baseline?**
- Learned normal behavior for each endpoint
- Time-of-day aware (knows 2 AM ≠ 2 PM)
- Day-of-week aware (knows Monday ≠ Saturday)

**Deviation Calculation:**
```
Deviation % = ((Current - Baseline) / Baseline) × 100
```

**Interpretation:**
- **Positive Deviation**: Worse than normal (red flag)
- **Negative Deviation**: Better than normal (good)
- **>20% Deviation**: Significant anomaly

### Error Intelligence

**Grouping:**
Errors are grouped by:
1. **Exception Type**: The class/type of error
2. **Message**: The specific error message
3. **Status Code**: HTTP status code

**Metrics:**
- **Contribution %**: What percentage of total errors this group represents
- **Count**: Number of occurrences
- **Affected Endpoints**: Which endpoints are experiencing this error
- **First/Last Seen**: Timeline of the error

**How to Use:**
1. Focus on highest contribution % errors first
2. Check affected endpoints to understand scope
3. Use first seen time to correlate with deployments/changes

### Dependency Contribution

**Breakdown:**
When you click on an endpoint in the hotspot table, you see:
- **App Processing Time**: Time spent in application code
- **Database Time**: Time spent in database queries
- **External Service Time**: Time spent calling external APIs
- **Queue / Wait Time**: Time spent waiting in queues

**Percentage Calculation:**
Each component shows its percentage of total time.

**How to Use:**
- If Database Time is high → Database optimization needed
- If External Service Time is high → External API is slow
- If Queue Wait Time is high → Backpressure/queuing issues

### Minimal Charts

Only two charts are shown:
1. **P95 Latency Over Time**: Shows latency trends (last 60 minutes)
2. **Error Rate Over Time**: Shows error rate trends (last 60 minutes)

**Why Only Two:**
- Numbers and tables are primary
- Charts are secondary for trend visualization
- Too many charts create cognitive overload

---

## Section 3: API List - Inventory & Governance

**Purpose**: Answer "What APIs do we have and who owns them?"

### Filters

- **All APIs**: Show all APIs
- **Without SLA**: APIs that don't have SLA definitions
- **Newly Discovered**: APIs detected in the last 24 hours
- **Unused**: APIs with no traffic in the last 7 days

### API Inventory Table

**Columns:**
- **API Name**: Human-readable name
- **Service**: Which service owns this API
- **Owner**: Team responsible for this API
- **Runtime**: Programming language and version
- **Last Seen**: When this API last received traffic
- **Traffic (24h)**: Request count in last 24 hours
- **SLA Defined**: Whether SLA is configured (Yes/No)
- **Health**: Current health status

**Badges:**
- **NEW**: Newly discovered API (blue badge)
- **UNUSED**: No recent traffic (gray badge, reduced opacity)

### Summary Statistics

Four key metrics:
1. **Total APIs**: Total number of APIs in inventory
2. **Without SLA**: APIs missing SLA definitions (red)
3. **Newly Discovered**: New APIs detected (blue)
4. **Unused**: APIs with no recent traffic (gray)

---

## Metrics Explained

### Latency Metrics

**P50 (Median Latency)**
- Half of requests are faster, half are slower
- Good for understanding typical performance
- Less sensitive to outliers

**P95 (95th Percentile)**
- 95% of requests are faster than this
- Shows worst-case for most users
- Primary metric for SLA monitoring

**P99 (99th Percentile)**
- 99% of requests are faster than this
- Shows extreme outliers
- Important for high-traffic APIs

**Why Not Average?**
- Average can be misleading
- Example: 99 requests at 10ms, 1 request at 1000ms
  - Average: 19.9ms (looks good)
  - P95: 1000ms (shows the problem)

### Error Metrics

**Error Rate**
- Percentage of requests returning error status codes
- Calculated as: `(Error Requests / Total Requests) × 100`
- Request-weighted, not server-weighted

**Error Types**
- **4xx Errors**: Client errors (bad requests, authentication, etc.)
- **5xx Errors**: Server errors (internal errors, timeouts, etc.)

**Error Contribution**
- Percentage of total errors that this specific error represents
- Helps prioritize which errors to fix first

### Traffic Metrics

**Requests per Minute (RPM)**
- Total API traffic volume
- Helps understand scale

**Traffic Impact**
- Request-weighted impact score
- Calculated as: `Traffic × Error_Rate × Latency_Factor`
- Higher = more users affected

**Traffic (24h)**
- Total requests in last 24 hours
- Used to identify unused APIs

### Health Metrics

**Health Status**
- **Healthy**: All metrics within normal thresholds
- **Degraded**: Some metrics approaching thresholds
- **Critical**: Metrics exceeding thresholds

**Health Score (0-100)**
- Composite score based on multiple factors
- Lower = worse health
- Updated in near real-time

---

## Best Practices

### 1. Monitor Health Score First

Always check the Global API Health Score first:
- < 70: Drop everything and investigate
- 70-89: Monitor closely, plan fixes
- ≥ 90: Continue normal operations

### 2. Sort by Impact, Not Latency

When debugging:
- Sort by **Impact** to see what affects most users
- A slow endpoint with low traffic is less critical than a fast endpoint with high traffic

### 3. Use Percentiles, Not Averages

- Always look at P95 and P99, not just averages
- P95 shows the experience of 95% of users
- Large gap between average and P95 = inconsistent performance

### 4. Check Baseline Deviations

- Positive deviation = worse than normal
- Correlate deviations with deployments/changes
- Time-of-day aware baselines prevent false alarms

### 5. Focus on Error Contribution

- Fix errors with highest contribution % first
- One error type affecting 45% of errors is more critical than 10 different errors each affecting 5%

### 6. Monitor Dependency Breakdown

- If database time is high → optimize queries
- If external service time is high → check external API health
- If queue wait time is high → check for backpressure

### 7. Track SLA Compliance

- Monitor error budget remaining
- <20% error budget = critical
- Active breach = immediate action required

### 8. Maintain API Inventory

- Ensure all APIs have SLA definitions
- Review newly discovered APIs
- Deprecate or remove unused APIs

---

## Troubleshooting Guide

### High Health Score but Users Complaining

**Possible Causes:**
1. P99 latency is high but P95 looks good
2. Errors affecting specific user segments
3. Geographic latency issues not captured

**Actions:**
1. Check P99 latency, not just P95
2. Filter by specific endpoints/users
3. Check geographic distribution

### High Error Rate but No Obvious Errors

**Possible Causes:**
1. 4xx errors (client errors) being counted
2. Errors in low-traffic endpoints
3. Time window too short

**Actions:**
1. Filter error intelligence by status code
2. Check low-traffic endpoints
3. Expand time window

### Baseline Deviation False Positives

**Possible Causes:**
1. Baseline not learned yet (new endpoint)
2. Legitimate traffic pattern change
3. Time-of-day not properly learned

**Actions:**
1. Wait for baseline to learn (usually 7 days)
2. Verify if change is legitimate
3. Manually adjust baseline if needed

### High Latency but Low Error Rate

**Possible Causes:**
1. Slow database queries
2. External API slowness
3. Queue wait times

**Actions:**
1. Check dependency contribution breakdown
2. Investigate database query performance
3. Check external API health

### Low Traffic Impact but High Error Rate

**Possible Causes:**
1. Low-traffic endpoint with errors
2. Errors in non-critical paths
3. Test/development traffic

**Actions:**
1. Check traffic volume for endpoint
2. Verify if endpoint is critical
3. Filter out test/development traffic

---

## API Reference

### Health Score Calculation

```typescript
interface HealthScoreFactors {
  slaBreaches: number;              // Number of active SLA violations
  p95LatencyDeviation: number;       // % deviation from baseline
  errorRateAnomaly: number;          // % deviation from baseline
  impactedRequestsPercent: number;  // % of requests with issues
}

function calculateHealthScore(factors: HealthScoreFactors): number {
  return Math.max(0, Math.min(100, 
    100 - (factors.slaBreaches * 10) 
       - (factors.p95LatencyDeviation * 2)
       - (factors.errorRateAnomaly * 3)
       - (factors.impactedRequestsPercent * 2)
  ));
}
```

### Request-Weighted Aggregation

```typescript
// Example: Calculate average latency across servers
function requestWeightedAverage(requests: Request[]): number {
  const totalTime = requests.reduce((sum, req) => sum + req.duration, 0);
  return totalTime / requests.length;
}

// NOT server-weighted:
// const serverAverages = servers.map(s => s.averageLatency);
// return serverAverages.reduce((a, b) => a + b) / servers.length; // WRONG
```

### Percentile Calculation

```typescript
function calculatePercentile(values: number[], percentile: number): number {
  const sorted = [...values].sort((a, b) => a - b);
  const index = Math.ceil((percentile / 100) * sorted.length) - 1;
  return sorted[index];
}

// Example:
const latencies = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
const p95 = calculatePercentile(latencies, 95); // 95
```

### Baseline Learning

```typescript
interface Baseline {
  hourOfDay: number;      // 0-23
  dayOfWeek: number;     // 0-6 (Sunday-Saturday)
  p95Latency: number;
  errorRate: number;
  sampleCount: number;   // Number of samples used
}

function learnBaseline(requests: Request[], hour: number, dayOfWeek: number): Baseline {
  const filtered = requests.filter(r => 
    r.timestamp.getHours() === hour && 
    r.timestamp.getDay() === dayOfWeek
  );
  
  return {
    hourOfDay: hour,
    dayOfWeek: dayOfWeek,
    p95Latency: calculatePercentile(filtered.map(r => r.duration), 95),
    errorRate: filtered.filter(r => r.statusCode >= 400).length / filtered.length,
    sampleCount: filtered.length
  };
}
```

### Traffic Impact Calculation

```typescript
function calculateTrafficImpact(
  traffic: number,      // Requests per minute
  errorRate: number,     // Error rate percentage
  p95Latency: number    // P95 latency in ms
): number {
  const latencyFactor = p95Latency > 200 ? 2 : p95Latency > 100 ? 1.5 : 1;
  return traffic * (errorRate / 100) * latencyFactor;
}
```

---

## Glossary

- **P50 (Median)**: The value where 50% of requests are faster and 50% are slower
- **P95 (95th Percentile)**: 95% of requests are faster than this value
- **P99 (99th Percentile)**: 99% of requests are faster than this value
- **Request-Weighted**: Aggregations calculated from individual requests, not servers
- **Baseline**: Learned normal behavior for an endpoint, time-of-day and day-of-week aware
- **Traffic Impact**: Request-weighted score indicating how many users are affected
- **Error Budget**: Remaining "room" before SLA breach
- **SLA (Service Level Agreement)**: Committed service level (e.g., 99.9% uptime)
- **SLO (Service Level Objective)**: Internal target (may be stricter than SLA)
- **Trace ID**: Unique identifier for a request that flows through all services
- **Hotspot**: API endpoint with high traffic impact, errors, or latency
- **Anomaly**: Deviation from learned baseline behavior

---

## Additional Resources

- **Trace / RCA Page**: Deep-dive into individual request traces
- **Logs Page**: View full logs filtered by trace ID
- **Alerts Page**: Configure and manage alerts based on API metrics
- **Infrastructure Page**: Server-level metrics and health

---

## Support

For questions or issues:
1. Check this documentation first
2. Review the troubleshooting guide
3. Contact the Platform Engineering team
4. Open a ticket in the issue tracker

---

**Last Updated**: 2024
**Version**: 1.0.0
