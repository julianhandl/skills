---
name: technical-writing
description: Draft, revise, and review technical documentation using authoritative sources, clear structure, and an independent review of the exact text. Use for specifications, guides, procedures, reference material, and outlines.
---

# Technical writing

Use these defaults for new documents and revisions, including outline work. Follow governing local instructions for language, format, source precedence, and review. This skill does not relax a required workflow or authorize file changes.

## Roles and sequence

The coordinator commissions discovery, briefs the writer, and sends the exact candidate to an independent reviewer. The writer drafts and revises within the brief. The reviewer checks the candidate and reports findings without editing it. The coordinator decides how to resolve findings, arranges any re-review, and delivers the final candidate. These are roles, not tool or agent names. Follow local requirements for who fills them.

## Discover the brief

Start with discovery before assigning the draft. Identify the audience, what readers need to understand or do, the requested scope, and the expected maturity. An outline, a logical design, and an implementation reference need different levels of detail. Review the governing instructions, existing text, and relevant sources. Give the writer the discovery results, the agreed brief, and the source excerpts needed for the assignment. Set the candidate language and the review response language independently in the briefing. Default the review response to the candidate language unless governing instructions or the brief specify otherwise. Resolve gaps that block drafting before proceeding.

Use the authority designated for the claim. Distinguish confirmed decisions and verified current behavior from targets, historical snapshots, and proposals. Do not let older proposals override current decisions or use plans as proof of live behavior. Keep material conflicts visible and cite stable source locations. If the evidence does not settle a conflict, state what remains uncertain. Do not invent a reconciliation, ownership, or a guarantee.

## Write for the reader

Use the pyramid principle. State the answer, decision, or outcome first, then explain why it matters and how it works. When a summary is in scope, make it useful on its own. Give each section one purpose and each fact one primary home. Use short, descriptive headings. Keep outline work to headings and do not add detail beyond the agreed maturity.

Default to short paragraphs and complete sentences in natural order. Avoid sentence fragments and dashes as sentence punctuation in explanatory prose. Vary openings without swapping precise technical terms for synonyms. Remove filler and split sentences with nested clauses, but keep the conditions, limits, and error behavior readers need. Preserve required syntax in identifiers, commands, code, diagrams, and exact names.

Use paragraphs for explanations. Use numbered steps for procedures where order matters. Put prerequisites before the steps, warnings before risky actions, and checks where readers need to confirm the result. Use bullets for genuinely unordered items that readers need to scan. Use a table for a useful comparison or lookup, not as a substitute for an explanation. Keep diagrams that clarify relationships or flows, and use prose to explain their implications rather than repeat them. Apply local format rules first.

When describing a system or process, name who or what owns each relevant decision, action, or data set. Separate what changes from what stays. Use a representative flow to show the trigger, participating actors or components, handoffs, and outcome or return path. Include material exceptions without implying that every case follows the same route. Explain benefits through the mechanism and its limits, not through promised savings or generic claims.

## Review the exact candidate

Have the writer check scope, maturity, evidence, and clarity before handoff. Freeze the exact text of every in-scope file or section and identify that version with a stable identifier such as a digest or an immutable revision. Give the independent reviewer a packet with the frozen candidate, its identifier, scope, audience, maturity, governing rules, candidate language, and review response language. Specify the mode: initial review, re-review, or optional readback only. For re-review, also include the prior candidate identifier, prior findings, the coordinator's dispositions with reasons, and a diff or equivalent comparison against the prior candidate. Use the [reviewer prompt](references/reviewer.md).

For source review, include governing source excerpts or authorized pointers with locations and precedence. Share only material authorized for the recipient and review environment. The reviewer uses only the sources or authorized pointers in the packet and reports claims that cannot be checked as unverified, not as errors.

Run one blind initial review. Keep the author's intended takeaway out of the packet. The reviewer restates the key point in their own words and gives a source-based verdict and findings in the same response. The coordinator retains the original readback unchanged and may share the intended takeaway after the response. A mismatch signals what the text communicates. It does not establish a factual error, and a readback alone cannot establish readiness.

Restrict reviewer tools to read and search where the environment supports it. Otherwise, instruct the reviewer not to edit files and verify the candidate's identity after the review against the frozen version. A prompt states the restriction but does not enforce permissions.

Use distinct available agents or contexts for discovery, drafting, and review. Keep the drafting discussion out of the separate review context to reduce anchoring. The writer and reviewer may use the same model, but they can share blind spots. Base factual verdicts on the governing evidence. Use the evidence limits and the risk of error to decide whether to add validation by a stronger model or a human reviewer. If subagents are unavailable and local rules allow it, use a human reviewer who did not draft the text or a fresh session. Use an explicitly labeled single-context self-check only if allowed. It is not independent review. Report any required review that could not be completed.

### Claude Code

A small reviewer model can gauge legibility. A legibility check does not replace source review. When supported, you can select a small reviewer model with `model: "haiku"` on the `Agent` call or with `model: haiku` in a dedicated reviewer agent's frontmatter. Use a general-purpose subagent if no dedicated reviewer role is available. If model selection is unavailable, use an available or inherited model. Model choice is optional. See [Claude Code model selection](https://code.claude.com/docs/en/sub-agents#choose-a-model).

## Resolve findings and deliver

The coordinator decides which findings to accept or reject and records a reason for each. The coordinator sends accepted corrections and their scope to the writer. The writer makes the smallest supported changes, preserves unrelated text, and reports any correction that needs more evidence or a decision. A change is substantive if it can affect the reader's understanding or actions, the scope or coverage, a technical claim, a requirement, an ownership boundary, a flow, or the evidence supporting a claim. The coordinator freezes the revised candidate and sends the re-review packet to the same independent reviewer or to another reviewer in a separate context from drafting.

If the takeaway changed, the coordinator may ask a fresh reviewer context for a blind readback before sharing the dispositions. Withhold the intended takeaway as well. The reviewer stops after the readback without checking sources or giving a readiness verdict. This optional check does not replace re-review.

The reviewer verifies accepted corrections, checks the coordinator's rationale where it affects a material finding, and checks substantive changes for new defects. The reviewer states which findings remain unresolved. A focused recheck can cover the final candidate if the reviewer accounts for all differences from the prior candidate, checks changed and affected passages, and confirms that the earlier review still applies to the rest. The coordinator decides how to resolve the remaining findings and repeats re-review only for material unresolved findings or new changes that need re-review.

Before delivering the candidate as final, the coordinator must obtain independent review of all substantive changes in that exact version. Do not transfer a verdict to an unreviewed version. If review is outstanding, identify what was not reviewed and why. Report completed checks, unresolved findings, and verification limits without claiming that the candidate passed final review. If a required role or input is blocked, disclose that the workflow is incomplete rather than substituting a different check without saying so.
