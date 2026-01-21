# UX Enhancements: Quick Reference Guide

## 1. Logs: Three-Tier Information Architecture

### Tier 1: Summary View (Default)
- Severity, component, checkpoint, timestamp
- Human-readable message
- Request ID
- "View Details" button

### Tier 2: Expanded View (Inline)
- All Tier 1 + structured fields
- Stack trace (collapsible)
- Flow path visualization
- Related alerts/metrics/traces previews

### Tier 3: Full Context View (Side Panel)
- Complete structured JSON
- Full trace visualization
- Metrics charts
- Related alerts timeline
- Request context

---

## 2. "View More" Standard Patterns

### Pattern A: Inline Expansion
- Small data (< 5 fields)
- Expands inline
- "Show Less" to collapse

### Pattern B: Side Panel
- Medium data (structured, charts)
- 30-40% width panel
- Tabs for different data types
- Resizable, closable

### Pattern C: Focused Detail View
- Extensive data (full trace, analysis)
- Dedicated page
- Breadcrumbs and back button
- Context preserved

---

## 3. Charts Integration by Page

| Page | Charts Shown | Interaction |
|------|-------------|-------------|
| System Flow | Health score trend, component timeline | Click → Filters flow |
| Infrastructure | Availability, latency, error rate trends | Click → Filters components |
| Application | Response time, error rate, throughput | Click → Filters services |
| API Operations | Request volume, status codes, latency | Click → Filters logs |
| Messaging | Queue depth, consumer lag, throughput | Click → Shows related logs |
| Logs | Log volume, severity distribution | Click → Filters log stream |
| Alerts | Alert timeline, incident duration | Click → Shows alert detail |
| SLO/MTTR | Compliance trend, error budget | Click → Shows incidents |

---

## 4. Progressive Disclosure Levels

**Level 1: Summary**
- Health status
- 1-3 key metrics
- Critical alerts count

**Level 2: Details (One Click)**
- Full metrics
- Trend charts
- Related items

**Level 3: Deep Dive (Two Clicks)**
- Complete analysis
- Full trace
- Root cause

---

## 5. Drill-Down Flows

### Flow 1: Alert → Incident → Root Cause
1. Alert summary → 2. Alert detail → 3. Incident investigation → 4. Root cause

### Flow 2: Service → Logs → Trace → Root Cause
1. Service card → 2. Service logs → 3. Trace view → 4. Component analysis

### Flow 3: Flow → Component → Logs → Metrics
1. Flow diagram → 2. Component panel → 3. Component deep dive

---

## 6. Navigation Consistency

**Breadcrumbs:** Always show navigation path
**Back Button:** Always visible, preserves context
**Quick Links:** "View in Flow", "View Logs", "View Metrics" on every view

---

## Implementation Checklist

- [ ] Logs three-tier expansion
- [ ] "View More" standardization
- [ ] Chart integration (all pages)
- [ ] Progressive disclosure patterns
- [ ] Drill-down flows
- [ ] Cross-page navigation
- [ ] Context preservation
- [ ] Chart interactions
