# Requirements Document

## Project Description (Input)
**Feature**: Get Next Activity - Core agent workflow for retrieving, locking, and completing Activities.

**Context**: The "Get Next Activity" action is the primary agent workflow. When invoked, the system selects the next Activity from the agent's current queue based on ordering rules, locks it to that agent, and presents it for execution. The agent then deep-links to NetTracer, completes the work, and marks the Activity as completed or escalated. This workflow eliminates manual task selection and cherry-picking while ensuring work is distributed efficiently.

**Key Requirements**:
- Implement "Get Next Activity" button/action in agent UI
- Retrieve next Activity from selected queue based on ordering rules
- Lock Activity to specific agent (prevent concurrent access)
- Start timing for Activity duration tracking
- Present Activity details including: type, NetTracer record ID, station context, age
- Provide deep-link to NetTracer for execution
- Support completion action (marks Activity complete, releases lock, records duration)
- Support escalation action (moves to escalation queue, releases lock)
- Handle queue exhaustion (notify agent when queue is empty)
- Enable agent to manually exit current queue and select a different one
- Ensure concurrency safety with ≥50 concurrent agents

## Introduction

This specification defines the "Get Next Activity" workflow, which is the primary agent interaction pattern in the Reunitus Command Center. This feature enables agents to retrieve, lock, and execute Activities from their selected queue without manual task selection or cherry-picking. The workflow ensures efficient work distribution, prevents concurrent access conflicts, tracks Activity duration, and provides seamless integration with NetTracer for operational execution.

The Get Next Activity workflow eliminates browsing and decision-making overhead by automatically serving the highest-priority Activity from the agent's current queue based on established ordering rules. It provides comprehensive Activity details including station context, supports completion and escalation actions, and maintains full audit trails for all state transitions.

## Requirements

### Requirement 1: Get Next Activity Action

**Objective:** As a baggage solutions agent, I want to request the next Activity from my selected queue, so that I can begin work without browsing or selecting from available Activities.

#### Acceptance Criteria

1. When an agent clicks the "Get Next Activity" button, the Command Center shall retrieve the highest-priority Activity from the agent's currently selected queue
2. When retrieving the next Activity, the Command Center shall apply queue-specific ordering rules as defined in the Activity Queue specification
3. If the agent's selected queue contains pending Activities, the Command Center shall return the next Activity based on queue ordering
4. If the agent has no active queue selection, the Command Center shall return an error response indicating queue selection is required
5. When the next Activity is retrieved, the Command Center shall transition the Activity state from PENDING to LOCKED
6. When locking an Activity, the Command Center shall atomically assign the Activity to the requesting agent and set lock timestamp

### Requirement 2: Activity Locking and Concurrency

**Objective:** As the Command Center system, I want to lock Activities to specific agents upon retrieval, so that concurrent agents do not receive duplicate work assignments.

#### Acceptance Criteria

1. When an Activity is retrieved via Get Next Activity, the Command Center shall lock the Activity to the requesting agent using an atomic database operation
2. While an Activity is locked to an agent, the Command Center shall exclude that Activity from all queue queries for other agents
3. When locking an Activity, the Command Center shall set lock_expiration_at to 30 minutes from lock timestamp
4. The Command Center shall support at least 50 concurrent agents retrieving Activities simultaneously without race conditions
5. If multiple agents request the next Activity from the same queue simultaneously, the Command Center shall ensure each agent receives a distinct Activity
6. When an Activity lock operation fails, the Command Center shall retry the next available Activity from the queue
7. The Command Center shall use database-level transactions or optimistic locking to prevent duplicate Activity assignment

### Requirement 3: Activity Duration Tracking

**Objective:** As a product owner, I want to track the duration of Activity execution, so that leadership can assess time-to-complete metrics and agent productivity.

#### Acceptance Criteria

1. When an Activity transitions to LOCKED state, the Command Center shall record the lock timestamp as the start of Activity execution
2. When an Activity transitions to COMPLETED state, the Command Center shall record the completion timestamp
3. When an Activity transitions to ESCALATED state, the Command Center shall record the escalation timestamp
4. The Command Center shall calculate Activity duration as the elapsed time between lock timestamp and completion/escalation timestamp
5. The Command Center shall persist Activity duration as a computed or stored value for analytics queries
6. The Command Center shall track duration for all Activity types without exception

### Requirement 4: Activity Details Presentation

**Objective:** As a baggage solutions agent, I want to view comprehensive Activity details when I retrieve the next Activity, so that I have all necessary context before navigating to NetTracer.

#### Acceptance Criteria

1. When presenting an Activity to an agent, the Command Center shall display the Activity type (e.g., Damage Review, Customer Message)
2. When presenting an Activity to an agent, the Command Center shall display the NetTracer record ID
3. When presenting an Activity to an agent, the Command Center shall display the required station code with informational styling
4. When presenting an Activity to an agent, the Command Center shall calculate and display the Activity age (time since creation)
5. When presenting an Activity to an agent, the Command Center shall display the lock expiration time or remaining duration
6. Where an Activity has a match priority score (MATCH_100 or MATCH_70_99 types), the Command Center shall display the match confidence percentage
7. When presenting an Activity, the Command Center shall format all timestamps in a consistent, human-readable format

### Requirement 5: NetTracer Deep-Link Integration

**Objective:** As a baggage solutions agent, I want to navigate directly to the correct NetTracer screen for my assigned Activity, so that I can execute work efficiently without manual record lookup.

#### Acceptance Criteria

1. When an Activity is presented to an agent, the Command Center shall generate a deep-link URL to the corresponding NetTracer record
2. The Command Center shall construct deep-link URLs using environment-specific and customer-specific URL templates
3. When generating deep-links for DAMAGE_REVIEW Activities, the Command Center shall link to the NetTracer damage report screen
4. When generating deep-links for MISSING_ARTICLE_REVIEW Activities, the Command Center shall link to the NetTracer missing article screen
5. When generating deep-links for CUSTOMER_MESSAGE Activities, the Command Center shall link to the NetTracer message center
6. When generating deep-links for MATCH_100 or MATCH_70_99 Activities, the Command Center shall link to the NetTracer match review screen
7. When an agent clicks the deep-link, the Command Center shall open the URL in a new browser tab or window
8. The Command Center shall include the NetTracer record ID and Activity type as parameters in the deep-link URL

### Requirement 6: Complete Activity Action

**Objective:** As a baggage solutions agent, I want to mark an Activity as completed after finishing work in NetTracer, so that the Activity is removed from the queue and marked as resolved.

#### Acceptance Criteria

1. When an agent clicks the "Complete Activity" button, the Command Center shall validate that the Activity is currently locked to that agent
2. When completing an Activity, the Command Center shall transition the Activity state from LOCKED to COMPLETED
3. When an Activity is completed, the Command Center shall record the completion timestamp
4. When an Activity is completed, the Command Center shall release the Activity lock by clearing assigned_agent_id and lock timestamps
5. When an Activity is completed, the Command Center shall calculate and persist the Activity duration
6. When an Activity completion succeeds, the Command Center shall return to the agent's queue view and make the agent ready to retrieve the next Activity
7. If the agent attempts to complete an Activity that is not locked to them, the Command Center shall return an error response with a 403 status code
8. If the agent attempts to complete an Activity that is already completed or escalated, the Command Center shall return an error response indicating invalid state transition
9. The Command Center shall record Activity completion events in the audit log with agent identifier and timestamp

### Requirement 7: Escalate Activity Action

**Objective:** As a baggage solutions agent, I want to escalate an Activity when I cannot complete it, so that the Activity is moved to the Escalation Queue for specialized handling.

#### Acceptance Criteria

1. When an agent clicks the "Escalate Activity" button, the Command Center shall prompt the agent to enter an escalation reason
2. When escalating an Activity, the Command Center shall validate that the Activity is currently locked to that agent
3. When an Activity is escalated, the Command Center shall transition the Activity state from LOCKED to ESCALATED
4. When an Activity is escalated, the Command Center shall record the escalation timestamp and escalation reason
5. When an Activity is escalated, the Command Center shall release the Activity lock by clearing assigned_agent_id and lock timestamps
6. When an Activity is escalated, the Command Center shall move the Activity to the Escalation Queue
7. When an Activity escalation succeeds, the Command Center shall return to the agent's queue view and make the agent ready to retrieve the next Activity
8. The Command Center shall require a non-empty escalation reason before allowing escalation
9. If the agent attempts to escalate an Activity that is not locked to them, the Command Center shall return an error response with a 403 status code
10. The Command Center shall record Activity escalation events in the audit log with agent identifier, timestamp, and reason

### Requirement 8: Queue Exhaustion Notification

**Objective:** As a baggage solutions agent, I want clear notification when my selected queue is empty, so that I can decide whether to wait for new Activities or switch to a different queue.

#### Acceptance Criteria

1. When an agent requests the next Activity from an empty queue, the Command Center shall return a response indicating no Activities are available
2. When displaying a queue exhaustion message, the Command Center shall include the name of the exhausted queue
3. When a queue is exhausted, the Command Center shall display a notification suggesting the agent can wait for new Activities or manually select a different queue
4. When a queue is exhausted, the Command Center shall maintain the agent's current queue selection (no automatic queue switching)
5. While a queue is exhausted, the Command Center shall allow the agent to manually refresh to check for new Activities
6. The Command Center shall display queue exhaustion using informational styling (not error or warning)

### Requirement 9: Manual Queue Exit

**Objective:** As a baggage solutions agent, I want to manually exit my current queue and select a different one, so that I can switch work types without waiting for queue exhaustion.

#### Acceptance Criteria

1. When viewing Activity details or queue status, the Command Center shall provide a "Change Queue" or "Exit Queue" action
2. When an agent clicks the queue exit action, the Command Center shall return the agent to the queue selection view
3. When exiting a queue, the Command Center shall not release any locked Activity assigned to that agent
4. If the agent has a locked Activity when attempting to exit the queue, the Command Center shall prompt the agent to complete or escalate the Activity before queue switching
5. When queue exit is completed, the Command Center shall clear the agent's queue selection in the session
6. When the agent returns to queue selection, the Command Center shall display updated queue counts and health metrics

### Requirement 10: Lock Expiration Handling

**Objective:** As the Command Center system, I want to automatically release expired Activity locks, so that Activities are not permanently blocked by inactive or disconnected agents.

#### Acceptance Criteria

1. When an Activity lock_expiration_at timestamp is exceeded, the Command Center shall automatically transition the Activity state from LOCKED back to PENDING
2. When releasing an expired lock, the Command Center shall clear assigned_agent_id, lock_timestamp, and lock_expiration_at
3. When an expired Activity returns to PENDING state, the Command Center shall make it available in the queue for other agents
4. The Command Center shall process lock expirations within 5 minutes of expiration time
5. The Command Center shall log lock expiration events in the audit log with Activity ID and previous assigned agent
6. If an agent attempts to complete or escalate an Activity with an expired lock, the Command Center shall return an error response indicating the lock has expired

### Requirement 11: Station Context Reminder

**Objective:** As a baggage solutions agent, I want to see the required station for my Activity before navigating to NetTracer, so that I am reminded to ensure correct station context.

#### Acceptance Criteria

1. When presenting an Activity to an agent, the Command Center shall display the required station prominently in Activity details
2. When an agent prepares to navigate to NetTracer via deep-link, the Command Center shall display a reminder message with the required station (e.g., "This Activity requires station: MCO. Please ensure you are in the correct station context in NetTracer.")
3. The Command Center shall use informational styling for station reminders (not warning or error presentation)
4. Where an Activity has no required station, the Command Center shall display "No station requirement" or hide the station reminder
5. The Command Center shall not block or delay deep-link navigation based on station context (informational only in MVP)

### Requirement 12: Get Next Activity API

**Objective:** As a frontend developer, I want a backend API for retrieving the next Activity, so that the agent UI can request and display Activities.

#### Acceptance Criteria

1. The Command Center shall provide a GET endpoint at `/api/activities/next` for retrieving the next Activity
2. When the API receives a request, the Command Center shall authenticate the requesting agent using session or JWT token
3. When the API receives a request, the Command Center shall validate that the agent has an active queue selection
4. If the agent's queue contains pending Activities, the API shall return the next Activity with status code 200
5. If the agent's queue is empty, the API shall return a response with status code 204 (No Content) and a message indicating queue exhaustion
6. If the agent has no queue selection, the API shall return an error response with status code 400 and a message indicating missing queue selection
7. When returning an Activity, the API shall include all Activity attributes: activity_id, nettracer_record_id, activity_type, required_station, created_at, age, priority_score (if applicable), and deep-link URL
8. The Command Center shall return API responses within 1 second under typical load (≤50 concurrent users)

### Requirement 13: Complete Activity API

**Objective:** As a frontend developer, I want a backend API for marking Activities as completed, so that agents can finalize work after execution in NetTracer.

#### Acceptance Criteria

1. The Command Center shall provide a POST endpoint at `/api/activities/:activityId/complete` for completing Activities
2. When the API receives a completion request, the Command Center shall authenticate the requesting agent
3. When the API receives a completion request, the Command Center shall validate that the Activity is locked to the requesting agent
4. If validation succeeds, the API shall transition the Activity to COMPLETED state and return status code 200
5. If the Activity is not locked to the requesting agent, the API shall return an error response with status code 403
6. If the Activity is already completed or escalated, the API shall return an error response with status code 400
7. When an Activity is completed, the API shall return the updated Activity object with completion timestamp and duration
8. The Command Center shall execute Activity completion within a database transaction to ensure atomicity

### Requirement 14: Escalate Activity API

**Objective:** As a frontend developer, I want a backend API for escalating Activities, so that agents can move Activities to the Escalation Queue when they cannot complete them.

#### Acceptance Criteria

1. The Command Center shall provide a POST endpoint at `/api/activities/:activityId/escalate` for escalating Activities
2. When the API receives an escalation request, the Command Center shall require an `escalation_reason` field in the request body
3. When the API receives an escalation request, the Command Center shall authenticate the requesting agent
4. When the API receives an escalation request, the Command Center shall validate that the Activity is locked to the requesting agent
5. If validation succeeds, the API shall transition the Activity to ESCALATED state and return status code 200
6. If the escalation_reason is missing or empty, the API shall return an error response with status code 400
7. If the Activity is not locked to the requesting agent, the API shall return an error response with status code 403
8. When an Activity is escalated, the API shall return the updated Activity object with escalation timestamp and reason
9. The Command Center shall execute Activity escalation within a database transaction to ensure atomicity

### Requirement 15: Concurrency Safety

**Objective:** As a system architect, I want the Get Next Activity workflow to safely handle concurrent access by multiple agents, so that operational throughput is not limited by locking contention.

#### Acceptance Criteria

1. The Command Center shall support at least 50 concurrent agents retrieving Activities simultaneously without data corruption
2. When multiple agents request the next Activity from the same queue concurrently, the Command Center shall ensure each agent receives a unique Activity
3. The Command Center shall use database-level locking mechanisms (e.g., SELECT FOR UPDATE) to prevent race conditions
4. If a lock conflict occurs during Activity retrieval, the Command Center shall retry with the next available Activity in the queue
5. The Command Center shall log concurrency-related errors for monitoring and debugging
6. The Command Center shall execute all Get Next Activity operations within database transactions to ensure consistency

### Requirement 16: Error Handling

**Objective:** As the Command Center system, I want graceful error handling for Get Next Activity operations, so that transient failures do not disrupt agent workflows.

#### Acceptance Criteria

1. If database connectivity fails during Get Next Activity, the Command Center shall return an error response with status code 503 indicating temporary unavailability
2. If an agent's session expires during Activity retrieval, the Command Center shall return an error response with status code 401 requiring re-authentication
3. If an invalid Activity ID is provided to Complete or Escalate endpoints, the Command Center shall return an error response with status code 404
4. When errors occur, the Command Center shall log detailed error information including agent identifier, Activity ID, timestamp, and error message
5. The Command Center shall not expose internal implementation details or database schema in error responses
6. If an Activity state transition fails mid-operation, the Command Center shall roll back all changes to maintain data consistency

### Requirement 17: Audit Trail

**Objective:** As a compliance officer, I want comprehensive audit logging for all Get Next Activity operations, so that Activity lifecycle events can be traced and analyzed.

#### Acceptance Criteria

1. When an Activity is locked via Get Next Activity, the Command Center shall log an audit event with Activity ID, agent identifier, and lock timestamp
2. When an Activity is completed, the Command Center shall log an audit event with Activity ID, agent identifier, completion timestamp, and duration
3. When an Activity is escalated, the Command Center shall log an audit event with Activity ID, agent identifier, escalation timestamp, and reason
4. When an Activity lock expires, the Command Center shall log an audit event with Activity ID and previously assigned agent
5. The Command Center shall persist audit events in a dedicated audit table with fields: event_type, activity_id, agent_id, timestamp, and metadata
6. The Command Center shall ensure audit events are persisted even if Activity operations fail
7. The Command Center shall retain audit events indefinitely for compliance and analysis

### Requirement 18: Performance Requirements

**Objective:** As a product owner, I want the Get Next Activity workflow to execute efficiently, so that agents experience minimal latency when retrieving and acting on Activities.

#### Acceptance Criteria

1. When retrieving the next Activity, the Command Center shall return results within 1 second under typical load (≤50 concurrent users)
2. When completing an Activity, the Command Center shall execute the operation within 500ms under typical load
3. When escalating an Activity, the Command Center shall execute the operation within 500ms under typical load
4. The Command Center shall optimize database queries for Get Next Activity using appropriate indexes on (state, activity_type, created_at) and (state, priority_score)
5. If Get Next Activity operations exceed performance thresholds, the Command Center shall log performance warnings for investigation
6. The Command Center shall support sustained throughput of at least 100 Activity retrievals per minute across all agents

