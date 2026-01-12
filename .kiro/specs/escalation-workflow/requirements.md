# Requirements Document

## Project Description (Input)
**Feature**: Escalation Workflow - Escalation action and dedicated escalation queue management.

**Context**: Escalation is a terminal outcome for Activities that agents cannot complete due to complexity, insufficient information, or need for specialized handling. When an agent escalates an Activity, it moves to a separate escalation queue where it can be worked by any agent (in MVP). Escalation is treated as a completion state and follows the same "Get Next Activity" pattern as primary queues.

**Key Requirements**:
- Implement "Escalate" action available on any Activity during execution
- Move escalated Activities to dedicated escalation queue
- Remove escalated Activities from original queue
- Record escalation event in audit trail (user, timestamp, reason)
- Create escalation queue accessible via queue selection
- Apply same "Get Next Activity" workflow to escalation queue
- Order escalation queue oldest-first
- Support optional escalation reason/notes from agent
- Display escalation metadata (who escalated, when, why) in Activity details
- Track escalation metrics (count, time to resolution) for dashboard
- Allow escalated Activities to be completed normally once worked
- In MVP, any agent can work escalated Activities (no role restriction)

## Requirements
<!-- Will be generated in /kiro/spec-requirements phase -->

