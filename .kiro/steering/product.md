# Product Overview

The **Reunitus Solutions Command Center** is a centralized execution platform that optimizes operational workflows for baggage solutions agents working on behalf of airline partners. It replaces inefficient station-based, manual task discovery workflows with intelligent, activity-based work queues that curate and sequence work automatically.

**Project Type**: Rapid development pilot (Day 5 final demo)  
**Initial Partner**: Spirit Airlines  
**Environment**: NetTracer Spirit testing environment  
**Purpose**: Validate centralized activity curation as foundation for future AI-enabled execution

## Core Capabilities

**1. Centralized Activity Curation**  
All agent work is defined as discrete Activities mapped to NetTracer records. The system curates pending work across all activity types and presents it through intelligent queues.

**Activity Definition**:
- Each Activity maps to a single, unique NetTracer record
- Activities are atomic (cannot be partially completed)
- Activities have terminal outcomes: Completed or Escalated

**2. Queue-Based Work Distribution**  
Agents select a queue type and work sequentially through prioritized Activities. No browsing, cherry-picking, or manual decision-making about what to work next.

**Supported Activity Types** (MVP):
- Damage Reviews
- Missing Article Reviews
- Customer Messages Awaiting Response
- 100% Matches
- 70-99% Matches
- Escalated Activities (separate queue)

**3. Intelligent Prioritization**  
Activities are ordered using business rules designed to minimize customer impact:

- **100% Matches**: Always prioritized before 70-99% Matches
- **70-99% Matches**: Ordered by descending match score
- **All Other Queues**: Oldest-first ordering (by Activity creation time)
- **Escalation Queue**: Oldest-first ordering

**Queue Behavior**:
- Agents remain in selected queue until exhausted or manual exit
- No automatic queue switching
- No cross-queue browsing

**4. NetTracer Integration**  
Deep-links to NetTracer (system of record) for actual execution. Command Center handles locking, completion tracking, and audit trail while NetTracer remains operational system.

**Integration Pattern**:
- Command Center = Source of truth for: locking, completion, escalation, timing, audit
- NetTracer = System of record for: baggage data, operational execution
- Deep-links navigate agents to correct NetTracer screen for Activity type

**5. Station Context Awareness**  
Working Activities may require station context switching in NetTracer. Command Center surfaces required station for each Activity but does NOT automate station switching in MVP.

**Station Handling**:
- Display required station in Activity details
- Provide visual cue when station differs from current context
- Agent manually switches station in NetTracer before execution

**6. Leadership Visibility**  
Real-time and historical metrics on agent productivity, activity throughput, time-to-complete, and backlog health for operational decision-making.

**Dashboard Metrics**:
- Completed Activities by type (counts and trends)
- Pending Activities by queue (real-time backlog)
- Time-to-complete: average, median, min/max by Activity type
- Agent throughput: Activities per agent per time period
- Backlog health: oldest Activity age per queue
- Escalation metrics: count, rate, time to resolution

## Target Use Cases

**Primary Users**: Baggage Solutions Agents  
- Execute work efficiently without deciding what to work next
- Ensure oldest Activities are handled first (minimize customer impact)
- Complete more Activities with less context switching and wasted time
- Clear visibility into required station before starting work

**Secondary Users**: Reunitus Leadership & Management  
- Monitor agent productivity and throughput in real-time
- Track time-to-complete metrics by Activity type
- Assess backlog health and identify customer impact areas
- Understand Activity aging trends
- Make data-driven operational decisions

## Success Criteria

The pilot is successful if the Command Center reliably curates, sequences, and presents work without automating decisions.

**Measurable Outcomes**:
- ✅ Centralized queues accurately represent all eligible Activities
- ✅ Agents are always served the correct next Activity based on defined rules
- ✅ Activity aging is materially reduced compared to baseline
- ✅ Agent throughput measurably increases
- ✅ Leadership can confidently view productivity, timing, and backlog health

**Explicit Non-Goals** (Critical Constraints):
- ❌ No automation of decisions or outcomes
- ❌ No AI-driven task completion
- ❌ No SLA enforcement or penalty logic
- ❌ No advanced prioritization beyond defined queue rules
- ❌ NetTracer remains the system of record (no data duplication)
- ❌ No station switching automation in MVP

## Stakeholders & Review

**Product Owner / Tie-breaker**: Preston  
**Required Reviewers**: Preston, Lee Martin, Craig Martin, Byron  
**Feedback Cadence**: Daily (flexible based on progress)

**Milestones**:
- Day 3: Mid-pilot demo
- Day 5: Final demo with fully functioning Command Center MVP

## Value Proposition

Replaces manual, station-based task discovery with centralized curation that:
- Reduces Activity aging (improves passenger experience)
- Increases agent throughput (improves operational efficiency)
- Provides visibility into operational health (enables data-driven decisions)
- Eliminates cherry-picking and inconsistent prioritization
- Establishes foundation for future AI-enabled execution

**Philosophy**: Curate work intelligently, but let agents execute. Command Center decides *what* and *when*, agents execute *how* in NetTracer.

---
*Last Updated: 2026-01-11*  
*MVP pilot focused on curation without automation - no AI-driven decisions, no SLA enforcement*

