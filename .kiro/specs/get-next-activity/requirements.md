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

## Requirements
<!-- Will be generated in /kiro/spec-requirements phase -->

