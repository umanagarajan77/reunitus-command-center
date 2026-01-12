# Requirements Document

## Project Description (Input)
**Feature**: Station Context - Station switching detection and agent guidance for Activities requiring specific station context.

**Context**: NetTracer operations are station-based. When an agent works on a trace result or communication, they may need to switch their station context in NetTracer to properly execute the Activity. The Command Center must clearly surface the required station for each Activity and provide guidance to agents about context switching. Station switching is NOT automated in MVP but must be visible and integrated into workflow expectations.

**Key Requirements**:
- Display required station for each Activity in agent UI
- Clearly indicate when Activity station differs from agent's current context
- Provide visual cue or warning when station switch is needed
- Include station information in Activity details before deep-linking to NetTracer
- Store station metadata as part of Activity data model
- Support future enhancement: detect agent's current NetTracer station
- Ensure agents have visibility into station requirements before starting work
- Consider station grouping or filtering in queue selection (future consideration)

## Requirements
<!-- Will be generated in /kiro/spec-requirements phase -->

