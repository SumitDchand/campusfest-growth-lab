# Open-source chatbot research and reuse decision

Research date: 29 November 2026. This is a ranked shortlist for **CampusFest Growth Lab**, not a claim that these are the world's five best projects. The workspace initially contained assignment and reference documents, with no application to preserve. The selected implementation uses React, TypeScript, a Cloudflare Worker/D1 backend, `ai@6` and `@ai-sdk/openai@3`.

The ranking prioritizes data-grounded tool calling (30%), fit with the deployment/runtime (25%), implementation and maintenance evidence (20%), integration effort (15%), and licensing clarity (10%). Scores below are engineering judgments on a 1–5 scale, not benchmark measurements. Stars were not used.

| Rank | Project | Tool/data fit | Runtime fit | Quality/maintenance | Ease | Licensing | Weighted score |
|---|---|---:|---:|---:|---:|---:|---:|
| 1 | [Vercel AI SDK](https://github.com/vercel/ai) | 5 | 5 | 5 | 5 | 5 | 5.00 |
| 2 | [assistant-ui](https://github.com/assistant-ui/assistant-ui) | 3 | 5 | 4 | 4 | 5 | 4.05 |
| 3 | [LangGraph](https://github.com/langchain-ai/langgraph) | 5 | 2 | 5 | 2 | 5 | 3.80 |
| 4 | [WrenAI](https://github.com/Canner/WrenAI) | 5 | 2 | 4 | 2 | 4 | 3.50 |
| 5 | [Vanna](https://github.com/vanna-ai/vanna) | 5 | 2 | 1 | 2 | 5 | 3.00 |

## 1. Vercel AI SDK: selected runtime dependency

TypeScript SDK with provider adapters, typed tools, conversational messages, text generation and streaming. The inspected [`generate-text.ts`](https://github.com/vercel/ai/blob/main/packages/ai/src/generate-text/generate-text.ts) separates tool parsing/execution, stop conditions, retries, abort signals, response messages and errors. That separation fits bounded server tools whose calculations remain application code. It provides no attendee schema or D1 business logic; we must implement those.

Maintenance evidence: the [release page](https://github.com/vercel/ai/releases) showed `ai@6.0.339` and `ai@7.0.184` releases dated 27 November, with linked commits. We use the 6.x dependency line, not an untested upgrade to the latest major. `main` source may differ from installed 6.x, so local type checking and runtime tests remain necessary.

License: [Apache-2.0](https://github.com/vercel/ai/blob/main/LICENSE), Copyright Vercel. Preserve the license and applicable notices when redistributing dependencies; identify modified upstream files if any. We consume the package rather than copying its internals. Provider service access and API costs are separate from the code license.

## 2. assistant-ui: useful UI reference, not installed

TypeScript/React primitives and runtime adapters cover threads, messages, composers, streaming, errors, and inline approvals. Its [README](https://github.com/assistant-ui/assistant-ui/blob/main/README.md) distinguishes UI integration from backend services and optional managed persistence. The inspected [`useChatRuntime.ts`](https://github.com/assistant-ui/assistant-ui/blob/main/packages/ai-sdk/src/runtime/useChatRuntime.ts) composes per-thread runtime, transport, scope and history adapters. These are useful patterns for conversation identity and isolating transport from display.

Maintenance evidence: the [release page](https://github.com/assistant-ui/assistant-ui/releases) showed several package releases dated 24 November, including `setup-agent@0.2.3`. These demonstrate active release work, not a guarantee that every adapter is defect-free.

License: [MIT](https://github.com/assistant-ui/assistant-ui/blob/main/LICENSE). Copied source would require retaining copyright and permission notices. No source or package was copied here. A compact custom chat panel fits the existing product screen and avoids another runtime adapter. Backend permissions, analytics and confirmation enforcement still belong to our application regardless of chat UI choice.

## 3. LangGraph: orchestration reference, not installed

The Python repository supplies stateful workflow orchestration, persistence/checkpoint concepts and tool execution. [`ToolNode`](https://github.com/langchain-ai/langgraph/blob/main/libs/prebuilt/langgraph/prebuilt/tool_node.py) explicitly separates tool schemas, injected state/store, execution, error handling and message outputs. This informed the distinction between read tools and proposed actions in our application. A Python service would add an additional runtime to the chosen Worker architecture; a graph engine is unnecessary for this bounded analyst loop.

Maintenance evidence: [releases](https://github.com/langchain-ai/langgraph/releases) included `langgraph==1.2.24` dated 20 November and CLI `0.4.44` dated 25 November, with linked fixes. The [package manifest](https://github.com/langchain-ai/langgraph/blob/main/libs/langgraph/pyproject.toml) declares Python dependencies and supported versions.

License: [MIT](https://github.com/langchain-ai/langgraph/blob/main/LICENSE). No copied code or dependency. This is architectural learning, not a claim that CampusFest uses LangGraph or inherits its checkpoint guarantees. A separately maintained JavaScript implementation exists, but this research did not audit it or select it.

## 4. WrenAI: semantic definitions reference, not installed

WrenAI's [current README](https://github.com/Canner/WrenAI/blob/main/README.md) describes a governed semantic/context layer, with reviewable metric definitions and approved joins. The [LangChain SDK documentation](https://github.com/Canner/WrenAI/blob/main/sdk/wren-langchain/README.md) exposes query, dry-plan, model discovery and optional memory tools. This is relevant to trustworthy BI, but its Python/Rust/DataFusion toolchain adds deployment and modelling work for a small D1 application.

The inspected [release notes](https://github.com/Canner/WrenAI/releases) show semantic-core `0.5.2` on **2026-11-25**, including fixes for model identity and primary-key handling. Those are relevant maintenance signals. We inspected docs, integration examples and release changes; we did not run its full engine or audit all source.

Licensing requires care: the [root license map](https://github.com/Canner/WrenAI/blob/main/LICENSE) assigns Apache-2.0 to core/SDK/skills/examples and CC BY 4.0 to docs. It includes a future-AGPL notice and says published package manifests govern package artifacts. Do not describe the entire repository as uniformly Apache. No code or documentation was copied. We implement local explicit metric definitions and approved query operations instead.

## 5. Vanna: strong data-chat fit, excluded due to archive/runtime fit

Vanna's [README](https://github.com/vanna-ai/vanna/blob/main/README.md) describes a Python agent, SQL runners, user-aware tools, FastAPI/Flask integration, conversation flow and a streaming web component. The inspected [`run_sql.py`](https://github.com/vanna-ai/vanna/blob/main/src/vanna/tools/run_sql.py) injects the runner and returns structured results/errors. It also handles non-SELECT statements, so adopting it without a deliberate permission boundary would not satisfy our no-unconfirmed-write requirement.

Maintenance evidence: the [repository](https://github.com/vanna-ai/vanna) explicitly states that its owner archived it on **29 March 2026**. It is therefore ranked below actively maintained options despite its excellent topic fit. We did not infer current maintenance from popularity or older tutorials.

License: [MIT](https://github.com/vanna-ai/vanna/blob/main/LICENSE), copyright Vanna.AI. No copied source or dependency. We reuse the conceptual separation of SQL/data access from language generation, but expose bounded application tools instead of unrestricted generated SQL.

## What we actually reuse and own

- **Installed reuse:** Vercel AI SDK `ai@6` for the model/tool loop and `@ai-sdk/openai@3` for the OpenAI adapter. Exact resolved versions belong in the dependency lockfile. This is functional package reuse, not a decorative attribution.
- **Patterns studied:** thread/transport separation from assistant-ui; state/tool boundaries from LangGraph; explicit business meanings from WrenAI; structured data-tool results and errors from Vanna. Their code was not copied.
- **Original project code:** attendee metric engine, data import, date snapshots, approved dataset queries, action proposal/confirmation flow, D1 persistence, task management, visual interface and assignment-specific prompts.
- **Data boundary:** the model receives current tool outputs. The backend computes important ratios and deduplications. No arbitrary SQL execution tool is exposed to the model. An AI-proposed task remains a proposal until the user confirms it through a validated endpoint.
- **Conversation and streaming:** history is an application responsibility. The SDK supports streaming, but a particular UI should only claim streaming if the implemented response transport actually streams. Completed-response loading states are valid but must be described accurately.
- **Scope of review:** documentation/source spot checks and maintenance evidence, not a security certification or a comparative performance benchmark. Library reuse does not replace our tests for dates, duplicate IDs, invalid arguments, persistence, changed data, and unconfirmed actions.

The chosen architecture keeps the familiar TypeScript runtime, reuses the provider/tool machinery, and concentrates custom work on the evaluator-sensitive parts: correct attendee definitions, current records, transparent assumptions and confirmed execution.
