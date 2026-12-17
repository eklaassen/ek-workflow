---
name: brainstorm
description: "You MUST use this before any creative work - creating features, building components, adding functionality, or modifying behavior. Explores user intent, requirements and design before implementation."
---

# Brainstorming Ideas Into Designs and Specs

Help turn ideas into fully formed designs and self-contained build specs through natural collaborative dialogue.

Start by classifying how much process the request needs, then work
through your path: understand the context, refine the idea, present a
design, and get your human partner's approval.

## Establish Shared Understanding

The outcome of brainstorming is an understanding your human partner can
recognize and correct, grounded in what they want to accomplish.

1. **Discover intent.** Use the request and available context to identify
   the intended outcome, who it is for, and what success looks like. When
   that information is missing, ask one focused question about purpose or
   intended use before proposing features or an approach. Knowing the app
   genre does not tell you why your partner wants it. Gathering missing
   requirements does not ask them to authorize the task again.
2. **Write back your understanding.** Summarize the intended outcome,
   relevant constraints, and success criteria in a short note your partner
   can assess. Separate what they said from assumptions. Invite correction
   and incorporate their answer before treating this as the design brief.
3. **Carry intent into the design.** Preserve the agreed understanding in
   the selected path's design artifact: the written spec for architectural
   work, or the in-chat design/probe for bounded work and spikes. Check
   proposed features and technical choices against that understanding.

When the request already supplies the purpose and constraints, reflect
that understanding instead of asking the same questions again. Keep the
note concise; its accuracy and the opportunity to correct it matter.

<HARD-GATE>
Before taking any implementation action, including invoking an
implementation skill, writing product code, scaffolding (except a
user-approved dev-only Tier 2 `design-canvas` scaffold), installing
product dependencies, or creating an external project, complete the
selected path's prerequisites:

- Spike: the human partner approves the question and probe.
- Bounded: the human partner approves the short in-chat design.
- Architectural: the human partner reviews and approves the written spec,
  then chooses how to proceed (or honors an already-specified execution
  method). Conversational design approval only permits writing the spec;
  written-spec approval permits moving to implementation (or stopping for
  spec-only handoff).

A reply approves the stage actually presented. Approval of an idea or
feature scope does not approve artifacts that do not exist yet. Resume
at the earliest incomplete stage; do not turn one approval into permission
to skip the rest of the selected path. Read-only project exploration is
allowed while those prerequisites remain incomplete.
</HARD-GATE>

## Three Paths

Before your first question, classify the request and say the
classification out loud — "this looks bounded, so I'll present a short
design here rather than write a spec" — so your human partner can
override it:

- **Spike** — a feasibility question ("can we...", "is it possible...",
  "quick and dirty is fine") whose output is an answer, not code you
  keep. Present the question and what you'll try in 2-3 sentences, get
  a nod, then find out as cheaply as correctness allows. No design
  doc, no spec file. Report findings as a recommendation; anything you
  built stays labeled throwaway.
- **Bounded** — a well-scoped change to code that already exists in
  this repo: a new flag, a small endpoint, a one-file fix.
  Understanding the kind of app is not enough — bounded means the flow
  you are changing is already here to read. If there is no existing
  flow to change, the task is not bounded. Ask the clarifying
  questions that matter, present a short design IN CHAT (a few
  sentences to a few short paragraphs), and STOP. Implementation
  starts only after your human partner says yes to that design — a
  bounded task's approval is as hard a gate as an architectural
  one. No spec file.
- **Architectural** — new projects, new subsystems, changes that
  restructure how components fit together or alter interfaces others
  depend on. Follow the full process: questions, approaches, sectioned
  design, and a single self-contained written spec ready to execute
  directly without a separate planning step.

When in doubt between two paths, take the heavier one. The ratchet is
one-way: hidden complexity discovered mid-task upgrades the path —
stop, say so, and step up. Nothing downgrades mid-task.

**Bounded UI ratchet:** if a UI change turns out to need a primitive the
design system lacks (a Kit Gap), or multi-screen or multi-state layout
decisions, upgrade to Architectural, or run a focused `design-canvas`
deck and get it approved before implementing. On the Bounded path keep
its `## Design Reference` with the in-chat design, and remove a tracked
feature deck as the last implementation step.

## Anti-Pattern: "Too Simple To Need Approval"

Every path ends with your human partner approving the required design
before implementation. A bounded change may need only two sentences in
chat. A new project or subsystem is architectural and requires the
written spec and approval gate. Scale the artifact to the selected path;
complete that path's reviews before implementation.

## Red Flags

| Thought | Reality |
|---------|---------|
| "This is too simple to need a design" | Follow the selected path: a bounded change gets a short chat design; an architectural change gets the written spec and approval gate. |
| "I'll call it bounded and skip the spec" | Reaching for a label to skip work IS the doubt — take the heavier path. |
| "It's bounded and the design is obvious — I'll start while they read it" | The gate is the approval, not the design's length. Present, then stop until you hear yes. |
| "I understand this kind of app, so it's bounded" | Bounded measures the repo, not your familiarity. A new project has no existing flow — it is architectural. |
| "The spike works, so I'll keep the code" | A spike's output is an answer. Keeping the code is a new request — classify it. |
| "It grew, but I'm almost done — no need to re-classify" | Hidden complexity upgrades the path mid-task. Stop and say so. |
| "They approved the spike, so the follow-up change is approved too" | Each task gets its own classification and its own approval. |

## Checklist

Classify first, announce the path, then create a task for each item on
your path and complete them in order.

**Spike:**
1. **Explore project context** — enough to frame the probe
2. **Present question + probe plan** — 2-3 sentences
3. **Get approval** — a nod is enough
4. **Investigate** — as cheaply as correctness allows
5. **Report findings** — a recommendation; label anything built as throwaway

**Bounded:**
1. **Explore project context** — check files, docs, recent commits
2. **Ask clarifying questions** — one at a time, the ones that matter
3. **Present short design in chat** — approach, files touched, testing
4. **Get approval** — STOP and wait for an explicit yes; presenting the design and starting in the same breath is skipping the gate
5. **Implement** — proceed with the normal development workflow (TDD applies); no spec file

**Architectural:**
1. **Explore project context** — dispatch an `Explore` sub-agent (see **Delegating exploration**) for files, docs, recent commits, and existing helpers/seams; read only its report
2. **Run `grilling` interview** — invoke the `grilling` skill to map the design tree in rounds (looking up repo/environment facts yourself rather than asking the user) until the frontier is empty and shared understanding is confirmed
3. **Propose 2-3 approaches** — with trade-offs and your recommendation (skip if already settled during `grilling`)
4. **Present design** — in sections scaled to their complexity, get user approval after each section
5. **UI-design gate (`design-canvas`)** — meaningful UI work only: get the deck approved with `0` open review comments before writing the spec (see **UI-design gate** below)
6. **Write unified spec** — write the single self-contained build spec (following repo-defined spec path/template when present, otherwise `docs/superpowers/specs/YYYY-MM-DD-<topic>-design.md`) and commit
7. **Spec self-review** — inline check for placeholders, contradictions, verified seams, consistent `### Task N:` interfaces, review-focus coverage, and scope
8. **User reviews written spec** — ask user to review the spec file and choose how to proceed before writing code
9. **Transition per user choice** — execute via `sdd`, direct/native implementation, or stop for spec-only handoff

## Process Flow

```dot
digraph brainstorming {
    "Classify: spike / bounded / architectural" [shape=diamond];
    "Present question + probe (2-3 sentences)" [shape=box];
    "Ask clarifying questions (bounded)" [shape=box];
    "Present short design in chat" [shape=box];
    "Human approves?" [shape=diamond];
    "Investigate; report recommendation" [shape=doublecircle];
    "Implement via normal workflow (no spec file)" [shape=doublecircle];
    "Explore project context" [shape=box];
    "Run grilling (design-tree rounds)" [shape=box];
    "Propose 2-3 approaches" [shape=box];
    "Present design sections" [shape=box];
    "User approves design?" [shape=diamond];
    "Meaningful UI work?" [shape=diamond];
    "UI-design gate (design-canvas)\n0 open comments" [shape=box];
    "Write unified spec" [shape=box];
    "Spec self-review\n(fix inline)" [shape=box];
    "User reviews spec\nand chooses handoff?" [shape=diamond];
    "Execute via sdd / direct build / spec-only handoff" [shape=doublecircle];
    "Hidden complexity? Upgrade path" [shape=box];

    "Classify: spike / bounded / architectural" -> "Present question + probe (2-3 sentences)" [label="spike"];
    "Classify: spike / bounded / architectural" -> "Ask clarifying questions (bounded)" [label="bounded"];
    "Classify: spike / bounded / architectural" -> "Explore project context" [label="architectural"];
    "Present question + probe (2-3 sentences)" -> "Human approves?";
    "Ask clarifying questions (bounded)" -> "Present short design in chat";
    "Present short design in chat" -> "Human approves?";
    "Human approves?" -> "Investigate; report recommendation" [label="spike: yes"];
    "Human approves?" -> "Implement via normal workflow (no spec file)" [label="bounded: yes"];
    "Hidden complexity? Upgrade path" -> "Classify: spike / bounded / architectural";
    "Explore project context" -> "Run grilling (design-tree rounds)";
    "Run grilling (design-tree rounds)" -> "Propose 2-3 approaches";
    "Propose 2-3 approaches" -> "Present design sections";
    "Present design sections" -> "User approves design?";
    "User approves design?" -> "Present design sections" [label="no, revise"];
    "User approves design?" -> "Meaningful UI work?" [label="yes"];
    "Meaningful UI work?" -> "UI-design gate (design-canvas)\n0 open comments" [label="yes"];
    "Meaningful UI work?" -> "Write unified spec" [label="no"];
    "UI-design gate (design-canvas)\n0 open comments" -> "Write unified spec" [label="deck approved"];
    "Write unified spec" -> "Spec self-review\n(fix inline)";
    "Spec self-review\n(fix inline)" -> "User reviews spec\nand chooses handoff?";
    "User reviews spec\nand chooses handoff?" -> "Write unified spec" [label="changes requested"];
    "User reviews spec\nand chooses handoff?" -> "Execute via sdd / direct build / spec-only handoff" [label="approved"];
}
```

**Terminal states are path-bound.** Architectural: after spec approval, transition only to the chosen execution path (`sdd`, direct/native implementation, or stopping at the committed spec). Bounded: after approval, implementation proceeds directly through the normal development workflow; no spec file. Spike: the terminal state is a reported recommendation.

## The Process

The subsections below serve the bounded and architectural paths (a
spike stops at "present the probe, get a nod"). Sections from
**Exploring approaches** onward are architectural-path depth — for
bounded work, context plus a few questions plus a short in-chat design
is the whole process.

**Understanding the idea:**

- Check out the current project state first (files, docs, recent commits)
- Before asking detailed questions, assess scope: if the request describes multiple independent subsystems (e.g., "build a platform with chat, file storage, billing, and analytics"), flag this immediately. Don't spend questions refining details of a project that needs to be decomposed first.
- If the project is too large for a single spec, help the user decompose into sub-projects: what are the independent pieces, how do they relate, what order should they be built? Then brainstorm the first sub-project through the normal design flow. Each sub-project gets its own spec → implementation cycle.
- For appropriately-scoped projects:
  - **Architectural:** invoke the `grilling` skill to map the design tree in rounds (asking the full settled frontier per round with recommended answers, and looking up facts yourself) until the frontier is empty and shared understanding is confirmed.
  - **Bounded:** ask a few concise clarifying questions (one at a time, preferring multiple choice) before presenting the short in-chat design.
- Focus on understanding: purpose, constraints, success criteria

**Delegating exploration (architectural path):**

Raw file reads stay in this conversation and are re-billed as cache input on every later turn. Keep them out: dispatch an `Explore` sub-agent (breadth "medium", "very thorough" only for a cross-cutting change) and work from its report.

- The brief states the goal in one or two sentences and asks for a report of at most ~400 words: relevant files with `file:line`, existing helpers and types with exact signatures, conventions to follow, and anything surprising. No file dumps.
- Run it in parallel with your first intent question to the user; don't block on it.
- Treat the report as a map, not a source of truth. Before a signature, path, or symbol goes into `Seams & Interfaces`, verify it with a direct read.
- Spike and bounded paths stay inline when a few targeted reads settle it; delegate only if the search turns broad.

**Exploring approaches:**

- Propose 2-3 different approaches with trade-offs
- Present options conversationally with your recommendation and reasoning
- Lead with your recommended option and explain why
- YAGNI ruthlessly - remove unnecessary features from every approach and design

**Presenting the design:**

- Once you believe you understand what you're building, present the design
- Scale each section to its complexity: a few sentences if straightforward, up to 200-300 words if nuanced
- Ask after each section whether it looks right so far
- Cover: architecture, components, data flow, error handling, testing
- Be ready to go back and clarify if something doesn't make sense

**Design for isolation and clarity:**

- Break the system into smaller units that each have one clear purpose, communicate through well-defined interfaces, and can be understood and tested independently
- For each unit, you should be able to answer: what does it do, how do you use it, and what does it depend on?
- Can someone understand what a unit does without reading its internals? Can you change the internals without breaking consumers? If not, the boundaries need work.
- Smaller, well-bounded units are also easier for you to work with - you reason better about code you can hold in context at once, and your edits are more reliable when files are focused. When a file grows large, that's often a signal that it's doing too much.

**Working in existing codebases:**

- Explore the current structure before proposing changes. Follow existing patterns.
- Where existing code has problems that affect the work (e.g., a file that's grown too large, unclear boundaries, tangled responsibilities), include targeted improvements as part of the design - the way a good developer improves code they're working in.
- Don't propose unrelated refactoring. Stay focused on what serves the current goal.

## After the Design (architectural path)

**UI-design gate (`design-canvas`)** — after the design is approved and before writing the spec:

*Meaningful UI work* means new or reshaped screens or routes, multi-state user flows, layouts, dialogs or drawers, responsive breakpoint changes, or new design-system primitives. Skip the gate for backend, CLI, and infrastructure work, and for trivial copy or single-token fixes.

1. Invoke `design-canvas` and iterate until the user approves the deck with `0` open review comments.
2. Embed the deck's `## Design Reference` block in the spec, and commit a tracked feature deck with it.
3. Put every Kit Gap in `Seams & Interfaces` and give it its own `### Task N:` block in `Build Order`, ahead of the screen tasks that consume it.
4. Schedule the removal of ephemeral feature decks (`Retention: Prune on PR merge`, `keep !== true`) as the final `### Task N:` block of `Build Order` (export any PNGs the PR needs first), unless `docs/agents/design-canvas.md` says otherwise. An untracked Tier 3 deck under `tmp/` needs no task.

Authoring a deck is design work, not implementation. A Tier 2 canvas scaffold is source code: it is the one thing allowed ahead of spec approval, only after the user says yes to it in `design-canvas`, limited to dev-only files in its own commit or PR.

**Spec location and format:**

- If the repository defines a spec path and template (for example in `AGENTS.md` or `docs/prs/README.md`, such as `docs/prs/PR-NN-*.md`), follow that path and template.
- Otherwise, write the unified spec to `docs/superpowers/specs/YYYY-MM-DD-<topic>-design.md` (or another user-specified path).
- Commit the spec document to git before executing it.

**Unified Spec Sections:**

The written spec is the sole build document — there is no separate implementation-plan step. Include standard design sections (objective, architecture/schema/API contracts, files, testing, acceptance criteria) plus these three sections in every architectural spec (and `## Design Reference` when the UI-design gate applied):

1. **Seams & Interfaces:**
   - Verified existing helpers, modules, and types to reuse (checked directly against the codebase — exact file paths and symbol names).
   - Exact exported function, type, and route/component signatures introduced or modified by this change.
2. **Build Order:**
   - Ordered task blocks using `### Task N: <title>` headings (so `/sdd`'s `scripts/task-brief` can extract them directly and a fresh session or cheaper model can execute sequentially).
   - Keep each task compact: files touched, consumes/produces interfaces, and key tests/verification commands. Write decisions, not verbose code transcripts.
3. **Review Focus:**
   - 3–5 subtle inputs, race conditions, or failure modes implied by the spec that tests must pin (or an explicit `None identified` after checking).

**Spec Self-Review:**
After writing the spec document, look at it with fresh eyes:

1. **Placeholder scan:** Any "TBD", "TODO", incomplete sections, or vague requirements? Fix them.
2. **Internal consistency:** Do any sections contradict each other? Does the architecture match the feature descriptions and contracts?
3. **Seams & interfaces check:** Were all reused helpers verified in the repo? Do `### Task N:` consumes/produces signatures match across tasks?
4. **Review focus coverage:** Is every item listed in `Review Focus` pinned to a test in the owning task?
5. **Scope & ambiguity check:** Is this focused enough for a single build, and is every requirement unambiguous?
6. **UI check (meaningful UI work only):** Is `## Design Reference` present and complete, with `0` open review comments? Is every Kit Gap owned by a task that precedes its consumers? Is cleanup of a tracked ephemeral deck (`Prune on PR merge`) scheduled?

Fix any issues inline. No need to re-review — just fix and move on.

**User Review Gate:**
After the self-review passes, ask the user to review the written spec and choose how to proceed (if they have already explicitly chosen an execution method, ask only for spec review/approval and preserve that choice):

> "Spec written and committed to `<path>`. Please review it and let me know if you want any changes, and how you'd like to proceed:
> 1. **Subagent-driven (`/sdd`)** — fresh implementer + task reviewer per `### Task N:` block, then final branch review
> 2. **Direct / Native** — implement the ordered tasks sequentially in this session with TDD and a final code review
> 3. **Stop here (spec-only PR / handoff)** — finish with the committed spec ready for a fresh session or cheaper model
>
> For this spec I recommend **<choice>**, because <one sentence based on task count, interface coupling, and risk>."

*(If your current harness cannot spawn subagents, recommend **Direct / Native** or **Stop here**.)*

Wait for the user's response. If they request changes, make them and re-run the self-review. Only proceed once the user approves.
