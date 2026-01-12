# Requirements Document

## Project Description (Input)
**Feature**: Activity Model - Core data model, entities, and database schema for representing all work units in the Command Center.

**Context**: The Activity is the fundamental unit of work in the Reunitus Command Center. Each Activity maps to a single NetTracer record and represents an atomic piece of work that agents execute. This specification defines the data model, relationships, states, and persistence layer for Activities across all types (Damage Reviews, Missing Article Reviews, Customer Messages, Matches, etc.).

**Key Requirements**:
- Define Activity entity structure with all required attributes
- Map Activity types to NetTracer record types
- Define Activity states and state transitions
- Design Aurora database schema with proper indexing
- Ensure atomic completion semantics
- Support indefinite data retention
- Enable efficient querying by type, state, age, and station

## Introduction

The Activity Model defines the core data structure, entities, and persistence layer for the Reunitus Command Center. Activities are the fundamental unit of work - atomic, indivisible work items that agents execute against NetTracer records. This specification establishes the entity schema, state management, database design, and query capabilities required to support queue-based work distribution and leadership visibility.

## Requirements

### Requirement 1: Activity Entity Structure
**Objective:** As a system architect, I want a well-defined Activity entity structure, so that all work units can be consistently represented and tracked throughout their lifecycle.

#### Acceptance Criteria
1. The Activity Model shall define an Activity entity with the following core attributes: unique identifier (activity_id), NetTracer record ID (nettracer_record_id), activity type, creation timestamp, and station code
2. The Activity Model shall include status tracking attributes: current state, completion timestamp, escalation timestamp, and escalation reason
3. The Activity Model shall include operational attributes: assigned agent ID (when locked), lock timestamp, and lock expiration timestamp
4. The Activity Model shall include prioritization attributes: priority score (for match-based activities) and age in hours
5. The Activity Model shall include audit attributes: created by, updated by, and last updated timestamp
6. The Activity Model shall enforce that activity_id is a UUID and serves as the primary key
7. The Activity Model shall enforce that the combination of (nettracer_record_id, activity_type) is unique across all Activities (one Activity per type per NetTracer record)
8. When an Activity is created, the Activity Model shall automatically set creation timestamp to current UTC time

### Requirement 2: Activity Type Classification
**Objective:** As a product owner, I want clearly defined Activity types mapped to NetTracer record types, so that the system can correctly categorize and route work.

#### Acceptance Criteria
1. The Activity Model shall support the following Activity types: DAMAGE_REVIEW, MISSING_ARTICLE_REVIEW, CUSTOMER_MESSAGE, MATCH_100, MATCH_70_99, and ESCALATED
2. The Activity Model shall map DAMAGE_REVIEW type to NetTracer damage reports pending review
3. The Activity Model shall map MISSING_ARTICLE_REVIEW type to NetTracer missing article reports pending review
4. The Activity Model shall map CUSTOMER_MESSAGE type to NetTracer customer messages awaiting response
5. The Activity Model shall map MATCH_100 type to NetTracer baggage matches with 100% confidence score
6. The Activity Model shall map MATCH_70_99 type to NetTracer baggage matches with confidence scores between 70-99%
7. The Activity Model shall map ESCALATED type to Activities that have been escalated from any other type
8. When an Activity type is MATCH_100 or MATCH_70_99, the Activity Model shall require a priority_score attribute containing the match confidence percentage

### Requirement 3: Activity State Management
**Objective:** As a backend developer, I want well-defined Activity states and transitions, so that work lifecycle can be accurately tracked and enforced.

#### Acceptance Criteria
1. The Activity Model shall support the following Activity states: PENDING, LOCKED, COMPLETED, and ESCALATED
2. When an Activity is created, the Activity Model shall set initial state to PENDING
3. When an agent requests an Activity, the Activity Model shall transition state from PENDING to LOCKED
4. When an Activity transitions to LOCKED, the Activity Model shall record assigned agent ID, lock timestamp, and calculate lock expiration (lock timestamp + 30 minutes)
5. When an Activity is completed, the Activity Model shall transition state from LOCKED to COMPLETED and record completion timestamp
6. When an Activity is escalated, the Activity Model shall transition state from LOCKED to ESCALATED and record escalation timestamp and reason
7. If lock expiration timestamp is exceeded while state is LOCKED, the Activity Model shall automatically transition state back to PENDING and clear assigned agent ID and lock timestamps
8. The Activity Model shall prevent state transitions from COMPLETED or ESCALATED back to PENDING or LOCKED
9. The Activity Model shall prevent state transitions from PENDING directly to COMPLETED or ESCALATED (must pass through LOCKED)

### Requirement 4: Database Schema Design
**Objective:** As a database administrator, I want a properly designed Aurora schema with appropriate constraints and indexes, so that Activities can be efficiently stored and queried.

#### Acceptance Criteria
1. The Activity Model shall define an `activities` table in Aurora MySQL with columns for all Activity entity attributes
2. The Activity Model shall enforce PRIMARY KEY constraint on activity_id column
3. The Activity Model shall enforce UNIQUE constraint on (nettracer_record_id, activity_type) columns as a composite unique index
4. The Activity Model shall enforce NOT NULL constraints on: activity_id, nettracer_record_id, activity_type, state, created_at, and station_code
5. The Activity Model shall define activity_type column as ENUM with values: DAMAGE_REVIEW, MISSING_ARTICLE_REVIEW, CUSTOMER_MESSAGE, MATCH_100, MATCH_70_99, ESCALATED
6. The Activity Model shall define state column as ENUM with values: PENDING, LOCKED, COMPLETED, ESCALATED
7. The Activity Model shall create an index on (state, activity_type, created_at) to support queue queries
8. The Activity Model shall create an index on (state, priority_score DESC) to support match priority queries
9. The Activity Model shall create an index on (station_code, state) to support station-filtered queries
10. The Activity Model shall create an index on (lock_expiration_at) to support automatic lock expiration processing
11. The Activity Model shall use VARCHAR(36) for UUID columns and VARCHAR(255) for text fields
12. The Activity Model shall use DATETIME columns with UTC timezone for all timestamp fields

### Requirement 5: Atomic Completion Semantics
**Objective:** As a system architect, I want atomic Activity completion guarantees, so that Activities cannot be partially completed or result in inconsistent states.

#### Acceptance Criteria
1. The Activity Model shall ensure that state transitions are performed within database transactions
2. When an Activity completion is requested, the Activity Model shall validate that current state is LOCKED before allowing transition to COMPLETED
3. When an Activity completion is requested, the Activity Model shall validate that requesting agent matches assigned_agent_id before allowing transition
4. If Activity completion validation fails, the Activity Model shall reject the operation and maintain current state
5. When an Activity completion succeeds, the Activity Model shall atomically update state, completion timestamp, and clear lock attributes in a single transaction
6. The Activity Model shall prevent any modifications to Activities in COMPLETED or ESCALATED states except for audit metadata

### Requirement 6: Data Retention and Audit Trail
**Objective:** As a compliance officer, I want indefinite data retention with full audit trail, so that all Activity history is preserved for analysis and accountability.

#### Acceptance Criteria
1. The Activity Model shall retain all Activity records indefinitely without deletion
2. The Activity Model shall capture created_by (agent or system identifier) when an Activity is created
3. The Activity Model shall capture updated_by and updated_at on every state transition
4. When an Activity is escalated, the Activity Model shall record escalation_reason as free text
5. The Activity Model shall preserve all timestamp fields (created_at, locked_at, completed_at, escalated_at) without overwriting previous values
6. The Activity Model shall support historical queries for Activities by date ranges, state, and agent
7. The Activity Model shall log all state transitions to a separate audit table with: activity_id, previous_state, new_state, timestamp, and actor

### Requirement 7: Query Capabilities
**Objective:** As a backend developer, I want efficient query operations for retrieving Activities by various criteria, so that queue APIs and dashboard metrics can be served performantly.

#### Acceptance Criteria
1. The Activity Model shall support queries for Activities filtered by state (e.g., all PENDING Activities)
2. The Activity Model shall support queries for Activities filtered by activity_type (e.g., all DAMAGE_REVIEW Activities)
3. The Activity Model shall support queries for Activities filtered by state AND activity_type (e.g., PENDING CUSTOMER_MESSAGE Activities)
4. The Activity Model shall support queries for Activities filtered by station_code (e.g., all Activities for station "LAX")
5. The Activity Model shall support ordering Activities by created_at ascending (oldest first)
6. The Activity Model shall support ordering Activities by priority_score descending (highest match confidence first)
7. When querying for MATCH_100 Activities, the Activity Model shall return results ordered by created_at ascending
8. When querying for MATCH_70_99 Activities, the Activity Model shall return results ordered by priority_score descending
9. The Activity Model shall support aggregate queries for counting Activities by state and type
10. The Activity Model shall support aggregate queries for calculating age metrics (average, median, min, max) by activity_type
11. The Activity Model shall support queries for identifying expired locks (lock_expiration_at < current time AND state = LOCKED)

### Requirement 8: Integration with NetTracer
**Objective:** As a product owner, I want clear separation between Command Center and NetTracer responsibilities, so that the Activity Model serves as source of truth for tracking without duplicating NetTracer operational data.

#### Acceptance Criteria
1. The Activity Model shall store nettracer_record_id as the sole reference to NetTracer records
2. The Activity Model shall NOT duplicate NetTracer operational data (baggage details, customer information, etc.)
3. When an Activity is created from a NetTracer record, the Activity Model shall accept nettracer_record_id, activity_type, and station_code as input
4. The Activity Model shall enforce uniqueness of (nettracer_record_id, activity_type) combination to prevent duplicate Activities of the same type for the same NetTracer record
5. If an attempt is made to create an Activity with an existing (nettracer_record_id, activity_type) combination, the Activity Model shall reject the operation with a duplicate error
6. The Activity Model shall allow multiple Activities for the same nettracer_record_id provided they have different activity_type values
7. The Activity Model shall provide queries to check existence of Activities by (nettracer_record_id, activity_type) before creation
8. The Activity Model shall provide nettracer_record_id and activity_type attributes to enable deep link URL generation by consuming services using environment-specific and customer-specific URL templates

