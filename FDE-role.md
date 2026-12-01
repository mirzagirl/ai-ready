# FDE Role: Forward Deployed Engineer

## What the video is about

The video explains the Forward Deployed Engineer (FDE) role, focusing on AI companies: what the job involves, the skills it combines, how to prepare, and what interviews may assess.

Its central idea is that an impressive AI demo still needs engineering to work with a customer's real data, legacy systems, permissions, and business processes. An FDE helps turn that demo into a useful production application.

Some occurrences of “PhD” and “FTE” in the supplied transcript appear to be transcription errors for “FDE.”

## What is an FDE?

An FDE is a software engineer who works closely with customers to implement and adapt a company's technology to solve real business problems.

The role combines:

- **Software engineering:** build, integrate, deploy, and debug applications.
- **Customer communication:** understand requirements, demonstrate solutions, and explain tradeoffs.
- **Product judgment:** identify the right problem, prioritize useful features, and measure results.
- **Ownership:** follow the implementation through deployment, adoption, and operational issues.

FDE roles are broader than AI. This video concentrates on applying existing AI models and products inside customer environments. The exact responsibilities, travel expectations, and operational duties vary by employer.

## Example: an AI assistant for a support team

A customer says: “Our support team spends too much time searching internal documents. Can AI help?”

An FDE would:

1. Talk to support staff and understand the existing workflow.
2. Define a success metric, such as time spent finding a correct answer.
3. Inspect the documents, data quality, access permissions, and existing support tools.
4. Build an application that retrieves relevant information and generates answers with source references.
5. Test answer quality, handle missing information and failures, and enforce access controls.
6. Deploy the application, monitor it, gather feedback, and measure whether it improves the workflow.

The work includes both writing code and helping people make decisions about the solution.

## Skills you need

| Area | What to learn |
| --- | --- |
| Software engineering | A strong programming language, APIs, SQL, databases, Git, debugging, testing, deployment, and system design |
| Applied AI | Model APIs, prompting, structured outputs, retrieval-augmented generation (RAG), tool calling, workflows, evaluations, and monitoring |
| Customer and business skills | Requirements discovery, clear explanations, demonstrations, stakeholder communication, prioritization, and ownership |

### 1. Software engineering

- Build and consume HTTP APIs.
- Model data and write SQL queries.
- Read unfamiliar codebases and debug problems.
- Write maintainable code with useful tests.
- Understand authentication, authorization, configuration, and deployment.
- Explain architecture, data flows, and technical tradeoffs.

Python is useful for AI-focused work. Frontend skills also help you deliver tools customers can use.

### 2. Applied AI

- Call model APIs and handle errors, timeouts, and rate limits.
- Design prompts and validate structured responses.
- Understand embeddings, retrieval, and vector search.
- Build RAG applications that answer using relevant documents.
- Connect models to tools and multi-step workflows when needed.
- Evaluate correctness using representative examples.
- Track latency, cost, failures, and user feedback.
- Handle incorrect answers, sensitive data, and permissions.

You generally do not need to train an LLM from scratch or have a PhD for the work described. The emphasis is on building dependable applications around existing models.

### 3. Customer and business skills

- Turn a vague request into a clear problem statement.
- Ask who uses the solution, what they do today, and what success means.
- Explain technical decisions in language the customer understands.
- Set realistic expectations about capabilities and limitations.
- Demonstrate working software and respond constructively to feedback.
- Take responsibility for delivery and follow-through.

Being personable helps, but effective communication also means listening, documenting decisions, and being reliable.

## How to prepare

### Step 1: Build an engineering foundation

Create an API backed by a database. Add validation, useful tests, error handling, and logging, then deploy it.

### Step 2: Add applied AI

Build an application that calls an LLM, produces structured results, and handles failure cases. Learn how to evaluate its outputs and track request cost and latency.

### Step 3: Solve a real workflow

Choose a concrete problem with accessible, authorized data. Connect the relevant documents or systems, build an end-to-end solution, and define a baseline and success metric.

Possible project directions include a document assistant with citations, a support-ticket classification workflow, or a tool that drafts quotes for human review.

For each project, explain:

- The user and business problem.
- The original workflow and its limitations.
- Your architecture and important tradeoffs.
- How you evaluated quality and handled failures.
- What you deployed and what results you actually measured.

Do not invent impact numbers. If a project is a prototype, label it clearly.

### Step 4: Practise customer communication

Gather requirements, give demos, explain design choices, and seek feedback from people outside engineering. Practise turning “we want AI” into a specific problem and a measurable outcome.

## Interview preparation

The video highlights these areas; actual interview formats vary by company:

| Area | What to practise |
| --- | --- |
| Practical coding | APIs, data transformations, debugging, SQL, and core data structures |
| System design | Integrations, data flows, reliability, permissions, and tradeoffs |
| Customer case study | Clarifying an ambiguous request and proposing a feasible implementation |
| Behavioral questions | Ownership, disagreement, failure, ambiguity, and collaboration |
| Communication | Explaining decisions in terms of business outcomes |

For an ambiguous case study, use this sequence:

1. Clarify the users, problem, and current workflow.
2. Define success and constraints.
3. Identify available data, systems, and access requirements.
4. Propose the smallest useful solution.
5. Explain tradeoffs, failure handling, and evaluation.
6. Describe rollout, feedback, and measurement.

Prepare concrete examples using STAR: Situation, Task, Action, Result.

## Important context about the video

These notes summarize a user-supplied video transcript and add practical explanations. No original video URL was supplied.

The video includes a sponsored course promotion. Its salary figures, hiring-growth statistics, learning-retention percentages, interview pass rates, and career-progression claims have not been independently verified here. They should not be treated as guarantees or universal facts. A course or certificate alone does not demonstrate readiness for the role.

The useful takeaway is the combination of software engineering, applied AI, and customer-facing judgment, demonstrated through working projects and clear evidence of results.
