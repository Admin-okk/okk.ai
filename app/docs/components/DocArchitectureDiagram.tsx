export default function DocArchitectureDiagram() {
  return (
    <div className="architecture-visual" role="img" aria-label="Architecture flow: browser request enters Cloudflare Worker, the Worker validates and routes it, then reads or writes D1 and returns a response">
      <svg viewBox="0 0 960 390" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <marker id="okk-arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0 0 L6 3 L0 6" fill="none" stroke="#c4f279" strokeWidth="1.2"/></marker>
          <linearGradient id="okk-node" x1="0" x2="1"><stop offset="0" stopColor="#151b14"/><stop offset="1" stopColor="#0c100d"/></linearGradient>
        </defs>
        <g fill="none" stroke="#c4f279" strokeWidth="1.5" markerEnd="url(#okk-arrow)">
          <path d="M190 170 H285"/><path d="M475 170 H570"/><path d="M665 205 V285 H475"/><path d="M285 285 H190 V205"/>
        </g>
        <g fill="none" stroke="#414b3c" strokeDasharray="5 7"><path d="M380 205 V285"/><path d="M760 170 H850"/></g>
        <g>
          <rect x="20" y="125" width="170" height="90" fill="url(#okk-node)" stroke="#46513e"/>
          <rect x="285" y="125" width="190" height="90" fill="url(#okk-node)" stroke="#c4f279"/>
          <rect x="570" y="125" width="190" height="90" fill="url(#okk-node)" stroke="#46513e"/>
          <rect x="285" y="285" width="190" height="72" fill="#101315" stroke="#46513e"/>
        </g>
        <g fill="#f3f5f1" fontFamily="JetBrains Mono, monospace" textAnchor="middle">
          <text x="105" y="160" fontSize="12">01 / CLIENT</text><text x="105" y="185" fontSize="18" fontWeight="600">Browser</text>
          <text x="380" y="160" fontSize="12" fill="#c4f279">02 / EDGE</text><text x="380" y="185" fontSize="18" fontWeight="600">Cloudflare Worker</text>
          <text x="665" y="160" fontSize="12">03 / DATA</text><text x="665" y="185" fontSize="18" fontWeight="600">D1 Database</text>
          <text x="380" y="313" fontSize="11">04 / RESPONSE</text><text x="380" y="337" fontSize="15">JSON / HTML</text>
        </g>
        <g fill="#9ca79a" fontFamily="JetBrains Mono, monospace" fontSize="10">
          <text x="215" y="155">HTTPS</text><text x="495" y="155">QUERY</text><text x="685" y="270">READ / WRITE</text><text x="202" y="270">RETURN</text>
        </g>
        <circle r="4" fill="#c4f279"><animateMotion dur="4s" repeatCount="indefinite" path="M190 170 H285 H475 H570"/></circle>
        <circle r="3" fill="#c4f279" opacity=".65"><animateMotion dur="4s" begin="2s" repeatCount="indefinite" path="M570 170 H475 H285 V285"/></circle>
      </svg>
      <div className="architecture-caption"><span><i/> REQUEST PATH</span><span>Illustrates the documented service boundary; not a live telemetry view.</span></div>
    </div>
  );
}
