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

## Requirements
<!-- Will be generated in /kiro/spec-requirements phase -->

