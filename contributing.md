- [x] Have you followed the [contributing guidelines](https://github.com/open-source-accessibility/accessibility-toolkit/blob/main/CONTRIBUTING.md)?
- [x] Have you explained what your changes do, and why they add value to the project?

## Accessibility checklist

Accessibility is a priority for Accessibility Toolkit — please review our [Accessibility Statement](/ACCESSIBILITY.md) and confirm the items below that apply to your change. Check **N/A** for any item that doesn't apply (for example, content-only edits with no UI changes).

### Content changes (any change to articles, README, or docs)
- [x] Headings follow a logical hierarchy and don't skip levels (`#`, `##`, `###`, …).
- [x] Link text is unique and descriptive (no "click here" / "read more").
- [x] Images have meaningful alternative text or are marked decorative when appropriate ([alt Decision Tree](https://www.w3.org/WAI/tutorials/images/decision-tree/)).
- [x] Complex images and diagrams have a nearby text alternative.
- [x] Semantic lists are used instead of manually typed numbering.
- [x] Plain language is used; abbreviations are expanded on first use.
- [x] Meaning isn't conveyed by color, position, or styling alone.
- [x] Any embedded video has captions and a transcript.

### UI / code changes (only if you touched markup, styles, or interactive behavior)
- [x] Keyboard navigation works end-to-end (everything interactive is reachable and operable without a mouse).
- [x] Focus states are visible and follow reading order.
- [x] Forms have associated labels.
- [x] Error messages are programmatically associated with their fields.
- [x] Color isn't the only indicator of state, error, or meaning.
- [x] Reduced motion is respected if animations were added (`prefers-reduced-motion`).
- [x] Screen reader behavior was checked at least once (VoiceOver, NVDA, JAWS, or TalkBack).
- [x] Native HTML elements are preferred over custom controls where possible; ARIA is used only when needed.
- [x] Touch targets are at least **24×24 CSS pixels** with adequate spacing.
- [x] Tested with an automated tool (e.g. [Axe DevTools](https://www.deque.com/axe/devtools/extension/#:~:text=Try%20Axe%20DevTools%20Extension%20in%20your%20browser%20of%20choice) or the [GitHub Accessibility Scanner](https://github.com/github/accessibility-scanner)) and any new violations are resolved or explained below.

### Notes
<!-- Optional: Describe any accessibility considerations, known limitations, or items intentionally left for follow-up issues. -->

**Please note: we will close your PR without comment if you do not check the boxes above and provide ALL requested information.**

-----

