# Requirements Document

## Project Description (Input)
**Feature**: NetTracer Integration - Deep-linking to NetTracer and synchronization with Spirit testing environment.

**Context**: NetTracer remains the system of record for all baggage operational data. The Command Center does not duplicate NetTracer functionality but instead provides deep-links that navigate agents directly to the correct NetTracer record for execution. The integration must work against the Spirit Airlines NetTracer testing environment and handle record IDs, Activity types, and context passing to ensure agents land in the correct NetTracer screen.

**Key Requirements**:
- Generate deep-links to NetTracer records based on Activity type and NetTracer record ID
- Integrate with Spirit Airlines NetTracer testing environment
- Map Activity types to correct NetTracer screens/workflows:
  - Damage Reviews → NetTracer damage workflow
  - Missing Article Reviews → NetTracer article review screen
  - Customer Messages → NetTracer communication interface
  - Matches (100%, 70-99%) → NetTracer matching workflow
- Pass necessary context (record ID, station, etc.) via URL parameters or API
- Verify integration does not break with NetTracer updates
- Ensure secure communication with NetTracer environment
- Handle authentication handoff if required by NetTracer

## Introduction

This specification defines the NetTracer Integration layer for the Reunitus Command Center. NetTracer is the system of record for all baggage operational data, and the Command Center acts as a curation layer that sequences work and provides deep-links to NetTracer for execution.

The integration layer handles session-based authentication with NetTracer, generates deep-links to specific records, retrieves queue data from NetTracer APIs, and implements a two-phase navigation pattern to ensure agents land on the correct record despite NetTracer's redirect behavior after login.

This integration is critical for the pilot as it enables agents to seamlessly transition from Command Center's curated work presentation to NetTracer's operational execution environment.

## Requirements

### Requirement 1: NetTracer API Client with Session Authentication

**Objective:** As the Command Center backend, I want to establish and maintain authenticated sessions with NetTracer, so that I can retrieve queue data and activity information on behalf of agents.

#### Acceptance Criteria

1. The NetTracer Client shall authenticate with NetTracer using username and password credentials
2. When authentication succeeds, the NetTracer Client shall store session cookies for subsequent API requests
3. The NetTracer Client shall automatically include session cookies in all NetTracer API requests
4. If an API request returns HTTP 401 or 403 status, the NetTracer Client shall re-authenticate and retry the original request
5. The NetTracer Client shall maintain session state across Lambda warm starts to minimize authentication overhead
6. When a Lambda cold start occurs, the NetTracer Client shall authenticate on the first API request
7. The NetTracer Client shall use the axios library with tough-cookie for cookie management
8. The NetTracer Client shall log authentication events for debugging and audit purposes

### Requirement 2: Secure Credential Management

**Objective:** As the Command Center system, I want to securely store and retrieve NetTracer credentials, so that sensitive authentication data is protected.

#### Acceptance Criteria

1. The NetTracer Integration shall store NetTracer credentials in AWS Secrets Manager
2. When initializing the NetTracer Client, the system shall retrieve credentials from Secrets Manager using the configured secret ARN
3. The NetTracer Integration shall not store credentials in environment variables or source code
4. The Lambda execution role shall have IAM permissions to read the NetTracer credentials secret
5. If credential retrieval fails, the NetTracer Integration shall log an error and return an appropriate error response
6. The NetTracer Integration shall support separate credentials for different environments (dev, staging, prod)

### Requirement 3: NetTracer Environment Configuration

**Objective:** As the Command Center system, I want to configure NetTracer API endpoints per environment, so that integration works against the correct NetTracer instance.

#### Acceptance Criteria

1. The NetTracer Integration shall support configurable base URL for NetTracer API (e.g., https://app-qa1.nettracer.aero)
2. The NetTracer Integration shall support configurable authentication endpoint path (e.g., /agent/{airline}/auth/login)
3. The NetTracer Integration shall include the bypass parameter in authentication requests for QA environment
4. When generating URLs, the NetTracer Integration shall use the airline code specified in the Activity record
5. The NetTracer Integration shall support Spirit Airlines as the initial airline partner
6. The NetTracer Integration shall be extensible to support additional airlines in future phases

### Requirement 4: Deep-Link URL Generation

**Objective:** As the Command Center backend, I want to generate deep-link URLs to specific NetTracer records, so that agents can navigate directly to the work they need to perform.

#### Acceptance Criteria

1. When generating a deep-link for an Activity, the NetTracer Integration shall construct a URL in the format: /agent/{airline}/dashboard/baggage/{category}/fileId/{recordId}
2. The NetTracer Integration shall map Activity types to NetTracer URL categories as follows:
   - Damage Review → /dashboard/baggage/damage-claims/fileId/{recordId}
   - Missing Article Review → /dashboard/baggage/missing-articles/fileId/{recordId}
   - Customer Message → /dashboard/messages/fileId/{recordId}
   - Temporary File → /dashboard/baggage/temporary-files/fileId/{recordId}
   - 100% Match → /dashboard/matches/high-confidence/fileId/{recordId}
   - 70-99% Match → /dashboard/matches/review-required/fileId/{recordId}
3. When an Activity type is not recognized, the NetTracer Integration shall generate a URL to the dashboard home page
4. The NetTracer Integration shall include the airline code in the URL path
5. The NetTracer Integration shall return both the direct record URL and login URL in the API response

### Requirement 5: Two-Phase Navigation Support

**Objective:** As the Command Center frontend, I want to implement two-phase navigation to NetTracer, so that agents land on the correct record even though NetTracer redirects to dashboard after login.

#### Acceptance Criteria

1. When generating NetTracer URLs, the backend shall provide both login URL and target record URL
2. The frontend shall open the NetTracer login URL in a new browser window or tab
3. After opening the login window, the frontend shall wait 5 seconds before attempting the second navigation
4. The frontend shall redirect the NetTracer window to the target record URL after the wait period
5. If the NetTracer window is closed before the second navigation, the frontend shall display a notification with the record ID
6. The frontend shall provide a manual "Navigate to Record" button that agents can click if auto-navigation fails
7. The frontend shall copy the NetTracer record ID to clipboard when opening NetTracer as a fallback
8. While waiting for navigation, the frontend shall display a countdown notification to inform the agent

### Requirement 6: Navigation Context Presentation

**Objective:** As an agent, I want to see clear navigation instructions when opening NetTracer, so that I can manually navigate to the record if automatic deep-linking fails.

#### Acceptance Criteria

1. When an agent opens a NetTracer record, the Command Center shall display the record ID prominently
2. The Command Center shall display the NetTracer navigation path (e.g., "Dashboard → Baggage → Damage Claims")
3. The Command Center shall copy the record ID to the clipboard automatically
4. The Command Center shall show a persistent notification with the record ID and navigation path
5. The notification shall remain visible for at least 10 seconds or until dismissed by the agent
6. The Command Center shall provide a button to copy the record ID again if needed
7. If the NetTracer window closes unexpectedly, the Command Center shall show an alert with the record ID

### Requirement 7: Queue Data Retrieval from NetTracer

**Objective:** As the Command Center backend, I want to retrieve queue counts and activity data from NetTracer APIs, so that Command Center can display accurate backlog information.

#### Acceptance Criteria

1. The NetTracer Client shall provide a method to retrieve queue counts from NetTracer API endpoint /api/queues/counts
2. When retrieving queue counts, the NetTracer Client shall return count and oldest activity age for each queue type
3. The NetTracer Client shall provide a method to retrieve activities for a specific queue type
4. When retrieving queue activities, the NetTracer Client shall support pagination with limit and offset parameters
5. The NetTracer Client shall transform NetTracer response data into Command Center Activity model format
6. If queue data retrieval fails, the NetTracer Client shall return an error response with details for debugging
7. The NetTracer Client shall complete queue data requests within 2 seconds under typical load

### Requirement 8: Activity Type Mapping

**Objective:** As the Command Center system, I want to map Command Center Activity types to NetTracer workflow types, so that activities are correctly categorized in both systems.

#### Acceptance Criteria

1. The NetTracer Integration shall maintain a mapping between Command Center Activity types and NetTracer categories
2. When creating an Activity from NetTracer data, the integration shall map NetTracer category to Command Center Activity type
3. When generating NetTracer URLs, the integration shall map Command Center Activity type to NetTracer URL path
4. The mapping shall be configurable to accommodate NetTracer API changes without code deployment
5. If a mapping is not found for an Activity type, the integration shall log a warning and use a default category

### Requirement 9: Error Handling and Resilience

**Objective:** As the Command Center system, I want to handle NetTracer API failures gracefully, so that temporary outages do not prevent agents from working.

#### Acceptance Criteria

1. If NetTracer authentication fails, the NetTracer Client shall return an error response with HTTP 503 status
2. If a NetTracer API request times out, the NetTracer Client shall log the timeout and return an error response
3. If NetTracer returns an unexpected response format, the NetTracer Client shall log the response and return a parsing error
4. The NetTracer Client shall implement retry logic with exponential backoff for transient network errors
5. The NetTracer Client shall limit retries to 3 attempts before returning an error
6. When NetTracer is unavailable, the Command Center shall display cached queue counts if available
7. The Command Center shall display a warning banner if NetTracer connectivity issues are detected

### Requirement 10: API Endpoint for Deep-Link Generation

**Objective:** As the Command Center frontend, I want to request NetTracer deep-links via API, so that URL generation logic is centralized in the backend.

#### Acceptance Criteria

1. The Command Center shall provide a GET endpoint at /activities/{activityId}/nettracer-link
2. When the endpoint receives a request, the backend shall retrieve the Activity record from the database
3. The backend shall generate NetTracer URLs (login and record) based on the Activity data
4. The endpoint shall return a JSON response with loginUrl, recordUrl, recordId, airline, and navigationHint fields
5. If the Activity is not found, the endpoint shall return HTTP 404 status
6. If URL generation fails, the endpoint shall return HTTP 500 status with error details
7. The endpoint shall complete requests within 500ms under typical load

### Requirement 11: Session Expiration Handling

**Objective:** As the Command Center backend, I want to detect and handle NetTracer session expiration, so that API requests continue to work despite session timeouts.

#### Acceptance Criteria

1. When the NetTracer Client receives HTTP 401 or 403 status, it shall treat this as session expiration
2. Upon detecting session expiration, the NetTracer Client shall clear the existing session state
3. The NetTracer Client shall re-authenticate with NetTracer using stored credentials
4. After successful re-authentication, the NetTracer Client shall retry the original request automatically
5. If re-authentication fails, the NetTracer Client shall return an error and not retry further
6. The NetTracer Client shall log session expiration events for monitoring and debugging

### Requirement 12: Performance and Concurrency

**Objective:** As the Command Center system, I want NetTracer integration to perform efficiently under concurrent load, so that multiple agents can work simultaneously.

#### Acceptance Criteria

1. The NetTracer Client shall support at least 50 concurrent agents making API requests
2. The NetTracer Client shall reuse session cookies across multiple requests from the same Lambda instance
3. When multiple Lambda instances are active, each shall maintain its own NetTracer session
4. The NetTracer Integration shall set HTTP timeout to 15 seconds for all API requests
5. If a request exceeds the timeout, the NetTracer Client shall cancel the request and return a timeout error
6. The NetTracer Integration shall use connection pooling to minimize TCP handshake overhead
7. The NetTracer Client shall complete authentication within 3 seconds under typical network conditions

### Requirement 13: Logging and Observability

**Objective:** As a developer or operator, I want comprehensive logging of NetTracer integration events, so that I can debug issues and monitor system health.

#### Acceptance Criteria

1. The NetTracer Client shall log all authentication attempts with timestamp, success/failure, and duration
2. When API requests fail, the NetTracer Client shall log the endpoint, status code, error message, and response body
3. The NetTracer Client shall log session expiration events and re-authentication attempts
4. The NetTracer Integration shall include request IDs in logs to correlate related events
5. The NetTracer Integration shall log performance metrics for API requests (latency, timeout rate)
6. All log messages shall include sufficient context for debugging without exposing sensitive credentials
7. The NetTracer Integration shall emit CloudWatch metrics for authentication failures and API errors

### Requirement 14: Data Transformation

**Objective:** As the Command Center backend, I want to transform NetTracer data into Command Center format, so that the frontend works with consistent data structures.

#### Acceptance Criteria

1. When receiving queue data from NetTracer, the backend shall transform it into Command Center Queue model
2. When receiving activity data from NetTracer, the backend shall transform it into Command Center Activity model
3. The transformation shall map NetTracer field names to Command Center field names according to a defined mapping
4. If a required field is missing from NetTracer response, the transformation shall use a default value or return an error
5. The transformation shall convert NetTracer timestamps to ISO 8601 format
6. The transformation shall extract match scores from NetTracer data for 70-99% Match activities
7. The transformation shall be unit tested with sample NetTracer response data

### Requirement 15: Future Enhancement Placeholders

**Objective:** As the Command Center system, I want to document future integration enhancements, so that post-pilot improvements are planned.

#### Acceptance Criteria

1. The NetTracer Integration shall include documentation for future SSO/federated authentication integration
2. The NetTracer Integration shall include documentation for browser extension approach as alternative to two-phase navigation
3. The NetTracer Integration shall include documentation for token exchange API if NetTracer supports it in future
4. The NetTracer Integration shall be designed to accommodate direct record URL navigation if NetTracer adds redirect parameter support
5. The integration architecture shall support per-user authentication (instead of service account) when NetTracer enables it
6. The codebase shall include TODO comments marking areas for post-pilot enhancement
