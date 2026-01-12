# Requirements Document

## Project Description (Input)
**Feature**: Activity Queues - Queue system with intelligent ordering rules for all Activity types.

**Context**: The Command Center presents work to agents through distinct, typed queues. Each queue contains Activities of a specific type and enforces ordering rules designed to optimize customer impact and operational efficiency. Agents select one queue and work it sequentially without browsing or cherry-picking. Queue rules include oldest-first for most types, priority for 100% Matches, and match-score ordering for 70-99% Matches.

**Key Requirements**:
- Implement distinct queues for: Damage Reviews, Missing Article Reviews, Customer Messages, 100% Matches, 70-99% Matches
- Enforce queue-specific ordering rules:
  - 100% Matches: always prioritized before 70-99% Matches
  - 70-99% Matches: descending match score order
  - All other queues: oldest-first (by Activity creation/age)
- Support queue count visibility (number of pending Activities per queue)
- Enable agents to select a queue and remain in it until exhausted or manual exit
- Handle concurrent queue access by multiple agents
- Ensure Activities are not visible in multiple queues simultaneously
- Display queue health metrics (counts, oldest Activity age)

## Introduction

This specification defines the Activity Queue system for the Reunitus Command Center. The queue system is the primary mechanism through which agents discover and select work. It replaces manual, station-based task discovery with centralized curation that automatically sequences Activities based on business rules designed to minimize customer impact and maximize operational efficiency.

The Activity Queue system provides distinct, typed queues for each Activity type, enforces intelligent ordering rules, supports concurrent agent access, and provides real-time visibility into queue health and backlog status.

## Requirements

### Requirement 1: Queue Type Definition

**Objective:** As the Command Center system, I want to provide distinct queues for each Activity type, so that agents can focus on specific work categories without cross-queue browsing.

#### Acceptance Criteria

1. The Queue Service shall provide a distinct queue for Damage Review Activities
2. The Queue Service shall provide a distinct queue for Missing Article Review Activities
3. The Queue Service shall provide a distinct queue for Customer Message Activities
4. The Queue Service shall provide a distinct queue for 100% Match Activities
5. The Queue Service shall provide a distinct queue for 70-99% Match Activities
6. When retrieving available queues, the Queue Service shall return the complete list of queue types with their identifying metadata
7. The Queue Service shall ensure each Activity appears in exactly one queue based on its Activity type

### Requirement 2: Queue Ordering Rules - 100% Matches

**Objective:** As the Command Center system, I want to prioritize 100% Match Activities before all 70-99% Match Activities, so that high-confidence matches are processed first.

#### Acceptance Criteria

1. When ordering Activities in the 100% Match queue, the Queue Service shall apply oldest-first ordering by Activity creation timestamp
2. When an agent requests the next Activity across both Match queues, the Queue Service shall return an Activity from the 100% Match queue if any exist
3. While the 100% Match queue contains pending Activities, the Queue Service shall not return Activities from the 70-99% Match queue
4. When both Match queues are exhausted, the Queue Service shall indicate no Activities are available for the Match queue types

### Requirement 3: Queue Ordering Rules - 70-99% Matches

**Objective:** As the Command Center system, I want to order 70-99% Match Activities by descending match score, so that higher-confidence matches are prioritized within this queue.

#### Acceptance Criteria

1. When ordering Activities in the 70-99% Match queue, the Queue Service shall sort Activities by match score in descending order (highest score first)
2. If multiple Activities have identical match scores, the Queue Service shall apply oldest-first ordering as a tiebreaker
3. When an agent requests the next Activity from the 70-99% Match queue, the Queue Service shall return the Activity with the highest match score among pending Activities
4. The Queue Service shall recalculate queue ordering when new Activities are added to the 70-99% Match queue

### Requirement 4: Queue Ordering Rules - All Other Queues

**Objective:** As the Command Center system, I want to order non-Match queue Activities by oldest-first, so that Activities with the greatest age (highest customer impact) are processed first.

#### Acceptance Criteria

1. When ordering Activities in the Damage Review queue, the Queue Service shall sort Activities by creation timestamp in ascending order (oldest first)
2. When ordering Activities in the Missing Article Review queue, the Queue Service shall sort Activities by creation timestamp in ascending order (oldest first)
3. When ordering Activities in the Customer Message queue, the Queue Service shall sort Activities by creation timestamp in ascending order (oldest first)
4. When an agent requests the next Activity from any non-Match queue, the Queue Service shall return the Activity with the oldest creation timestamp
5. The Queue Service shall recalculate queue ordering when new Activities are added to any non-Match queue

### Requirement 5: Queue Selection and Agent Session

**Objective:** As an agent, I want to select a specific queue and remain working within it, so that I can focus on one Activity type without distraction or context switching.

#### Acceptance Criteria

1. When an agent selects a queue, the Agent Session Service shall record the selected queue type in the agent's session
2. While an agent has an active queue selection, the Agent Session Service shall maintain that selection until explicit queue change or session end
3. When an agent requests the next Activity, the Queue Service shall return Activities only from the agent's currently selected queue
4. When an agent changes queue selection, the Agent Session Service shall update the session with the new queue type
5. When an agent ends their session, the Agent Session Service shall clear the queue selection
6. The Agent Session Service shall not automatically switch queues when the current queue is exhausted

### Requirement 6: Queue Count Visibility

**Objective:** As an agent or leader, I want to view the count of pending Activities in each queue, so that I can understand workload distribution and backlog status.

#### Acceptance Criteria

1. When requesting queue metadata, the Queue Service shall return the count of pending (unlocked, incomplete) Activities for each queue type
2. The Queue Service shall exclude locked Activities from queue counts
3. The Queue Service shall exclude completed Activities from queue counts
4. The Queue Service shall exclude escalated Activities from queue counts (they appear in separate Escalation queue)
5. When a queue has zero pending Activities, the Queue Service shall return a count of zero
6. The Queue Service shall update queue counts in real-time as Activities are locked, completed, or added

### Requirement 7: Queue Health Metrics

**Objective:** As a leader, I want to view queue health metrics including oldest Activity age, so that I can assess customer impact and operational urgency.

#### Acceptance Criteria

1. When requesting queue health metrics, the Queue Service shall return the age of the oldest pending Activity for each queue
2. The Queue Service shall calculate Activity age as the duration between Activity creation timestamp and current timestamp
3. If a queue has no pending Activities, the Queue Service shall return null or zero for oldest Activity age
4. When requesting queue health metrics, the Queue Service shall return the total count of pending Activities per queue
5. The Queue Service shall compute queue health metrics from current data without caching delays exceeding 30 seconds

### Requirement 8: Concurrent Queue Access

**Objective:** As the Command Center system, I want to support multiple agents accessing the same queue concurrently, so that operational throughput is not constrained by queue locking.

#### Acceptance Criteria

1. When multiple agents select the same queue, the Queue Service shall allow all agents to retrieve Activities from that queue
2. When an agent retrieves the next Activity from a queue, the Queue Service shall lock that Activity to prevent duplicate assignment
3. While an Activity is locked by one agent, the Queue Service shall exclude that Activity from queue results for other agents
4. When an agent completes or escalates an Activity, the Queue Service shall remove the lock and exclude the Activity from the queue
5. If an Activity lock expires without completion, the Queue Service shall return the Activity to the queue and make it available for other agents

### Requirement 9: Activity Queue Uniqueness

**Objective:** As the Command Center system, I want to ensure Activities appear in exactly one queue, so that agents do not encounter duplicate work assignments.

#### Acceptance Criteria

1. The Queue Service shall map each Activity to exactly one queue based on the Activity's type attribute
2. When an Activity is locked, the Queue Service shall exclude it from all queue results
3. When an Activity is completed, the Queue Service shall exclude it from all queue results
4. When an Activity is escalated, the Queue Service shall exclude it from standard queues and include it only in the Escalation queue
5. If an Activity's type changes, the Queue Service shall move the Activity to the queue corresponding to its new type

### Requirement 10: Queue Exhaustion Handling

**Objective:** As an agent, I want clear feedback when my selected queue is empty, so that I can decide whether to wait for new Activities or switch queues.

#### Acceptance Criteria

1. When an agent requests the next Activity from an empty queue, the Queue Service shall return a response indicating no Activities are available
2. The Queue Service shall include the queue type in the empty queue response
3. When a queue transitions from non-empty to empty, the Queue Service shall reflect this in queue count queries immediately
4. While an agent's selected queue is empty, the Agent Session Service shall maintain the queue selection (no automatic queue switching)

### Requirement 11: Queue API - Get Available Queues

**Objective:** As a frontend application, I want to retrieve the list of available queue types with metadata, so that I can display queue selection options to agents.

#### Acceptance Criteria

1. When the frontend requests available queues, the Queue API shall return a list of all queue types
2. For each queue type, the Queue API shall include the queue identifier, display name, and current pending Activity count
3. For each queue type, the Queue API shall include the oldest Activity age if the queue is non-empty
4. The Queue API shall return queue data with response time under 500ms for typical loads
5. If queue data retrieval fails, the Queue API shall return an error response with appropriate HTTP status code

### Requirement 12: Queue API - Get Next Activity

**Objective:** As a frontend application, I want to retrieve the next Activity from an agent's selected queue, so that the agent can begin work on that Activity.

#### Acceptance Criteria

1. When the frontend requests the next Activity for an agent, the Queue API shall validate the agent has an active queue selection
2. If the agent's selected queue is non-empty, the Queue API shall return the highest-priority Activity based on queue ordering rules
3. When the Queue API returns an Activity, the Activity Service shall lock the Activity to the requesting agent
4. If the agent's selected queue is empty, the Queue API shall return a response indicating no Activities are available
5. If queue access fails, the Queue API shall return an error response with appropriate HTTP status code

### Requirement 13: Queue Data Consistency

**Objective:** As the Command Center system, I want to maintain consistent queue state across concurrent operations, so that queue integrity is preserved.

#### Acceptance Criteria

1. When multiple agents request the next Activity simultaneously, the Queue Service shall ensure each Activity is assigned to at most one agent
2. The Queue Service shall use database-level locking or transactions to prevent race conditions during Activity assignment
3. When an Activity state changes (locked, completed, escalated), the Queue Service shall reflect the change in queue queries within 5 seconds
4. If a queue operation fails mid-transaction, the Queue Service shall roll back all changes to maintain consistency
5. The Queue Service shall log all queue state changes for audit and debugging purposes

### Requirement 14: Queue Performance

**Objective:** As the Command Center system, I want queue operations to execute efficiently, so that agent workflows are not delayed by system latency.

#### Acceptance Criteria

1. When retrieving queue counts and metadata, the Queue Service shall return results within 500ms under typical load (≤50 concurrent users)
2. When retrieving the next Activity from a queue, the Queue Service shall return results within 1 second under typical load
3. The Queue Service shall support at least 50 concurrent agents retrieving Activities without performance degradation
4. The Queue Service shall optimize database queries to minimize full table scans
5. If queue operations exceed performance thresholds, the Queue Service shall log performance warnings for investigation

### Requirement 15: Queue Error Handling

**Objective:** As the Command Center system, I want graceful error handling for queue operations, so that transient failures do not disrupt agent workflows.

#### Acceptance Criteria

1. If database connectivity fails during a queue operation, the Queue Service shall return an error response indicating temporary unavailability
2. If an invalid queue type is requested, the Queue Service shall return an error response with a 400 status code
3. If an agent requests the next Activity without an active queue selection, the Queue Service shall return an error response indicating missing queue selection
4. When queue operations fail, the Queue Service shall log detailed error information for debugging
5. The Queue Service shall not expose internal implementation details or sensitive data in error responses
