# Logs & Events Page Redesign
## API-Centric, Failure-Driven Observability Experience

**Designer Role:** Senior Observability UX Designer  
**Date:** 2024  
**Objective:** Transform raw log dumps into an actionable, API-first failure investigation experience

---

## Executive Summary

The current Logs & Events page shows raw log entries by default, creating noise and cognitive overload during incidents. This redesign introduces an **API-first, failure-driven** approach that:

1. **Starts with APIs, not logs** - Users see a summary of all APIs first
2. **Hides errors until needed** - Only failing APIs expose error details
3. **Progressive disclosure** - API List → Error Summary → Error Details → Raw Logs
4. **Reduces MTTU** - Operators understand failures faster without log parsing

**Core Philosophy:** "Show me what's broken, not everything that happened."

---

## 1. DEFAULT VIEW: API LIST (ENTRY POINT)

### Layout Structure

```
┌─────────────────────────────────────────────────────────────────┐
│ Logs & Events                                                    │
│ API-centric failure investigation                                │
├─────────────────────────────────────────────────────────────────┤
│ [Time Range: Last 1 hour ▼] [Filter: All Zones ▼] [Refresh]   │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ API List Table:                                                 │
│ ┌──────────────┬──────────┬──────────┬──────────────┬────────┐│
│ │ API Name     │ Status   │ Errors   │ Last Error   │ Action ││
│ ├──────────────┼──────────┼──────────┼──────────────┼────────┤│
│ │ /api/v1/eapi │ 🔴 Failed│ 45       │ 2 min ago   │ [View] ││
│ │ /api/v1/papi │ 🟢 Healthy│ 0        │ -            │ -      ││
│ │ /api/v1/sapi │ 🟢 Healthy│ 0        │ -            │ -      ││
│ │ /api/v1/users│ 🟡 Degraded│ 3      │ 5 min ago   │ [View] ││
│ └──────────────┴──────────┴──────────┴──────────────┴────────┘│
│                                                                 │
│ Summary: 4 APIs • 1 Failed • 1 Degraded • 2 Healthy            │
└─────────────────────────────────────────────────────────────────┘
```

### API List Table Columns

#### Column 1: API Name
- **Display:** Full API endpoint path (e.g., `/api/v1/eapi/users`)
- **Format:** Monospace font for technical clarity
- **Optional:** Truncate with ellipsis, show full on hover
- **Clickable:** Yes - navigates to API detail view

#### Column 2: Status
- **Visual Indicators:**
  - 🟢 **Healthy** - Green badge, no errors in time range
  - 🟡 **Degraded** - Yellow badge, errors present but not critical
  - 🔴 **Failed** - Red badge, critical errors preventing functionality
- **Status Logic:**
  - Healthy: Error rate < 1% AND no 5xx errors
  - Degraded: Error rate 1-5% OR occasional 5xx errors
  - Failed: Error rate > 5% OR consistent 5xx errors OR service down

#### Column 3: Error Count
- **Display:** Number of errors in selected time range
- **Format:** Bold red text for failed APIs, gray for healthy
- **Tooltip:** "45 errors in last 1 hour"
- **Empty State:** "-" or "0" for healthy APIs

#### Column 4: Last Error Timestamp
- **Display:** Relative time (e.g., "2 min ago", "5 min ago")
- **Format:** Human-readable relative time
- **Empty State:** "-" for healthy APIs
- **Clickable:** Yes - jumps to that error in detail view

#### Column 5: Action
- **Display:**
  - **Failed/Degraded APIs:** "View Error" button (primary style)
  - **Healthy APIs:** "-" or empty
- **Button Style:** Small, inline, blue/primary color
- **Hover State:** Slight highlight, cursor pointer

### Visual Design Principles

**Healthy APIs:**
- Subtle background (light gray or white)
- Minimal visual weight
- No error indicators
- Purpose: "These are working fine, ignore them"

**Failed/Degraded APIs:**
- Slightly highlighted row (light red/yellow tint)
- Bold error count
- Prominent "View Error" button
- Purpose: "These need attention"

### Summary Statistics Bar

**Location:** Below the table or in header
**Content:**
- Total APIs: X
- Failed: Y (red)
- Degraded: Z (yellow)
- Healthy: W (green)

**Purpose:** Quick health overview without scrolling

---

## 2. FAILURE-BASED INTERACTION

### Interaction Rules

**Rule 1: No Automatic Expansion**
- Clicking an API row does NOT automatically show logs
- Users must explicitly click "View Error" button
- This prevents accidental log exposure

**Rule 2: Only Failing APIs Show Errors**
- Healthy APIs have no "View Error" button
- No error details available for healthy APIs
- Reduces noise and cognitive load

**Rule 3: Clear Failure Indication**
- Failed APIs are visually distinct (red badge, highlighted row)
- Error count is prominent and bold
- "View Error" button is clearly visible

### User Mental Model

**Before clicking "View Error":**
- "I see 4 APIs, 1 is failed, 1 is degraded"
- "I know which APIs need attention"
- "I haven't seen any raw logs yet"

**After clicking "View Error":**
- "Now I see what went wrong with this specific API"
- "I can understand the failure without parsing logs"

---

## 3. CLICK "VIEW ERROR" – ERROR DETAIL EXPERIENCE

### Display Pattern Options

**Option A: Inline Expansion (Recommended)**
- Expands below the API row
- Keeps context (API still visible above)
- Easy to collapse
- No navigation required

**Option B: Right-Side Detail Panel**
- Slides in from right (30-40% width)
- API list remains visible on left
- Good for comparing multiple APIs
- Requires panel close action

**Option C: Focused Detail View**
- Navigates to dedicated error detail page
- Full-screen focus on the error
- Best for deep investigation
- Requires back navigation

**Recommendation:** Use **Option A (Inline Expansion)** for quick investigation, with option to navigate to **Option C (Focused View)** for deep dives.

### Error Detail View Content

#### Section 1: Error Summary Card
```
┌─────────────────────────────────────────────────────────┐
│ Error Summary                                            │
├─────────────────────────────────────────────────────────┤
│ Error Type: Database Connection Pool Exhausted          │
│ Occurrences: 45 times in last 1 hour                    │
│ First Seen: 1 hour 23 min ago                            │
│ Last Seen: 2 min ago                                     │
│ Status: 🔴 Critical - Service Unavailable                │
└─────────────────────────────────────────────────────────┘
```

**Information Shown:**
- **Error Type:** Human-readable error category (not raw exception)
- **Occurrences:** Count and time range
- **First/Last Seen:** Timeline context
- **Status:** Criticality indicator

#### Section 2: Error Timeline (Visual)
```
┌─────────────────────────────────────────────────────────┐
│ Error Timeline (Last 1 hour)                            │
│                                                          │
│ [Timeline chart showing error spikes]                   │
│                                                          │
│ Peak: 12 errors at 7:15 PM                              │
└─────────────────────────────────────────────────────────┘
```

**Visualization:**
- Mini timeline chart showing error frequency
- X-axis: Time
- Y-axis: Error count
- Highlights peak error times
- Clickable points to jump to specific errors

#### Section 3: Error Messages (Structured)
```
┌─────────────────────────────────────────────────────────┐
│ Error Messages (45 total)                               │
├─────────────────────────────────────────────────────────┤
│ [Grouped by error type or time window]                  │
│                                                          │
│ • Database connection pool exhausted (32 occurrences)   │
│   Last: 2 min ago                                        │
│   [View Details →]                                       │
│                                                          │
│ • Connection timeout (13 occurrences)                  │
│   Last: 5 min ago                                        │
│   [View Details →]                                       │
└─────────────────────────────────────────────────────────┘
```

**Display Logic:**
- Group similar errors together
- Show count per error type
- Show last occurrence time
- "View Details" expands to show individual error instances

#### Section 4: Error Instance Details (Expandable)
```
┌─────────────────────────────────────────────────────────┐
│ Error Instance #1                                       │
├─────────────────────────────────────────────────────────┤
│ Timestamp: 7:18:53 PM (2 min ago)                       │
│ Request ID: req-abc123                                  │
│ Error Code: DB_CONN_POOL_EXHAUSTED                      │
│                                                          │
│ Message:                                                │
│ "Database connection pool exhausted. Active connections:│
│  100/100. Unable to process request."                   │
│                                                          │
│ [View in Flow →] [View Related Logs →] [View Trace →]  │
└─────────────────────────────────────────────────────────┘
```

**Information Shown:**
- Timestamp (relative and absolute)
- Request ID (clickable to view trace)
- Error code (structured identifier)
- Human-readable message
- Action buttons for deeper investigation

### Progressive Disclosure Within Error Details

**Level 1: Error Summary** (Always visible)
- Error type, count, timeline

**Level 2: Error Messages** (Visible after expansion)
- Grouped error messages
- Counts per error type

**Level 3: Error Instances** (Visible after "View Details")
- Individual error occurrences
- Full error context

**Level 4: Raw Logs** (Optional, explicit action)
- "View Raw Logs" button
- Only shown if user explicitly requests
- Last step in progressive disclosure

---

## 4. ERROR CONTEXT & CORRELATION

### Contextual Links in Error Details

#### "View in Flow" Button
- **Action:** Navigates to System Flow page
- **State:** Highlights the component/node where error occurred
- **Context:** Shows error in architectural context
- **Visual:** Blue link/button, icon: → or 🔗

#### "View Related Logs" Button
- **Action:** Expands to show related log entries
- **Filter:** Logs from same component/time window
- **Context:** Shows logs that led to or followed the error
- **Visual:** Blue link/button

#### "View Trace" Button
- **Action:** Opens trace view for the request
- **Context:** Shows full request path through system
- **Visual:** Blue link/button, icon: 📊

#### "View Related Alerts" Button
- **Action:** Shows alerts triggered by this error
- **Context:** Connects error to alerting system
- **Visual:** Blue link/button, icon: 🚨

### Correlation Indicators

**Visual Design:**
- Small badges/icons next to error messages
- Color-coded by correlation type
- Tooltips on hover explaining correlation

**Example:**
```
Error: Database connection pool exhausted
[🔗 Flow] [📊 Trace] [🚨 2 Alerts] [📋 15 Related Logs]
```

---

## 5. PROGRESSIVE DISCLOSURE RULE

### Disclosure Hierarchy

```
Level 1: API List (Default View)
  ├─ Shows: API name, status, error count
  ├─ Hides: All error details
  └─ Action: Click "View Error" to proceed

Level 2: Error Summary (After "View Error")
  ├─ Shows: Error type, count, timeline
  ├─ Hides: Individual error messages
  └─ Action: Click error group to proceed

Level 3: Error Messages (After expanding error group)
  ├─ Shows: Grouped error messages, counts
  ├─ Hides: Individual error instances
  └─ Action: Click "View Details" to proceed

Level 4: Error Instances (After "View Details")
  ├─ Shows: Individual error occurrences
  ├─ Hides: Raw log entries
  └─ Action: Click "View Raw Logs" to proceed

Level 5: Raw Logs (Optional, explicit)
  ├─ Shows: Full raw log entries
  └─ Purpose: Deep debugging, only when needed
```

### Design Rules

**Rule 1: One Level at a Time**
- Never show more than one level of detail at once
- Each expansion reveals exactly one more level
- Prevents information overload

**Rule 2: Clear Navigation**
- "Back" or "Collapse" button always visible
- Breadcrumb shows current level
- Easy to return to API list

**Rule 3: Visual Hierarchy**
- Each level has distinct visual treatment
- Clear separation between levels
- Consistent spacing and styling

**Rule 4: Optional Deep Dive**
- Raw logs are always optional
- "View Raw Logs" button is secondary/tertiary style
- Not required for most investigations

---

## 6. CONSISTENCY WITH APPLICATION

### "View Error" Pattern Alignment

**Matches "View More" Pattern:**
- Same button style as other "View More" buttons
- Same interaction behavior (expand or panel)
- Same visual language

**Consistent with Alerts:**
- Error details look similar to alert details
- Same color coding (red for critical, yellow for warning)
- Same action buttons ("View in Flow", etc.)

**Consistent with Flow Detail Panel:**
- Error context panel matches flow component panel
- Same navigation patterns
- Same correlation links

### Navigation Consistency

**Breadcrumb Pattern:**
```
Logs & Events > /api/v1/eapi > Error Details > Error Instance
[← Back] [← Back] [← Back]
```

**Back Button:**
- Always visible in detail views
- Returns to previous level
- Preserves context (filters, time range)

**Quick Navigation:**
- "View in Flow" works same as elsewhere
- "View Related Alerts" consistent with alerts page
- Navigation feels seamless across pages

---

## 7. DESIGN QUALITY BAR

### Usability Goals

**Goal 1: Reduce MTTU (Mean Time To Understand)**
- **Before:** User must parse raw logs to find errors
- **After:** User immediately sees which APIs failed
- **Improvement:** 5-10x faster failure identification

**Goal 2: Support Incident Calls**
- **Before:** "Can you check the logs for errors?"
- **After:** "The /api/v1/eapi endpoint is failed, 45 errors in last hour"
- **Improvement:** Clear, actionable status updates

**Goal 3: Non-Expert Friendly**
- **Before:** Requires log parsing expertise
- **After:** Clear status indicators, human-readable messages
- **Improvement:** Product managers, executives can understand status

**Goal 4: Intentional, Not Dump-Based**
- **Before:** Everything is shown, user must filter
- **After:** Only failures are highlighted, healthy APIs fade to background
- **Improvement:** Focused attention on what matters

### Design Principles Applied

**Principle 1: Progressive Disclosure**
- ✅ Information revealed step-by-step
- ✅ No overwhelming data dumps
- ✅ Users control depth of investigation

**Principle 2: Failure-Driven**
- ✅ Healthy systems are quiet
- ✅ Failures are loud and clear
- ✅ Attention directed to problems

**Principle 3: Contextual Correlation**
- ✅ Errors linked to flow, traces, alerts
- ✅ No isolated error messages
- ✅ System-wide understanding

**Principle 4: Human-Readable**
- ✅ Structured error messages
- ✅ Relative timestamps
- ✅ Clear status indicators

---

## 8. COMPARISON TO TRADITIONAL LOG VIEWERS

### Traditional Approach (Grafana, ELK, etc.)

**Default View:**
- Raw log stream
- All logs shown by default
- Requires filtering to find errors
- Time-consuming to understand failures

**User Experience:**
1. Open logs page
2. See thousands of log entries
3. Apply filters to find errors
4. Parse log messages to understand failures
5. Manually correlate errors to APIs/services

**Problems:**
- High cognitive load
- Slow failure identification
- Requires log parsing expertise
- No clear failure summary

### Our Redesigned Approach

**Default View:**
- API list with status
- Only failing APIs highlighted
- Error counts visible
- No raw logs until requested

**User Experience:**
1. Open logs page
2. Immediately see: "1 API failed, 1 degraded"
3. Click "View Error" on failed API
4. See structured error summary
5. Optionally drill down to raw logs

**Advantages:**
- Low cognitive load
- Fast failure identification
- No log parsing required for basic understanding
- Clear failure summary at a glance

### Key Differentiators

| Aspect | Traditional Log Viewer | Our Redesigned Approach |
|--------|----------------------|------------------------|
| **Entry Point** | Raw log stream | API status list |
| **Default View** | All logs | Only failures |
| **Error Discovery** | Manual filtering | Automatic highlighting |
| **Error Understanding** | Log parsing | Structured summaries |
| **Context** | Isolated logs | Correlated to flow/traces |
| **Expertise Required** | High (log parsing) | Low (status indicators) |
| **MTTU** | 5-15 minutes | 30 seconds - 2 minutes |

---

## 9. IMPLEMENTATION CONSIDERATIONS (UI/UX Only)

### Visual Design Specifications

**API List Table:**
- Row height: 48px minimum
- Status badges: 20px diameter, colored circles
- Error count: Bold, red for failures, gray for healthy
- "View Error" button: Small primary button, 32px height

**Error Detail Expansion:**
- Background: Light gray/white, distinct from table
- Padding: 16px all sides
- Border: Top border, 2px, colored by severity
- Animation: Smooth slide-down, 200ms

**Error Summary Card:**
- Background: White/light background
- Border: 1px, colored by severity
- Padding: 16px
- Typography: Clear hierarchy (title, value, description)

**Error Timeline Chart:**
- Height: 80-100px
- Color: Red for errors, gradient for intensity
- Interactive: Hover shows exact values, click jumps to error

### Interaction Specifications

**Hover States:**
- API row: Light background highlight
- "View Error" button: Slight scale/color change
- Error groups: Background highlight

**Click States:**
- API row: No action (only "View Error" button is clickable)
- "View Error" button: Expands error details
- Error group: Expands to show instances
- "View Details": Expands individual error

**Loading States:**
- Skeleton loader for API list
- Spinner for error details loading
- Progressive loading (summary first, then details)

### Responsive Design

**Desktop (> 1024px):**
- Full table with all columns
- Inline expansion for error details
- Side-by-side error summary and timeline

**Tablet (768px - 1024px):**
- Condensed table, some columns hidden
- Stacked error details
- Collapsible sections

**Mobile (< 768px):**
- Card-based layout instead of table
- Full-width error details
- Simplified navigation

---

## 10. USER FLOW DIAGRAM

```
┌─────────────────┐
│ Logs & Events   │
│ Page Load       │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ API List View   │
│ (Default)       │
│                 │
│ • 4 APIs        │
│ • 1 Failed 🔴   │
│ • 1 Degraded 🟡  │
│ • 2 Healthy 🟢  │
└────────┬────────┘
         │
         │ User clicks "View Error"
         ▼
┌─────────────────┐
│ Error Summary   │
│ (Expanded)      │
│                 │
│ • Error Type    │
│ • Count: 45     │
│ • Timeline      │
│ • Error Groups  │
└────────┬────────┘
         │
         │ User clicks error group
         ▼
┌─────────────────┐
│ Error Messages  │
│ (Expanded)       │
│                 │
│ • Grouped errors│
│ • Individual    │
│   instances     │
└────────┬────────┘
         │
         │ User clicks "View Details"
         ▼
┌─────────────────┐
│ Error Instance  │
│ (Expanded)      │
│                 │
│ • Full context  │
│ • Related links │
│ • [View Raw]    │
└────────┬────────┘
         │
         │ User clicks "View Raw Logs" (optional)
         ▼
┌─────────────────┐
│ Raw Logs        │
│ (Deep Dive)     │
│                 │
│ • Full log      │
│   entries       │
└─────────────────┘
```

---

## 11. RATIONALE: WHY THIS DESIGN WORKS

### Problem Solved: Log Noise

**Traditional Problem:**
- Logs show everything: info, debug, warnings, errors
- Users must filter to find failures
- High signal-to-noise ratio
- Slow failure identification

**Our Solution:**
- Start with API status (signal only)
- Hide logs until failures are identified
- Low noise, high signal
- Fast failure identification

### Problem Solved: Cognitive Overload

**Traditional Problem:**
- Thousands of log entries visible
- Requires mental parsing
- Difficult to understand failures
- Overwhelming for non-experts

**Our Solution:**
- Summary view first (APIs, not logs)
- Progressive disclosure (one level at a time)
- Structured error messages
- Clear visual hierarchy

### Problem Solved: Context Loss

**Traditional Problem:**
- Logs are isolated text
- No connection to system architecture
- Difficult to understand impact
- Manual correlation required

**Our Solution:**
- Errors linked to APIs (system context)
- Correlation to flow, traces, alerts
- Impact visualization
- Automatic correlation

### Problem Solved: Incident Response Speed

**Traditional Problem:**
- "What's broken?" requires log analysis
- Slow failure identification
- Difficult to communicate status
- High MTTU

**Our Solution:**
- Immediate failure visibility
- Fast status communication
- Clear failure summaries
- Low MTTU

---

## 12. SUCCESS METRICS (UX Goals)

### Measurable Improvements

**MTTU (Mean Time To Understand):**
- **Before:** 5-15 minutes to identify failures
- **Target:** 30 seconds - 2 minutes
- **Measurement:** Time from page load to failure identification

**Error Discovery Rate:**
- **Before:** Users miss errors in log noise
- **Target:** 100% of critical errors visible immediately
- **Measurement:** Error visibility in API list

**User Satisfaction:**
- **Before:** Frustration with log parsing
- **Target:** Positive feedback on failure visibility
- **Measurement:** User surveys, feedback

**Incident Response Time:**
- **Before:** Slow failure communication
- **Target:** Fast status updates in war rooms
- **Measurement:** Time to communicate failure status

---

## SUMMARY

### Core Innovation

**API-First, Failure-Driven Logs Experience:**
- Start with APIs, not logs
- Show failures, hide noise
- Progressive disclosure
- Contextual correlation

### Key Benefits

1. **Faster Failure Identification** - 5-10x improvement in MTTU
2. **Reduced Cognitive Load** - Summary view, not log dumps
3. **Better Incident Response** - Clear status, fast communication
4. **Non-Expert Friendly** - Status indicators, not log parsing
5. **Contextual Understanding** - Errors linked to system architecture

### Design Principles

- **Progressive Disclosure:** One level at a time
- **Failure-Driven:** Healthy systems are quiet
- **Contextual:** Errors connected to flow, traces, alerts
- **Human-Readable:** Structured messages, clear indicators

This redesign transforms logs from a debugging tool into an **incident investigation interface** that supports real-world operational needs.
