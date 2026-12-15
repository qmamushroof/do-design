# Security operations
Scope: SOC, SIEM, XDR/EDR consoles, threat intel, vulnerability management, identity/IAM admin, cloud security posture, incident response, fraud ops. Related: devtools, saas-dashboard, crm-enterprise. Patterns: `patterns/realtime-data.md`, `patterns/dense-workspace.md`.
## Users & trust drivers
- Analysts on long shifts at multi-monitor desks triaging hundreds of alerts; incident commanders under pressure; CISOs scanning posture weekly.
- Trust = precise evidence, full context in one place, honest severity, every action logged and reversible where possible.
- Destroyers: alert floods with no grouping, false-positive noise, slow search, actions with unclear blast radius, data hidden behind summaries.
## Must-have patterns
- Alert queue: severity, confidence, entity, first/last seen, count, assignee, status; group by incident; bulk triage with reasons.
- Investigation view: timeline of events, entity graph (user, host, IP, file), raw event drill-down, pivot from any value.
- Query/search: query language with autocomplete, time-range picker, saved searches, result histogram, export.
- Response actions: isolate host, disable user, block IOC; each states scope, requires reason, and offers undo when possible.
- Case management: notes, evidence, tasks, SLA timers, handoff between shifts.
- Posture overview: findings by severity and age, trend, top risky assets, remediation owner.
## Key screens
- Overview, alert queue, incident detail, investigation/timeline, search, entity detail (user, host, IP), response playbooks, vulnerability list, policies, audit log.
## Visual register
- Range: calm analytical (Wiz, Vanta), dense console (Splunk, CrowdStrike Falcon), editorial reporting for posture.
- Dark default for SOC wall and analysts, light for reports; severity colour reserved for severity only.
- Mono for hashes, IPs, commands, queries; tabular numerals for counts and durations. Tired default to avoid: hooded hacker art, green matrix rain, spinning globes with attack arcs, padlock shields everywhere.
## Domain rules
- Severity scale is fixed and labelled (Critical, High, Medium, Low, Info) with icon + text, never colour alone.
- Every value is copyable and pivotable; defang IOCs in displays (hxxp, [.]) to prevent accidental clicks.
- Times in UTC with local on hover; event ordering by event time, ingestion time shown separately.
- Destructive or containment actions need typed confirmation for wide scope, record actor and reason, and appear in the audit log.
- Least-privilege: show why an action is disabled (missing role) rather than hiding it.
## Anti-patterns
- Ten red tiles on the overview so nothing is urgent; risk scores with no explanation.
- Auto-refreshing queues that drop the analyst's selection or scroll.
- Truncated command lines and paths with no way to see the full value.
## Research seeds
- Exemplars: Wiz, CrowdStrike Falcon, Splunk, Datadog Security, Elastic Security, Tines, Vanta, Panther.
- Queries: "SOC analyst dashboard UX", "SIEM alert triage UI design", "security investigation timeline UI".
