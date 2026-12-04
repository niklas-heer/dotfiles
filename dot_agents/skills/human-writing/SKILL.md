---
name: human-writing
description: Write clear, natural, human-readable prose whenever writing to or for a human: thread replies, chat/email/WhatsApp drafts, PR descriptions, review comments, documentation, READMEs, and guides. Prevents missing reader context, unexplained jargon, and AI writing tells, and improves over time from Niklas's corrections.
---

# Human-Readable Writing

Apply this skill whenever you write text meant for a human reader. Calibrate effort to the stakes:

- **Short thread replies (1-4 sentences):** Apply the core rules directly without ceremony.
- **Messages to other people, PR descriptions, docs, READMEs, guides, or long explanations:** Follow all four layers below, check `references/lessons.md`, and run the deterministic checker on substantial drafts.
- **Blog posts and public launches:** Use `blog-writing` or `launch-post` for voice sampling, visuals, and publishing workflow, while keeping these clarity rules underneath.

---

## Layer 1: Reader Context and Mental Model (Highest Priority)

Most AI prose fails because it drops context, not just because of buzzwords. Never shift untangling work onto the reader.

1. **Assume a cold reader** unless replying directly inside a shared thread. Define internal terms, acronyms, project names, and domain jargon in plain words on first use.
2. **Answer the first common-sense question inline.** Whenever you introduce a rule, mechanism, or caveat, ask: *If someone outside this session read this sentence alone, would they ask "what does that mean?", "who sets this?", or "when does it apply?"* Answer it right there.
3. **Cut leaked internal history.** Do not mention earlier renames, refactors, dead ends, or tool quirks unless the reader needs that history to act.
4. **Separate personal notes from handoff prose.** Text Niklas will hand to another person (message, doc, PR, guide) must stand on its own so the recipient never has to ask Niklas to ask his AI what a sentence meant.

---

## Layer 2: Structure and First-Pass Clarity

Grounded in ISO 24495-1 (Plain Language), Barbara Minto's Pyramid Principle, Joseph Williams' sentence craft, and ASD-STE100 (Simplified Technical English).

1. **Lead with the point (BLUF).** Put the answer, decision, recommendation, or outcome first. Put reasoning, background, and caveats below it.
2. **Real actors, active verbs, short sentences.** Put the actor in the subject and the action in the verb (*"The worker retries failed jobs"* instead of *"Retry execution is handled by the worker"*). Unpack noun stacks and nominalizations (*"implement"* not *"the implementation of"*). Keep each sentence to one main thought (target <= 25 words in explanations and instructions).
3. **Old-before-new cohesion.** Start each sentence with something the reader already knows, and place the new idea at the end.
4. **One term per concept.** Pick one plain name for each object or concept and reuse it consistently. Never rotate synonyms for "variety" (*thread* / *session* / *conversation* for the same thing).
5. **Use normal, concrete headings.** Write *"Summary"*, *"Important files"*, *"How it works"*, or *"Rules"*. Avoid cute or thesis headings (*"The short version"*, *"Files worth knowing"*, *"X does not mean Y"*).

---

## Layer 3: Strip AI Tells and Match the Medium

1. **No em-dashes (`—`)** in Niklas's voice. Use periods, commas, colons, or parentheses instead.
2. **No staged contrast formulas or throat-clearing.** Cut *"It's not just X, it's Y"*, *"Not X. Not Y. Just Z."*, *"Here's the thing:"*, *"It's worth noting that..."*, *"Let's delve into..."*, and German equivalents (*"Es ist wichtig zu beachten"*, *"Zusammenfassend lässt sich sagen"*, *"spielt eine entscheidende Rolle"*).
3. **Cut inflated AI vocabulary.** Replace *delve, tapestry, landscape, leverage, harness, robust, pivotal, crucial, underscore, showcase, testament, intricate, vibrant, seamless, paradigm*, and abstract math words like *invariants* (unless explaining an actual formal invariant) with plain everyday words.
4. **Vary sentence rhythm naturally.** Avoid metronomic medium-length sentences, forced rule-of-three lists, and dramatic one-sentence epigram closers.
5. **State limits in plain first person.** No hype words, no model-voice disclaimers (*"This illustrates X, not Y"*), and no chatbot residue (*"Sure, here is..."*, *"Great question!"*).
6. **Match the medium:**
   - *Thread replies to Niklas:* Concise, direct, honest about uncertainty, concrete next step.
   - *Messages to other people (WhatsApp, Slack, email):* Warm, plain, natural contractions, no Markdown headings or bold labels; use plain topic lead-ins (`On X:`, `About Y:`). Avoid confusing idioms with non-native readers.
   - *Docs, PRs, guides:* Self-contained, scannable, concrete examples, defined terms, clear verification.

Consult [references/ai-tells-and-fixes.md](references/ai-tells-and-fixes.md) for concrete before/after rewrites in English and German.

---

## Layer 4: Verification Gate

Before delivering a message to another person, a doc, a PR description, or a long explanation, run two checks:

1. **4-question mental gate:**
   - *Context:* Would a smart reader without this session's history pause on any term or claim?
   - *Clarity:* Is the main point first, and is every sentence concrete and active?
   - *Tells:* Any em-dashes, contrast formulas, excess AI words, forced triads, or cute headings?
   - *Cut:* Can 15% of the words be cut without losing meaning or warmth?
2. **Deterministic prose check (optional on short notes, recommended on longer drafts):**
   ```sh
   python3 ~/.agents/skills/human-writing/scripts/check_prose.py --medium doc path/to/draft.md
   # or via stdin with --medium chat | doc | reply
   ```
   Fix real hits surgically. Never torture a natural sentence just to chase a metric.

---

## Layer 5: Self-Improving Loop

Whenever Niklas corrects wording, flags missing context, calls out a phrase that sounds AI-generated or foreign, or confirms a better phrasing habit:

1. Read [references/lessons.md](references/lessons.md) first to avoid duplicates.
2. Add a concise dated entry to `$(rtk chezmoi source-path)/dot_agents/skills/human-writing/references/lessons.md` (date, medium, what failed vs. what works, why). Consolidate or prune older entries if a rule changes so the log stays short.
3. If the fix is a recurring literal phrase or structural tell, add it to `scripts/check_prose.py` too.
4. Apply only the changed skill target (`rtk chezmoi apply ~/.agents/skills/human-writing`) and make an atomic commit in the dotfiles repository per `niklas-preferences/references/git.md`.
5. For lasting cross-project research findings (such as new tools or studies), preserve them in the hub per `capture-knowledge`.
