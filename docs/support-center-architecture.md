# OPECLAX.AI Support Center — Product & Engineering Blueprint

## Goal
Build a Cloudflare-style support and developer portal inside OPECLAX.AI. The initial catalogue preserves all requested categories and resources while clearly separating navigation scaffolding from live account integrations.

## Information architecture
- Getting started: Documentation, Fundamentals, Learning center, API Reference, Incident Response and Advisory services, Professional services, HTTP status codes.
- Billing, Tax & Compliance: Billing help center, Invoices, Enterprise subscription terms of service, Compliance documents, Tax documents, Compliance resources.
- Security: DDoS Protection, Web Application Firewall, Bot Management, SSL/TLS Certificates.
- Developer Platform: Workers, Pages, R2 Storage, D1 Database, KV, Durable Objects, Workers AI, Vectorize.
- SASE and Zero Trust: Access, Gateway, Tunnel, Mesh, WAN, CASB, Email Security.
- Performance & Caching: Caching configuration, Speed optimization, Speed Test, My site is slow.
- DNS & Domains: DNS setup, Managing DNS records, Domain registration, Domain transfers.
- Network & Connectivity: Magic Transit, Network Firewall, Cloudflare Network Interconnect, Spectrum.
- Analytics & Logs: Analytics dashboards, Log management, Cloudflare Radar.
- Reference Architecture: Architecture guides, Design patterns, Implementation examples.
- My cases: open/resolved case list, detail timeline, replies, attachments and permitted close/reopen actions.
- Support actions: Submit a case, Ask AI, Report abuse, Ask community.

## Routes
- `/support`: searchable catalogue and category landing page.
- `/support/[slug]`: resource detail page.
- Future authenticated routes: `/support/cases`, `/support/cases/[caseId]`, `/support/new-case`.
- Future service endpoints: `/api/support/cases`, `/api/support/attachments`, `/api/support/ai`, `/api/support/abuse`, `/api/community/topics`.

## Page contract
Every resource page should include:
1. Overview and prerequisites.
2. Step-by-step workflow.
3. Configuration examples and API references where applicable.
4. Troubleshooting and known limitations.
5. Related resources and support escalation.
6. Version/last-reviewed metadata and feedback controls.

## Core domain model (future)
- SupportCase: id, ownerId, product, category, subject, description, severity, impact, status, assignedTeam, createdAt, updatedAt.
- CaseMessage: id, caseId, authorId, body, createdAt, visibility.
- CaseAttachment: id, caseId, objectKey, contentType, size, checksum, scanStatus.
- CommunityTopic: id, authorId, category, title, body, tags, status, createdAt.
- CommunityReply: id, topicId, authorId, body, acceptedAt, createdAt.
- ArticleFeedback: id, articleSlug, userId/sessionId, helpful, comment, createdAt.
- AuditEvent: actorId, action, resourceType, resourceId, timestamp, metadata.

## Security and privacy
- Enforce ownership and role checks on every case read/write.
- Never expose billing documents or compliance evidence without account entitlements.
- Validate attachment size/type, scan uploads, store private objects and issue short-lived download URLs.
- Rate-limit case creation, abuse reports, community posting and AI requests.
- Redact secrets and personal data from logs and AI context.
- AI answers must cite published sources; uncertain or account-specific questions must escalate rather than invent.
- Keep abuse reporter identity and submitted evidence access restricted.
- Audit privileged reads, exports, assignments and state changes.

## Integrations and boundaries
- Cloudflare account APIs, billing, live incidents and support case systems are not connected by this catalogue.
- Ask AI requires an approved retrieval index and documented source allowlist.
- Community requires moderation, spam controls and reporting.
- Billing and tax views require authenticated account entitlements.
- Do not add credentials to source control or expose them to the browser.

## Delivery phases
1. Catalogue and navigation (this PR): all requested categories/resources, search, responsive category cards, detail routes.
2. Content engine: MD/MDX content, metadata, versioning, feedback, code copy and API schema rendering.
3. Identity and permissions: connect current OPECLAX.AI session and role model; enforce account ownership.
4. Case management: case CRUD, timeline, assignment, severity/SLA and private attachments.
5. AI assistant: retrieval, citations, feedback, abuse controls and case escalation.
6. Community: topics, replies, moderation and accepted answers.
7. Product integrations: only after API scopes, account entitlements, rate limits and secret storage are approved.
8. Verification: mobile Safari, accessibility, route coverage, search quality, authorization tests, abuse/rate-limit tests and Cloudflare Workers Preview.

## Acceptance criteria
- All requested resources appear once and have stable, readable slugs.
- Search filters across category, title, summary and capabilities.
- Every resource opens a valid detail route; unknown slugs return 404.
- Layout works at 375px mobile width and desktop.
- Buttons and links navigate to implemented routes; future integrations are labelled as planned.
- No secrets, live billing data or false support case states are rendered.
- CI and OpenNext Preview must pass before the portal is called deploy-ready.
