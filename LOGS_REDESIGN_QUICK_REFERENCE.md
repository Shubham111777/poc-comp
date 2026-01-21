# Logs Redesign: Quick Reference Guide

## Core Concept
**API-First, Failure-Driven Logs Experience**

Start with APIs, not logs. Show failures, hide noise.

---

## User Flow

```
API List (Default)
  ↓ Click "View Error"
Error Summary
  ↓ Click error group
Error Messages
  ↓ Click "View Details"
Error Instances
  ↓ Click "View Raw Logs" (optional)
Raw Logs
```

---

## Default View: API List

**Columns:**
- API Name
- Status (🟢 Healthy / 🟡 Degraded / 🔴 Failed)
- Error Count
- Last Error Timestamp
- Action ("View Error" for failed/degraded)

**Rules:**
- Healthy APIs show no error details
- Only failed/degraded APIs have "View Error" button
- No raw logs visible by default

---

## Error Detail View

**Content:**
1. Error Summary Card
   - Error type, count, timeline
2. Error Timeline Chart
   - Visual error frequency
3. Error Messages (Grouped)
   - Similar errors grouped together
4. Error Instances (Expandable)
   - Individual error occurrences

**Actions:**
- View in Flow
- View Related Logs
- View Trace
- View Related Alerts

---

## Progressive Disclosure

**Level 1:** API List (Default)
**Level 2:** Error Summary (After "View Error")
**Level 3:** Error Messages (After expanding group)
**Level 4:** Error Instances (After "View Details")
**Level 5:** Raw Logs (Optional, explicit action)

---

## Key Differentiators

| Traditional | Our Design |
|------------|------------|
| Raw log stream | API status list |
| All logs shown | Only failures |
| Manual filtering | Automatic highlighting |
| Log parsing | Structured summaries |
| Isolated logs | Correlated context |

---

## Design Principles

1. **Progressive Disclosure** - One level at a time
2. **Failure-Driven** - Healthy systems are quiet
3. **Contextual** - Errors linked to system
4. **Human-Readable** - Clear indicators, not raw text

---

## Success Metrics

- **MTTU:** 30 seconds - 2 minutes (vs 5-15 minutes)
- **Error Discovery:** 100% of critical errors visible
- **User Satisfaction:** Positive feedback
- **Incident Response:** Fast status communication
