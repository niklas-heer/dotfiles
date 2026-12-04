# AI Writing Tells, Context Failures, and Concrete Fixes

Reference examples distilled from Noemi Titarenco's *Why I Hate AI Documentation* (2026), Wikipedia `WP:AISIGNS`, Kobak et al. (2025), Russell et al. (2025), Shaib et al. (2026), ISO 24495-1, ASD-STE100, and Joseph Williams' *Style: Lessons in Clarity and Grace*.

## 1. Context & Mental Model Failures (Fix These First)

| Failure | Bad (Typical AI Output) | Better (Human-Readable) |
| --- | --- | --- |
| Unexplained internal jargon | "Keyword rules inject hidden hearth context entries ahead of matching user messages." | "When a message matches a user-defined keyword rule, the app prepends a hidden note from the Hearth store before sending the message to the model." |
| Abstract math words for normal rules | "Reviewer invariants every pull request must preserve." | "Rules every pull request must follow." |
| Leaked internal history | "The codebase uses several names for some of these things because of earlier renames." | Either give the exact mapping table (`session` in the API = `thread` in the UI), or omit the history if the reader does not need it. |
| Cute / clever headings | "Files worth knowing", "The short version", "Under the hood" | "Important files", "Summary", "How it works" |
| Slogan compression | "The renderer draws the workspace. Electron owns the machine and the network. Kil owns everything an agent does." | "The UI runs in a renderer process, the Electron main process handles OS and network calls, and the Kil service manages agent runs, tools, and approvals." |

## 2. Structure & Sentence Craft (ASD-STE100 + Williams + Minto)

| Failure | Bad | Better |
| --- | --- | --- |
| Buried lead | "After checking the logs, reviewing the lock file, and testing three restarts, it turned out the session expired with HTTP 401." | "The WhatsApp session expired (HTTP 401), so `wacli sync` stopped. I checked the logs and lock file to confirm." |
| Nominalization & passive voice | "The execution of validation checks is performed prior to the submission of commits." | "Run the validation checks before you commit." |
| Synonym drift | "Open the thread. Then check the session state and archive the conversation." | "Open the thread, check its state, and archive the thread." |
| Broken old-before-new cohesion | "A new cache layer is added by the proxy. Latency drops when requests hit this layer." | "The proxy adds a cache layer. When requests hit that cache, latency drops." |
| Idioms for non-native readers | "If you can swing Max later, you'll get way more mileage and rock-solid output." | "If you can get Claude Max later, you get 5x the usage for much less than raw API pricing." |

## 3. Surface AI Tells (English)

- **Em-dash cascades (`—`):** Replace with periods, commas, colons, or parentheses.
- **Negative parallelism / balanced antithesis:**
  - *Bad:* "It's not just a tool, it's a paradigm shift." / "Distribution isn't about content, it's about trust."
  - *Better:* "Getting people to trust and buy it is usually the hard part."
- **Throat-clearing & meta-announcements:** Cut *"Here's the thing:"*, *"It's worth noting that"*, *"Interestingly,"*, *"In today's fast-paced world"*, *"At its core,"*, *"Let's break this down:"*.
- **Excess AI vocabulary (Kobak et al. / WP:AISIGNS / `tropes.fyi`):**
  - *Verbs:* delve, underscore, showcase, foster, harness, leverage, streamline, elevate, revolutionize, navigate (abstract), bolster, catalyze.
  - *Nouns:* tapestry, landscape (abstract), testament, paradigm, interplay, synergy, intricacies, beacon, cornerstone, realm, ecosystem (when vague).
  - *Adjectives/Adverbs:* pivotal, crucial, vibrant, meticulous, seamless, robust (when vague), enduring, transformative, quietly, deeply, fundamentally.
- **Forced triads (rule of three):** Do not pad two real items with a third filler item just for rhythm.
- **Dramatic one-line closers:** Cut standalone epigrams like *"And that changes everything."* or *"That's the real difference."*
- **Chatbot residue:** Cut *"Sure, here is..."*, *"Great question!"*, *"I'd be happy to help with that!"*, *"Let me know if you'd like me to expand on any section!"*.

## 4. Surface AI Tells (German)

- **Throat-clearing & meta-filler:** *"Es ist wichtig zu beachten, dass..."*, *"Zusammenfassend lässt sich sagen..."*, *"Tauchen wir ein in..."*, *"Schauen wir uns genauer an..."*, *"Grundsätzlich gilt..."*.
- **Inflated phrases:** *"spielt eine entscheidende Rolle"*, *"stellt einen Meilenstein dar"*, *"bietet eine nahtlose Integration"*, *"eine Vielzahl von Möglichkeiten"*, *"ganzheitlicher Ansatz"*, *"nachhaltig optimieren"*.
- **Balanced antithesis:** *"Es geht nicht nur um X, sondern auch um Y."* -> State the actual point directly.
- **Anglicized stiff phrasing:** Prefer natural spoken German (*"Das spart dir viel Zeit"* over *"Dies ermöglicht eine signifikante Zeitersparnis"*).

## 5. Medium Calibration

| Medium | Formatting | Tone & Length |
| --- | --- | --- |
| **Thread reply to Niklas** | Plain short paragraphs, compact bullets only when listing 3+ concrete items. | Direct, honest about gaps, answer first, concrete next step. |
| **WhatsApp / Slack / casual email** | No Markdown headings or bold labels. Use plain lead-ins (`On X:`, `About Y:`) and short paragraphs. | Warm, natural contractions, light emoji only if Niklas uses them with that person. |
| **PR description / issue / review** | Short summary first, then crisp bullets for changes, risks, and verification. | Concrete file/behavior references, zero fluff, no sales pitch. |
| **Docs / README / guide** | Normal headings, defined terms, real commands/examples, scannable layout. | Self-contained for a cold reader; follow ASD-STE100 + ISO 24495-1. |
| **Blog post / launch post** | Defer to `blog-writing` / `launch-post` for full voice sampling and visual plan. | Keep all Layer 1-3 clarity rules underneath. |
