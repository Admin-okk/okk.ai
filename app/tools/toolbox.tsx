"use client";

import { useMemo, useState } from "react";

type ToolId = "json" | "jwt" | "http" | "api";
const tools: { id: ToolId; label: string }[] = [
  { id: "json", label: "JSON FORMATTER" },
  { id: "jwt", label: "JWT DECODER" },
  { id: "http", label: "HTTP STATUS" },
  { id: "api", label: "API REQUEST" }
];
const statuses: Record<number, { title: string; detail: string }> = {
  200: { title: "OK", detail: "The request succeeded." },
  201: { title: "Created", detail: "The request succeeded and created a resource." },
  204: { title: "No Content", detail: "The request succeeded without a response body." },
  400: { title: "Bad Request", detail: "The server could not process the request payload." },
  401: { title: "Unauthorized", detail: "Authentication is missing or invalid." },
  403: { title: "Forbidden", detail: "The identity is authenticated but lacks permission." },
  404: { title: "Not Found", detail: "The requested resource does not exist." },
  409: { title: "Conflict", detail: "The request conflicts with the current resource state." },
  422: { title: "Unprocessable Content", detail: "The request is syntactically valid but fails validation." },
  429: { title: "Too Many Requests", detail: "The client exceeded a rate limit. Respect Retry-After." },
  500: { title: "Internal Server Error", detail: "The server encountered an unexpected condition." },
  502: { title: "Bad Gateway", detail: "A gateway received an invalid upstream response." },
  503: { title: "Service Unavailable", detail: "The service is temporarily unable to handle the request." },
  504: { title: "Gateway Timeout", detail: "An upstream service did not respond in time." }
};

export default function Toolbox() {
  const [active, setActive] = useState<ToolId>("json");
  const [jsonInput, setJsonInput] = useState('{\n  "hello": "OPECLAX.AI"\n}');
  const [jsonOutput, setJsonOutput] = useState("");
  const [jsonError, setJsonError] = useState("");
  const [jwtInput, setJwtInput] = useState("");
  const [jwtOutput, setJwtOutput] = useState("");
  const [jwtError, setJwtError] = useState("");
  const [statusCode, setStatusCode] = useState("200");
  const [apiKey, setApiKey] = useState("");
  const [apiMessage, setApiMessage] = useState("Hello from OPECLAX.AI");
  const [apiOutput, setApiOutput] = useState("");
  const [apiError, setApiError] = useState("");
  const [apiLoading, setApiLoading] = useState(false);

  const status = useMemo(() => statuses[Number(statusCode)], [statusCode]);

  function formatJson() {
    try {
      const parsed: unknown = JSON.parse(jsonInput);
      setJsonOutput(JSON.stringify(parsed, null, 2));
      setJsonError("");
    } catch (error) {
      setJsonOutput("");
      setJsonError(error instanceof Error ? error.message : "Invalid JSON");
    }
  }

  function decodeJwt() {
    try {
      const parts = jwtInput.trim().split(".");
      if (parts.length !== 3) throw new Error("A JWT must contain three dot-separated segments.");
      const decode = (value: string) => {
        const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
        const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
        const binary = atob(padded);
        const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
        return JSON.parse(new TextDecoder().decode(bytes));
      };
      const header = decode(parts[0]);
      const payload = decode(parts[1]);
      setJwtOutput(JSON.stringify({ header, payload, verification: "NOT VERIFIED — signature and claims were not validated" }, null, 2));
      setJwtError("");
    } catch (error) {
      setJwtOutput("");
      setJwtError(error instanceof Error ? error.message : "Unable to decode this token.");
    }
  }

  async function sendApiRequest() {
    if (!apiKey.trim() || !apiMessage.trim() || apiLoading) return;
    setApiLoading(true);
    setApiError("");
    setApiOutput("");
    try {
      const response = await fetch("/api/v1/echo", {
        method: "POST",
        headers: {
          authorization: "Bearer " + apiKey.trim(),
          "content-type": "application/json"
        },
        body: JSON.stringify({ message: apiMessage })
      });
      const body = await response.json().catch(() => ({ error: { message: "The server returned a non-JSON response." } }));
      setApiOutput(JSON.stringify({ status: response.status, headers: {
        requestId: response.headers.get("X-Request-Id"),
        rateLimit: response.headers.get("X-RateLimit-Limit"),
        remaining: response.headers.get("X-RateLimit-Remaining"),
        retryAfter: response.headers.get("Retry-After")
      }, body }, null, 2));
    } catch (error) {
      setApiError(error instanceof Error ? error.message : "Network request failed.");
    } finally {
      setApiLoading(false);
    }
  }

  return <section className="docs-toolbox" aria-label="Developer utilities">
    <nav className="docs-tool-tabs" aria-label="Choose a developer tool">
      {tools.map((tool) => <button key={tool.id} type="button" className={active === tool.id ? "active" : ""} onClick={() => setActive(tool.id)}>{tool.label}</button>)}
    </nav>
    {active === "json" ? <section className="docs-tool-panel">
      <div className="docs-tool-heading"><div><small>UTILITY / 01</small><h2>JSON formatter & validator</h2><p>Parse JSON and produce readable, consistently indented output in this browser.</p></div><span>LOCAL ONLY</span></div>
      <label className="docs-tool-label" htmlFor="okk-json-input">INPUT JSON</label>
      <textarea id="okk-json-input" value={jsonInput} onChange={(event) => setJsonInput(event.target.value)} spellCheck={false} rows={9}/>
      <div className="actions"><button className="button primary" type="button" onClick={formatJson}>FORMAT & VALIDATE</button><button className="button" type="button" onClick={() => { setJsonInput(""); setJsonOutput(""); setJsonError(""); }}>CLEAR</button></div>
      {jsonError ? <p className="docs-tool-error" role="alert">{jsonError}</p> : null}
      {jsonOutput ? <><label className="docs-tool-label" htmlFor="okk-json-output">FORMATTED OUTPUT</label><pre className="docs-tool-output">{jsonOutput}</pre><button className="button" type="button" onClick={() => void navigator.clipboard?.writeText(jsonOutput)}>COPY JSON</button></> : null}
    </section> : null}
    {active === "jwt" ? <section className="docs-tool-panel">
      <div className="docs-tool-heading"><div><small>UTILITY / 02</small><h2>JWT decoder</h2><p>Decode the header and payload locally to inspect claims and timestamps.</p></div><span>NOT VERIFIED</span></div>
      <label className="docs-tool-label" htmlFor="okk-jwt-input">JWT TOKEN</label>
      <textarea id="okk-jwt-input" value={jwtInput} onChange={(event) => setJwtInput(event.target.value)} spellCheck={false} rows={5} placeholder="Paste a token to decode its header and payload…"/>
      <div className="actions"><button className="button primary" type="button" onClick={decodeJwt}>DECODE TOKEN</button><button className="button" type="button" onClick={() => { setJwtInput(""); setJwtOutput(""); setJwtError(""); }}>CLEAR</button></div>
      <p className="docs-tool-warning">Decoding is not signature verification. Do not use this output to authorize users or trust claims.</p>
      {jwtError ? <p className="docs-tool-error" role="alert">{jwtError}</p> : null}
      {jwtOutput ? <pre className="docs-tool-output">{jwtOutput}</pre> : null}
    </section> : null}
    {active === "http" ? <section className="docs-tool-panel">
      <div className="docs-tool-heading"><div><small>UTILITY / 03</small><h2>HTTP status explorer</h2><p>Look up common HTTP response codes and their operational meaning.</p></div><span>REFERENCE</span></div>
      <label className="docs-tool-label" htmlFor="okk-status-code">STATUS CODE</label>
      <input id="okk-status-code" className="docs-tool-input" inputMode="numeric" value={statusCode} onChange={(event) => setStatusCode(event.target.value.replace(/\D/g, "").slice(0, 3))} placeholder="200"/>
      {status ? <div className="docs-status-result"><small>HTTP {statusCode}</small><h3>{status.title}</h3><p>{status.detail}</p></div> : <p className="docs-tool-muted">No entry in the built-in reference for this code yet.</p>}
      <div className="docs-status-list">{Object.entries(statuses).map(([code, item]) => <button type="button" key={code} className={statusCode === code ? "active" : ""} onClick={() => setStatusCode(code)}><b>{code}</b><span>{item.title}</span></button>)}</div>
    </section> : null}
    {active === "api" ? <section className="docs-tool-panel">
      <div className="docs-tool-heading"><div><small>UTILITY / 04</small><h2>OPECLAX.AI API request builder</h2><p>Send a request to the current origin&apos;s authenticated echo sandbox.</p></div><span>LIVE REQUEST</span></div>
      <label className="docs-tool-label" htmlFor="okk-api-key">API KEY — SESSION ONLY</label>
      <input id="okk-api-key" className="docs-tool-input" type="password" autoComplete="off" value={apiKey} onChange={(event) => setApiKey(event.target.value)} placeholder="Paste an OPECLAX.AI key with echo:write scope"/>
      <label className="docs-tool-label" htmlFor="okk-api-message">MESSAGE</label>
      <textarea id="okk-api-message" value={apiMessage} onChange={(event) => setApiMessage(event.target.value)} rows={3} maxLength={2000}/>
      <div className="docs-tool-request-line"><code>POST /api/v1/echo</code><button className="button primary" type="button" disabled={!apiKey.trim() || !apiMessage.trim() || apiLoading} onClick={() => void sendApiRequest()}>{apiLoading ? "SENDING…" : "SEND REQUEST"}</button></div>
      <p className="docs-tool-muted">The key is held in component state only. It is sent to this OPECLAX.AI origin and is not written to localStorage or cookies by this tool.</p>
      {apiError ? <p className="docs-tool-error" role="alert">{apiError}</p> : null}
      {apiOutput ? <><label className="docs-tool-label">RESPONSE</label><pre className="docs-tool-output">{apiOutput}</pre></> : null}
    </section> : null}
  </section>;
}
