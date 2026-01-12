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

### Requirement 1: Escalation Action Availability
**Objective:** As an agent, I want to escalate any Activity during execution, so that complex or unworkable Activities can be routed to specialized handling.

#### Acceptance Criteria
1. When an agent views an Activity during execution, the Command Center shall display an "Escalate" action option
2. The Command Center shall make the Escalate action available for all Activity types (Damage Reviews, Missing Article Reviews, Customer Messages, 100% Matches, 70-99% Matches)
3. When an agent initiates the Escalate action, the Command Center shall prompt for an optional escalation reason or notes
4. The Command Center shall allow the escalation reason field to contain up to 500 characters
5. When an agent confirms escalation, the Command Center shall execute the escalation and mark the Activity as escalated

### Requirement 2: Escalation Queue Management
**Objective:** As the system, I want to move escalated Activities to a dedicated queue, so that escalated work is separated from primary queues and can be prioritized appropriately.

#### Acceptance Criteria
1. When an Activity is escalated, the Command Center shall immediately move the Activity to the dedicated escalation queue
2. When an Activity is escalated, the Command Center shall remove the Activity from its original queue
3. The Command Center shall ensure that escalated Activities do not appear in their original queue selection after escalation
4. The Command Center shall order the escalation queue by oldest-first based on Activity creation timestamp
5. When an agent selects the escalation queue, the Command Center shall apply the same "Get Next Activity" workflow pattern used for primary queues
6. The Command Center shall allow any authenticated agent to work Activities in the escalation queue without role restrictions

### Requirement 3: Escalation Audit Trail
**Objective:** As the system, I want to record complete escalation events in the audit trail, so that escalation history is permanently tracked for operational analysis.

#### Acceptance Criteria
1. When an Activity is escalated, the Command Center shall create an audit trail entry recording the escalation event
2. The Command Center shall record the escalating agent's user ID in the escalation audit entry
3. The Command Center shall record the escalation timestamp in the audit trail entry
4. If an escalation reason is provided, the Command Center shall record the reason text in the audit trail entry
5. The Command Center shall record the original queue identifier from which the Activity was escalated
6. The Command Center shall ensure escalation audit entries are immutable after creation

### Requirement 4: Escalation Metadata Display
**Objective:** As an agent, I want to view escalation metadata when working an escalated Activity, so that I understand why it was escalated and can work it effectively.

#### Acceptance Criteria
1. When an agent views an escalated Activity's details, the Command Center shall display who escalated the Activity (agent name or ID)
2. When an agent views an escalated Activity's details, the Command Center shall display when the Activity was escalated (timestamp)
3. When an escalation reason exists, the Command Center shall display the escalation reason text in the Activity details
4. The Command Center shall display the original queue from which the Activity was escalated
5. The Command Center shall visually distinguish escalated Activities from non-escalated Activities in the Activity details view

### Requirement 5: Working Escalated Activities
**Objective:** As an agent, I want to work escalated Activities from the escalation queue, so that I can complete escalated work using the normal execution workflow.

#### Acceptance Criteria
1. When an agent selects "Get Next Activity" from the escalation queue, the Command Center shall return the oldest Activity in the escalation queue
2. When an agent locks an escalated Activity, the Command Center shall apply the same locking behavior as primary queue Activities
3. When an agent completes an escalated Activity, the Command Center shall mark the Activity as Completed and remove it from the escalation queue
4. The Command Center shall allow escalated Activities to be completed using the normal completion workflow without special handling
5. If an escalated Activity cannot be completed, the Command Center shall allow the agent to escalate it again (re-escalation)

### Requirement 6: Escalation Queue Selection
**Objective:** As an agent, I want to select the escalation queue from the queue selection interface, so that I can intentionally work escalated Activities.

#### Acceptance Criteria
1. When an agent views the queue selection interface, the Command Center shall display "Escalated Activities" as a selectable queue option
2. The Command Center shall display the current count of pending Activities in the escalation queue
3. When an agent selects the escalation queue, the Command Center shall set the agent's active queue context to the escalation queue
4. While an agent's active queue is the escalation queue, the Command Center shall serve escalated Activities for "Get Next Activity" requests
5. The Command Center shall allow agents to exit the escalation queue and select a different queue at any time

### Requirement 7: Escalation Metrics Tracking
**Objective:** As leadership, I want to track escalation metrics over time, so that I can monitor escalation patterns and operational effectiveness.

#### Acceptance Criteria
1. The Command Center shall maintain a count of total escalations by Activity type
2. The Command Center shall track the time-to-resolution for escalated Activities (escalation timestamp to completion timestamp)
3. When an escalated Activity is completed, the Command Center shall record the resolution time in the Activity's completion data
4. The Command Center shall calculate average, median, and maximum time-to-resolution for escalated Activities
5. The Command Center shall track the current count of pending Activities in the escalation queue for real-time backlog monitoring
6. The Command Center shall track escalation rate (escalations per total Activities completed) by Activity type

### Requirement 8: Escalation as Terminal Outcome
**Objective:** As the system, I want to treat escalation as a terminal outcome equivalent to completion, so that escalation unlocks the agent to proceed to the next Activity without delay.

#### Acceptance Criteria
1. When an Activity is escalated, the Command Center shall unlock the agent's active session
2. When an Activity is escalated, the Command Center shall mark the original queue work as complete for the escalating agent
3. After escalating an Activity, the Command Center shall allow the agent to immediately request the next Activity from their current queue
4. The Command Center shall not block or delay the escalating agent's workflow after escalation is confirmed
5. When an Activity is escalated, the Command Center shall update queue metrics to reflect the Activity removal from the original queue

