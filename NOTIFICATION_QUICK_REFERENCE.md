# Notification System: Quick Reference

## Notification Components

### 1. Notification Bell (Header)
- 🔔 Bell icon with badge count
- Color-coded badge (Red/Amber/Blue)
- Pulsing animation for critical
- Click → Opens notification panel

### 2. Notification Panel
- Grouped by severity (Critical/Warning/Info)
- Quick actions: View, Acknowledge, Dismiss
- Timestamp relative (2 min ago)
- Click notification → Navigate to context

### 3. Toast Notifications
- Bottom-right corner
- Auto-dismiss (5-10 seconds)
- Stackable
- Color-coded by severity
- Actions: View Flow, Acknowledge, Dismiss

### 4. Browser Push
- Critical alerts only (preference-based)
- Alerts assigned to user
- Team alerts
- SLO breaches

---

## Notification Types

1. **Alert Notifications**
   - New alert triggered
   - Alert severity changed
   - Alert resolved
   - Alert acknowledged

2. **Incident Notifications**
   - New incident
   - Incident escalated
   - Incident resolved
   - Incident assigned

3. **Flow Health Notifications**
   - Flow degraded
   - Flow path failure
   - Flow recovered

4. **SLO Notifications**
   - SLO breach imminent
   - SLO breached
   - Error budget burn

5. **Ownership Notifications**
   - Alert assigned
   - Alert escalated
   - Requires attention

---

## Notification Integration

### System Flow Page
- Real-time component updates
- Flow path color changes
- Alert badges appear/disappear
- Toast notifications

### All Other Pages
- Component/service cards highlight
- Toast notifications
- Badge updates
- Filter: "Show Only New Alerts"

---

## Notification Settings

**Location:** User Menu → Settings → Notifications

**Options:**
- Notification types (Critical/Warning/Info)
- Channels (In-App/Toast/Push/Email/Slack)
- Filtering (Team/Assigned/Flows)
- Quiet hours
- Sound preferences
- Frequency (Real-time/Batched/Summary)

---

## Notification Priority

1. **Critical**: Always shown, no auto-dismiss, sound
2. **Warning**: Auto-dismiss 10s
3. **Degraded**: Auto-dismiss 5s
4. **Info**: Auto-dismiss 3s

---

## Quick Actions

- **View**: Navigate to alert context
- **Acknowledge**: Mark as read
- **Assign**: Assign to team member
- **Escalate**: Escalate priority
- **Dismiss**: Remove notification

---

## Visual Design

**Colors:**
- 🔴 Critical: Red (#ef4444)
- 🟠 Warning: Amber (#f59e0b)
- 🟡 Degraded: Yellow (#eab308)
- 🔵 Info: Blue (#3b82f6)
- ⚪ Resolved: Gray (#9ca3af)

**Animations:**
- Pulse: Critical notifications
- Slide In: Toast notifications
- Fade In: Panel items
- Badge Update: Count changes

---

## External Integrations

- **Slack**: Post alerts to channels
- **PagerDuty**: Create incidents
- **Email**: Digest and critical alerts
- **Mobile**: Push notifications

---

## Implementation Priority

**Phase 1:**
- Notification bell and panel
- Toast notifications
- Basic preferences
- Flow diagram integration

**Phase 2:**
- Browser push
- Notification grouping
- Advanced preferences
- External integrations

**Phase 3:**
- Analytics
- Mobile notifications
- Accessibility
