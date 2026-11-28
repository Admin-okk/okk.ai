export type SupportItem = {
  slug: string;
  title: string;
  summary: string;
  capabilities: string[];
  status: "planned" | "existing";
};

export type SupportCategory = {
  slug: string;
  title: string;
  description: string;
  items: SupportItem[];
};

const item = (slug: string, title: string, summary: string, capabilities: string[] = []): SupportItem => ({
  slug, title, summary,
  capabilities: capabilities.length ? capabilities : ["Overview and prerequisites", "Step-by-step guidance", "Examples and troubleshooting", "Related documentation and support"],
  status: "planned"
});

export const supportCategories: SupportCategory[] = [
  { slug: "getting-started", title: "Getting started", description: "Learn the platform, find documentation and get help with common workflows.", items: [
    item("documentation", "Documentation", "Central library for product guides, tutorials and reference material.", ["Browse by product and topic", "Versioned articles and navigation", "Feedback and related articles"]),
    item("fundamentals", "Fundamentals", "Core concepts, account structure, networking and platform foundations."),
    item("learning-center", "Learning center", "Guided learning paths, tutorials, labs and knowledge checks."),
    item("api-reference", "API Reference", "Contract-first API documentation with authentication and request examples.", ["Endpoint index and schemas", "Authentication and permissions", "Request/response examples", "Try-it console when safely configured"]),
    item("incident-response", "Incident Response and Advisory services", "Guidance for incident preparation, response coordination and advisory engagement."),
    item("professional-services", "Professional services", "Architecture reviews, implementation support and technical consulting."),
    item("http-status-codes", "HTTP status codes", "Searchable explanations of HTTP response codes and remediation steps.")
  ]},
  { slug: "billing-tax-compliance", title: "Billing, Tax & Compliance", description: "Billing operations, invoices, enterprise terms and compliance resources.", items: [
    item("billing-help-center", "Billing help center", "Plans, payment methods, billing cycles and account billing support."),
    item("invoices", "Invoices", "Invoice history, downloadable documents and payment reconciliation."),
    item("enterprise-terms", "Enterprise subscription terms of service", "Enterprise contractual terms, amendments and applicable policies."),
    item("compliance-documents", "Compliance documents", "Security and compliance attestations with access controls."),
    item("tax-documents", "Tax documents", "Tax forms, regional tax details and billing entity information."),
    item("compliance-resources", "Compliance resources", "Compliance program overview, policies and evidence resources.")
  ]},
  { slug: "security", title: "Security", description: "Protect applications, APIs and users with layered security controls.", items: [
    item("ddos-protection", "DDoS Protection", "Understand attack mitigation, protection events and response controls."),
    item("web-application-firewall", "Web Application Firewall", "Manage WAF rules, managed rulesets, exceptions and event analysis."),
    item("bot-management", "Bot Management", "Inspect bot traffic, detection signals and mitigation policies."),
    item("ssl-tls-certificates", "SSL/TLS Certificates", "Configure encryption modes, certificates, origin connectivity and renewal.")
  ]},
  { slug: "developer-platform", title: "Developer Platform", description: "Build and operate applications on edge compute, storage, databases and AI.", items: [
    item("workers", "Workers", "Deploy serverless applications and APIs at the edge."),
    item("pages", "Pages", "Build and deploy static and full-stack web applications."),
    item("r2-storage", "R2 Storage", "Store and serve object data with S3-compatible workflows."),
    item("d1-database", "D1 Database", "Operate serverless SQL databases, migrations and backups."),
    item("kv", "KV", "Use globally distributed key-value storage for configuration and cache-like data."),
    item("durable-objects", "Durable Objects", "Build stateful coordination, sessions and real-time applications."),
    item("workers-ai", "Workers AI", "Run supported AI models and inference workloads at the edge."),
    item("vectorize", "Vectorize", "Create and query vector indexes for semantic search and retrieval.")
  ]},
  { slug: "sase-zero-trust", title: "SASE and Zero Trust", description: "Connect users and devices securely to private and public resources.", items: [
    item("access", "Access", "Identity-aware access policies for applications and internal tools."),
    item("gateway", "Gateway", "Apply DNS, network and HTTP filtering policies."),
    item("tunnel", "Tunnel", "Connect private infrastructure without exposing inbound services."),
    item("mesh", "Mesh", "Connect devices and workloads through a private network overlay."),
    item("wan", "WAN", "Plan and manage secure enterprise connectivity."),
    item("casb", "CASB", "Discover SaaS usage and assess cloud application security posture."),
    item("email-security", "Email Security", "Detect and respond to malicious email threats.")
  ]},
  { slug: "performance-caching", title: "Performance & Caching", description: "Improve delivery speed, caching behavior and site reliability.", items: [
    item("caching-configuration", "Caching configuration", "Configure cache rules, TTLs, bypasses and purge workflows."),
    item("speed-optimization", "Speed optimization", "Optimize assets, transport, rendering and delivery."),
    item("speed-test", "Speed Test", "Measure connection and delivery performance with reproducible tests."),
    item("my-site-is-slow", "My site is slow", "A guided diagnostic checklist for latency, origin and cache issues.")
  ]},
  { slug: "dns-domains", title: "DNS & Domains", description: "Set up zones, manage records and handle domain lifecycle operations.", items: [
    item("dns-setup", "DNS setup", "Connect a domain and verify authoritative DNS configuration."),
    item("managing-dns-records", "Managing DNS records", "Create, edit, proxy and validate DNS records."),
    item("domain-registration", "Domain registration", "Register and manage eligible domain names."),
    item("domain-transfers", "Domain transfers", "Prepare, authorize and track inbound or outbound transfers.")
  ]},
  { slug: "network-connectivity", title: "Network & Connectivity", description: "Connect networks, protect traffic and expose TCP/UDP services.", items: [
    item("magic-transit", "Magic Transit", "Protect and route network traffic through the global network."),
    item("network-firewall", "Network Firewall", "Define network-layer filtering and traffic policies."),
    item("cloudflare-network-interconnect", "Cloudflare Network Interconnect", "Plan private connectivity between networks and Cloudflare."),
    item("spectrum", "Spectrum", "Proxy and protect TCP/UDP applications.")
  ]},
  { slug: "analytics-logs", title: "Analytics & Logs", description: "Understand traffic, inspect events and export operational telemetry.", items: [
    item("analytics-dashboards", "Analytics dashboards", "Explore traffic, security and performance metrics."),
    item("log-management", "Log management", "Configure log collection, retention, export and access."),
    item("cloudflare-radar", "Cloudflare Radar", "Explore internet trends, traffic patterns and network insights.")
  ]},
  { slug: "reference-architecture", title: "Reference Architecture", description: "Reusable architecture guidance, patterns and implementation examples.", items: [
    item("architecture-guides", "Architecture guides", "Reference architectures with trade-offs and deployment boundaries."),
    item("design-patterns", "Design patterns", "Reusable patterns for reliability, security, data and edge applications."),
    item("implementation-examples", "Implementation examples", "Practical examples with source, configuration and validation steps.")
  ]},
  { slug: "my-cases", title: "My cases", description: "View and manage open and resolved support cases.", items: [
    item("case-list", "View and manage your cases", "Track case status, priority, assigned team and response history.", ["Open and resolved case filters", "Case timeline and attachments", "Reply and add supporting evidence", "Close or reopen where permitted"])
  ]},
  { slug: "support-actions", title: "Support actions", description: "Start a support workflow or connect with the community.", items: [
    item("submit-a-case", "Submit a case", "Create a support request with product, severity, impact and evidence.", ["Guided issue classification", "Impact and severity selection", "Secure attachment handling", "Confirmation and case tracking"]),
    item("ask-ai", "Ask AI", "Get answers grounded in approved documentation with source links.", ["Retrieval from published docs", "Citations and confidence cues", "Escalation to a support case", "No fabricated account or incident data"]),
    item("report-abuse", "Report abuse", "Submit abuse reports with evidence and a trackable reference.", ["Abuse category and target", "Evidence and timestamps", "Privacy and safe handling", "Submission receipt"]),
    item("ask-community", "Ask community", "Search discussions and share questions with other users.", ["Search and topic tags", "Questions and answers", "Helpful answer voting", "Moderation and reporting"])
  ]}
];

export const supportItems = supportCategories.flatMap((category) =>
  category.items.map((entry) => ({ ...entry, category: category.title, categorySlug: category.slug }))
);

export function getSupportItem(slug: string) {
  return supportItems.find((entry) => entry.slug === slug);
}
