import Link from "next/link";

const waysToContribute = [
  { number: "01", title: "Write and improve docs", description: "Clarify guides, correct examples, improve API references and make technical concepts easier to learn.", action: "Explore documentation", href: "/docs" },
  { number: "02", title: "Contribute code", description: "Review issues, propose focused changes, improve accessibility and help maintain open-source tools.", action: "Browse repositories", href: "https://github.com/zskbot/okk", external: true },
  { number: "03", title: "Translate and localize", description: "Help make developer knowledge useful across languages, regions and different levels of experience.", action: "Join the discussion", href: "https://github.com/zskbot/okk/discussions", external: true },
  { number: "04", title: "Help other builders", description: "Share practical answers, report problems with clear steps and welcome new contributors.", action: "Visit support", href: "/support" }
];

const languages = ["English", "Français", "日本語", "한국어", "Español", "Português", "Русский", "简体中文", "繁體中文", "العربية", "हिन्दी", "தமிழ்", "ქართული", "עברית", "বাংলা", "Türkçe"];

export default function CommunityPage() {
  return <main className="shell community-page">
    <header className="topbar community-topbar">
      <Link className="wordmark" href="/">OKK<span> / COMMUNITY</span></Link>
      <nav aria-label="Community navigation"><Link href="/">Home</Link><Link href="/docs">Documentation</Link><Link href="/support">Support</Link><Link href="/dashboard">Dashboard</Link></nav>
      <Link className="topbar-cta" href="https://github.com/zskbot/okk" target="_blank" rel="noreferrer">Contribute <span>↗</span></Link>
    </header>

    <section className="community-hero">
      <div className="eyebrow"><span className="status-pulse" /> OPEN KNOWLEDGE / GLOBAL COMMUNITY</div>
      <div className="welcome-languages" aria-label="Welcome in multiple languages"><span>WELCOME</span><span>BIENVENUE</span><span>ようこそ</span><span>환영합니다</span><span>BIENVENIDO</span><span>欢迎</span></div>
      <h1>Knowledge is<br /><em>better shared.</em></h1>
      <p>A place for developers, writers, educators and curious minds to learn together, improve the web and make technical knowledge more accessible to everyone.</p>
      <div className="actions"><a className="button primary" href="https://github.com/zskbot/okk" target="_blank" rel="noreferrer">Contribute on GitHub ↗</a><Link className="button" href="/docs">Explore the docs →</Link></div>
      <div className="community-hero-note"><span>OPEN TO EVERYONE</span><span>CODE · DOCS · TRANSLATION · SUPPORT</span></div>
    </section>

    <section className="community-mission">
      <div className="community-side-label">01 / THE MISSION</div>
      <div className="community-mission-content"><div className="eyebrow">A BETTER WEB STARTS WITH SHARED KNOWLEDGE</div><h2>Give every builder<br />a place to begin.</h2><p>Open documentation projects show what a global community can achieve. MDN Web Docs is one of the best-known examples: a collaborative, open resource for understanding web standards and technologies.</p><p>OKK shares that spirit at the developer-platform level: clear technical references, approachable tools and a welcoming path for people who want to contribute.</p><a className="text-link" href="https://developer.mozilla.org/" target="_blank" rel="noreferrer">Explore MDN Web Docs <span>↗</span></a></div>
      <aside className="mission-card"><small>THE OPEN WEB PRINCIPLE</small><strong>Learn openly.<br />Build together.<br />Leave it better.</strong><span>KNOWLEDGE SHOULD BE ACCESSIBLE.</span></aside>
    </section>

    <section className="community-contribute">
      <div className="community-section-heading"><div><div className="eyebrow">02 / GET INVOLVED</div><h2>There is a place<br />for your contribution.</h2></div><p>You do not need to be an expert to make a meaningful contribution. Start with one improvement and grow from there.</p></div>
      <div className="contribution-grid">{waysToContribute.map(item => <article className="contribution-card" key={item.number}><small>{item.number} / CONTRIBUTION</small><h3>{item.title}</h3><p>{item.description}</p>{item.href.startsWith("https://") ? <a href={item.href} target="_blank" rel="noreferrer">{item.action} ↗</a> : <Link href={item.href}>{item.action} →</Link>}</article>)}</div>
    </section>

    <section className="community-guidelines">
      <div><div className="eyebrow">03 / COMMUNITY VALUES</div><h2>Constructive by default.</h2><p>Great communities are built through respectful collaboration. Be curious, assume good intent, explain your reasoning and make space for different perspectives.</p></div>
      <div className="guideline-list"><div><b>01</b><span><strong>Be respectful</strong><small>Disagree with ideas, not people.</small></span></div><div><b>02</b><span><strong>Be specific</strong><small>Share context, reproducible steps and useful feedback.</small></span></div><div><b>03</b><span><strong>Be inclusive</strong><small>Welcome beginners and contributors from every background.</small></span></div><div><b>04</b><span><strong>Keep learning</strong><small>Document what you discover so others can benefit.</small></span></div></div>
    </section>

    <section className="community-languages">
      <div className="eyebrow">04 / A GLOBAL COMMUNITY</div><h2>Many languages.<br /><em>One open web.</em></h2><p>Localization makes knowledge easier to access. These languages represent a starting point for a more inclusive developer experience.</p>
      <div className="language-grid">{languages.map((language,index)=><span key={language}><b>{String(index+1).padStart(2,"0")}</b>{language}</span>)}</div>
    </section>

    <section className="community-resources">
      <div><div className="eyebrow">05 / EXPLORE THE ECOSYSTEM</div><h2>Keep learning.<br />Keep contributing.</h2></div>
      <div className="resource-links"><a href="https://developer.mozilla.org/en-US/docs/MDN/Community/Our_repositories" target="_blank" rel="noreferrer"><span>MDN REPOSITORIES</span><strong>Explore the projects behind MDN</strong><i>↗</i></a><a href="https://github.com/mdn/mdn-community/blob/main/CODE_OF_CONDUCT.md" target="_blank" rel="noreferrer"><span>COMMUNITY GUIDELINES</span><strong>Read the MDN participation guidelines</strong><i>↗</i></a><a href="https://developer.mozilla.org/en-US/docs/MDN/Community/Communication_channels" target="_blank" rel="noreferrer"><span>COMMUNICATION</span><strong>Find MDN community channels</strong><i>↗</i></a><Link href="/support"><span>OKK SUPPORT</span><strong>Get help with the OKK platform</strong><i>→</i></Link></div>
    </section>

    <section className="community-end"><div className="eyebrow">YOUR NEXT STEP</div><h2>Make the web a little better today.</h2><p>One thoughtful edit, one helpful answer or one shared idea can make a difference.</p><a className="button primary" href="https://github.com/zskbot/okk" target="_blank" rel="noreferrer">Join us on GitHub ↗</a></section>
    <footer className="home-footer"><span>OKK · COMMUNITY</span><div><Link href="/">Home</Link><Link href="/docs">Docs</Link><Link href="/support">Support</Link><a href="https://developer.mozilla.org/" target="_blank" rel="noreferrer">MDN ↗</a></div><span>OPEN KNOWLEDGE, SHARED</span></footer>
  </main>;
}
