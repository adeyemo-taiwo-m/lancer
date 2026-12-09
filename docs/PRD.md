# LANCER Product Constitution and Governance PRD

*Authoritative Product Governance and Domain Specification*

> **Constitutional purpose:** This document defines the product meaning, authority model, governance principles, and rule precedence that product and architecture decisions must preserve. It is both a product requirement and a constitutional reference for human-facing and agent-facing behavior.

| Document | Value |
| :---- | :---- |
| Classification | Product Governance |
| Scope | LANCER workspace, project, item, integration, and agent behavior |
| Interpretation date | 25 November 2026 |
| Baseline | A governed product baseline developed against implemented behavior |

---

# 0 Document Control and Authority

This chapter establishes the authority, interpretation rules, normative vocabulary, and change-control governance for the LANCER Product Constitution and Governance PRD.

## 0.1 Purpose and intended audience

This constitution serves as the authoritative product and governance reference for LANCER. It defines product boundaries, role and position authority, domain invariants, and enforcement expectations across all interfaces.

Intended audiences include:

- Product owners and engineering leads making architectural or scope decisions.
- Product, design, engineering, operations, and governance teams responsible for LANCER behavior.
- Authorized agents whose actions must follow the same product and governance rules as human actions.

## 0.2 Document ownership, approval, and amendment

Product and system architecture leadership own this constitution. No product experience, integration, agent, or supporting system may silently weaken a constitutional rule.

Amendments follow a governed review cycle: proposed changes must identify affected chapters and product behavior, record any replaced decision and link the affected product rules to the new decision.

## 0.3 Normative terminology

The following keywords carry strict normative meaning throughout this document:

- **MUST / MUST NOT:** Absolute requirement or absolute prohibition. Violations are defects or security/governance failures.
- **SHOULD / SHOULD NOT:** Strong default expectation. Deviations require explicit justification and documented approval.
- **MAY:** Explicitly permitted optional behavior within defined bounds.

## 0.4 Rule-status definitions

Every rule catalogued in this PRD carries one of the following lifecycle statuses:

- **Active (Normative):** Approved and binding across the product.
- **Proposed:** Drafted for review; not yet binding as a product invariant.
- **Deprecated:** Scheduled for removal but temporarily retained during an approved transition.
- **Superseded:** Replaced by a newer accepted rule or architectural decision and no longer valid for new product decisions.

## 0.5 Source-of-truth and precedence rules

When sources disagree, interpretation follows this strict precedence order:

1. Constitutional principles in Chapter 1 and active normative rules in this PRD.
2. Accepted architectural decisions and the product rules that give effect to them.
3. Approved architecture and integration specifications.
4. Older or feature-specific guidance, which MUST be ignored whenever it conflicts with a higher-precedence source.

## 0.6 Handling superseded decisions

Significant architectural and governance decisions are immutable once accepted. When a rule changes, the prior decision is marked Superseded and linked to its replacement in the decision record, preserving the reasons for changes to product rules.

---

# 1 Product Definition and Constitutional Scope

This chapter defines LANCER's product purpose, operating boundary, authority model, and constitutional principles. It provides the frame used to interpret later rules for identity, workspaces, projects, teams, items, documents, conversations, agents, and integrations. Detailed capability and lifecycle rules belong to their domain chapters and must remain consistent with this frame.

## 1.1 What LANCER is

LANCER is a multi-workspace project execution and governance platform in which people and governed software agents coordinate work through projects, teams, milestones, tasks, entries, conversations, documents, notifications, analytics, and external integrations. It provides one product model for determining who may discover information, who may act, how responsibility moves, and how execution history remains attributable.

A person's broad relationship to the platform is separate from the authority that person holds in a workspace, project, team, or item. An agent's authority is likewise separate from the capabilities of its underlying model. Each protected operation must be resolved from the acting principal, the target scope, the principal's current relationship to that scope, and the resource's current state.

> **Product identity rule:** LANCER is a governed execution environment. Every protected view, change, notification, agent action, and integration action must be attributable to an identified principal and authorized within an explicit scope.

## 1.2 Problems LANCER solves

Project execution becomes difficult to govern when identity, responsibility, communication, documents, delivery review, and external-tool activity are represented by unrelated systems. LANCER addresses the resulting ambiguity through a common authority and execution model.

| Product problem | LANCER response |
| :---- | :---- |
| Account labels are treated as universal authority. | Separate user category, workspace position, project position, and item attribution. |
| Assignments and review responsibilities are overwritten or inferred. | Record current and historical responsibility through explicit assignments and reviewers. |
| Participants see controls or information unrelated to their work. | Resolve visibility and mutation authority independently for the requested scope and state. |
| Agent actions are difficult to bound or attribute. | Derive agent context and tools from a trusted session, recorded operating scope, and governed permissions. |
| External tools return work without a shared delivery context. | Relate external events and deliverables to native projects, items, dependencies, and review flows. |
| Different ways of using LANCER produce inconsistent decisions. | Require every product experience, agent, and connected tool to follow the same governing decision. |

## 1.3 Product value proposition

LANCER gives a workspace one auditable product language for organizing delivery, allocating responsibility, reviewing work, communicating in context, and coordinating human, agent, and external-system activity. Its value comes from making authority and responsibility explicit without forcing every participant into the same category or project position.

- Organize workspace and project activity without using account category as a permission shortcut.
- Represent responsibility through explicit project leadership, team relationships, assignments, submitters, and reviewers.
- Keep human and agent activity bounded, attributable, and reviewable.
- Preserve assignment, submission, review, communication, and integration history as evidence.
- Apply the same rule through every user experience, agent action, document interaction, and integration.

## 1.4 Management coordination and governance plane

LANCER governs work that may span several connected systems. It owns authorized context access, work coordination, dependency visibility, delivery routing, review responsibility, and project-level oversight. LANCER's recorded state and approved rules are authoritative for governed work. Connected products remain responsible for the specialized work they perform.

| LANCER owns | Connected systems retain |
| :---- | :---- |
| Workspace and project scope | Provider-specific accounts and resources |
| Context authorization and exposure | Native editors, repositories, pipelines, and process interfaces |
| Binding external resources to governed scopes | Provider-native resource structure and execution semantics |
| Cross-tool dependency and delivery coordination | Provider-specific automation and supervision |
| Ingestion of attributable outcomes and deliverables | Creation of native events and artifacts |

A connected tool may exchange context, instructions, activity, and deliverables with LANCER, while that tool remains responsible for its own resources and specialized behavior.

## 1.5 Product boundaries and non goals

The following boundaries define what LANCER deliberately does not do:

- LANCER does not reproduce the process engine or user interface of a connected specialist product.
- A user category, workspace position, or historical relationship does not create unrelated project or item authority.
- Showing or hiding a control does not grant or remove authority; every protected action must be authorized when it is attempted.
- Live updates do not replace LANCER's authoritative records or current access rules.
- An agent does not receive independent workspace or project sovereignty from its model, prompt, or tool catalogue.
- A connected tool or agent does not override the product rule that governs the same action.
- Historical assignments and former positions do not authorize present changes.

## 1.6 Product contexts and governance scopes

LANCER uses product contexts to identify where activity occurs. These contexts are related, but they are not all members of one permission-inheritance chain.

| Product context | Purpose | Examples of governed state |
| :---- | :---- | :---- |
| Platform identity | Authenticates a human and records the broad user category. | Account, category, profile |
| Workspace | Provides the root tenant and shared governance boundary. | Ownership, membership, workspace position, integrations |
| Project | Defines a delivery boundary with its own leadership and resources. | Project Lead, milestones, documents, analytics |
| Team | Groups an active lead and workers around project responsibility. | Team Lead, roster, team resources |
| Worker | Represents participant-specific execution and governance context. | Assigned work, worker resources, worker-scoped agent |
| Item | Creates the direct unit of execution, submission, and review. | Task assignment, Entry submitter, reviewer, deliverables |
| Conversation or session | Carries communication or agent execution in an authorized context. | Participants, scope details, and conversation or session history |

**Governance hierarchy:** The permission and policy inheritance hierarchy is Workspace, Project, Team, Worker, and Item. This hierarchy governs inherited choices and constraints; it does not define every product relationship. A child may inherit context or a permitted range from its parent, but it may not silently expand beyond the parent. Conversation and agent-session contexts carry authorized activity; they do not create a parallel permission hierarchy.

## 1.7 Authority model

Authority is resolved from several dimensions. No dimension is a universal permission shortcut, and one source of information must not be mistaken for another.

| Dimension | Question answered | Constitutional constraint |
| :---- | :---- | :---- |
| User category | What is the person's broad platform relationship? | Category alone does not grant unrelated workspace, project, or item authority. |
| Workspace position | What responsibility does the person hold in this workspace? | Workspace capability remains distinct from project position. |
| Project position | What responsibility does the person hold in this project? | Project Lead and Team Lead authority comes from explicit current assignment. |
| Item attribution | Who performs and who reviews this item? | Private work follows the current worker, submitter, and recorded reviewer. |
| Agent operating scope | Which approved context may the agent act within? | Agent authority is derived, bounded, attributable, and revocable. |
| Action and lifecycle policy | Is this operation valid in the current state? | Visibility does not prove mutation authority, and authority does not permit an invalid transition. |

## 1.8 Constitutional principles

### 1.8.1 Explicit scoped authority

Every protected action must resolve the acting principal, target scope, relevant current relationship, and resource state. Unresolved or unknown authority fails closed.

### 1.8.2 Workspace tenant isolation

Workspace identity is the primary operational tenant boundary. Project, item, document, message, agent, notification, and integration access must remain inside the authorized workspace context unless an explicit cross-workspace rule permits otherwise.

### 1.8.3 Category independent project leadership

A Project Lead is the human explicitly assigned to lead the project, regardless of whether that person is categorized as an administrator, employee, or freelancer. Workspace position remains independently resolvable and does not promote project authority.

### 1.8.4 Inheritance is bounded

A narrower scope may inherit context and permitted choices from a parent scope, but it may not silently expand authority. Child governance may narrow an inherited range and must respect locked parent decisions.

### 1.8.5 Visibility does not grant change authority

A participant may discover or read something while remaining unable to claim, edit, submit, review, move, or delete it. Every change must pass its own authority and lifecycle checks.

### 1.8.6 Responsibility follows current item attribution

Private assigned work and submissions are disclosed according to the current worker or submitter and recorded reviewer. General team seniority or project visibility does not automatically expose unrelated private work.

### 1.8.7 Temporary discovery does not create lasting authority

A resource may be easier to discover only while an explicit rule marks it available for adoption or claim. Discovery does not itself grant change authority. Once an authorized person or agent assumes responsibility, that temporary discovery ends. Chapter 8 defines the exact Task eligibility, claim, and reviewer-preservation rules.

### 1.8.8 Agents act through derived authority

An agent's tools, resources, and permitted actions come from its trusted session, recorded operating scope, and current permissions. An identity claimed by the agent cannot replace the identity and ownership recorded by LANCER.

### 1.8.9 History is evidence and not present authority

Archived assignments, former positions, and historical participation may be retained for audit and interpretation, but current changes must be authorized from the current state.

### 1.8.10 Every product experience follows the same recorded state and rules

LANCER's recorded state and governing rules are authoritative. Every user experience, agent action, document interaction, automated process, and connected tool must reach the same decision. Display choices and message delivery do not grant authority or replace the authoritative record.

### 1.8.11 External actions remain governed

Connected tools may introduce context, work state, or deliverables within LANCER's workspace, ownership, and permission rules. LANCER controls management; connected work tools retain supervision and implementation. Confirmed successful external supervision follows the automatic approval rule in Chapter 13.

## 1.9 Constitutional scope of this PRD

This constitution governs product meaning and expected behavior across all LANCER experiences, agents, documents, automated activity, and connected tools. It covers:

- User categories, workspace positions, project positions, and their permitted combinations.
- Workspace-shared and category-specific capabilities.
- Project and team structure, milestones, items, documents, conversations, notifications, and analytics.
- Item visibility, assignment, claim, submission, review, deliverables, dependencies, and lifecycle transitions.
- Agent scope, tools, approval, attribution, planning, communication, and failure behavior.
- Integration ownership, resource binding, context exposure, external events, data movement, and failure behavior.
- Permission inheritance, policy application, audit expectations, exceptions, product review, and amendment governance.

## 1.10 Relationship to later chapters

Chapter 0 defines document authority, rule status, normative terminology, precedence, approval, and amendment. Chapter 2 defines the canonical vocabulary used by this chapter. Later chapters provide capability matrices, lifecycle rules, authorization tables, and expected outcomes. They may make a constitutional principle more specific, but they may not silently weaken or contradict it.

Detailed item visibility and state-transition matrices belong to Chapter 8. Document access follows Chapter 9, conversation and notification scope follows Chapter 10, agent authority follows Chapter 11, permission inheritance follows Chapter 12, and integration behavior follows Chapter 13.

## 1.11 Product decision checklist

This chapter is complete when later product and architecture decisions can answer the following questions consistently:

- What product context and governance scope are involved, and which principal is acting?
- Is the requested behavior inside LANCER's product boundary?
- Is authority derived from user category, workspace position, project position, item attribution, agent scope, lifecycle policy, or a valid combination?
- Does the person or agent have visibility, change authority, both, or neither?
- Does the current state permit the requested transition?
- Would every relevant product experience, agent, document action, and connected tool reach the same decision?
- Can the outcome be explained and audited without relying on a stale position, historical assignment, agent-supplied identity, or display assumption?
- Is the detailed rule stated and verified in the correct domain chapter?

---

# 2 Product Vocabulary and Conceptual Model

This chapter defines the terms used across LANCER. Every later chapter, product decision, and supporting guide MUST use them consistently so business, operations, product, and engineering teams share one exact meaning.

## 2.1 Disambiguating overlapping terms

General words such as role, category, and position mean different things in different contexts. In LANCER, those concepts are strictly separated:

| Term | Canonical meaning in LANCER | What it MUST NOT be confused with |
| :---- | :---- | :---- |
| User category | A person's permanent platform account type: Organization Administrator, Employee, or Freelancer. | Does not determine project leadership or team authority. |
| Workspace position | A person's standing inside a workspace (Workspace Owner/Admin, Workspace Project-Lead Pool member, or standard Workspace Member). | Does not automatically grant leadership inside any specific project. |
| Employee functional role | A free-form descriptive job title recorded for an employee (such as Designer or Engineer). | Descriptive only; carries no governance or permission authority. |
| Project position | A person's active authority inside one specific project: Project Lead, Team Lead, or Worker. | Derived strictly from current project or team assignments, never from account category. |
| Project Milestone | A project-level, time-bound delivery checkpoint governed by the Project Lead. | Not a Team Goal and not writable by a Team Lead. |
| Team Goal | A team-local child of one Project Milestone, governed only by the active Team Lead and used to organize that team's Tasks. | Not a standalone project milestone, not a deeper hierarchy, and not writable by the Project Lead. |

## 2.2 Account and user category

An Account is a person's authenticated identity on LANCER. Every account belongs to exactly one User Category:

- **Organization Administrator:** An account that creates and owns an organization workspace.
- **Employee:** An account provisioned by an organization to work inside that organization's workspace.
- **Freelancer:** An independent account that owns a personal workspace and MAY also be engaged inside an organization's project or team.

## 2.3 Workspace and workspace position

A Workspace is the primary tenant boundary in LANCER. Every project, document, integration connection, and operational record belongs to one workspace. LANCER supports two workspace types:

- **Organization Workspace:** Owned by an Organization Administrator and shared by the organization's employees and engaged project participants.
- **Personal Workspace:** Owned 1:1 by an independent Freelancer for their own private projects, assets, and personal assistant.

A Workspace Position describes a person's workspace-level standing: Workspace Owner/Administrator, a member of the organization's eligible Project-Lead Pool, or a standard Workspace Member. Workspace-level standing enables workspace capabilities (such as workspace-wide administration or leadership conversations) and MUST NOT be used as a shortcut for project execution authority.

## 2.4 Project, team, and project position

A Project is a governed delivery container inside a workspace. It brings together objectives, timelines, budgets, status tracking, custom property definitions, teams, project-level milestones, team goals, work items, documents, conversations, and project-level oversight.

A Team is an active execution stream inside a project that groups a Team Lead and participating workers around a shared stream of work. Teams belong to a project and inherit workspace isolation through that project.

Inside any single project, a person holds one contextual Project Position:

- **Project Lead:** The single human explicitly assigned to lead that project.
- **Team Lead:** A person explicitly assigned to lead an active team within that project.
- **Worker:** A participant assigned to or eligible to execute work within that project or team.
- **Non-Member:** Any person without current participation in that project. Organization Administrators who do not lead a project are non-members for execution purposes, though they MAY view a bounded read-only Organization Oversight summary.

## 2.5 Worker

A Worker is any principal (human participant or governed software agent) currently assigned to execute a task or eligible to claim available work in a team or project. In LANCER, Worker describes an active execution responsibility, regardless of whether the person's account category is Employee, Freelancer, or Organization Administrator.

## 2.6 Task, Entry, Assignment, Item, and Deliverable

LANCER separates planned work from submitted work and ownership records:

- **Task:** A planned unit of work created by a Project Lead or Team Lead with an objective, priority, optional dependencies, and optional working resources.
- **Assignment:** The explicit ownership record linking a Task to one current worker (human or agent) and one reviewer, while preserving historical assignments as an audit trail.
- **Entry:** A record of actual work output. Every Task has one canonical draft Entry for collecting deliverables prior to submission. Independent Entries may also be created bottom-up by contributors and routed to the appropriate reviewer.
- **Item:** The unified product concept covering both Tasks and Entries in work lists, review queues, and exception queues.
- **Deliverable:** Approved or submitted work output attached to an Entry—either uploaded files or external deliverable links (such as pull requests, design files, or live deployments). Deliverables are distinct from working resources provided on a Task.

## 2.7 Agent, session, interface, instance, and operating scope

An Agent is a governed software team member that assists people or executes bounded work within LANCER. Unlike human accounts, agents have no independent platform sovereignty; their visibility and actions are strictly derived from where they are placed and what permissions are granted.

- **Operating Scope:** The area an agent belongs to. LANCER has exactly four agent scopes: Workspace Assistant, Project Agent, Team Agent, and Item Agent. A human worker is a participant, not a separate agent scope.
- **Agent Interface:** The configured identity, instructions, and permitted toolset registered for a specific operating scope.
- **Agent Session:** A bounded conversation and execution thread between a human user (or another authorized agent) and a specific agent.
- **Agent Instance:** A single bounded execution turn in which the agent runtime processes queued context and returns results or approval requests.

## 2.8 Integration connection, binding, and external resource

LANCER manages and coordinates work across external tools without replacing their own work interfaces, implementation, or supervision capabilities.

- **Integration Connection:** A workspace-level authenticated link to an external provider.
- **Resource Binding:** An explicit link connecting an external resource to a LANCER workspace, project, team, or item. A personal account link identifies a person within a workspace connection; it does not create a separate worker scope.
- **External Resource:** A native artifact or work unit hosted in a connected system whose status, links, or deliverables are synchronized into LANCER.

Organizations MAY connect external or custom tools, which remain governed by the same workspace boundaries and permission rules as built-in tools.

## 2.9 Permission versus policy

LANCER separates what an actor may do from how a workflow operates:

- **Permission:** Controls whether an actor or agent is Allowed, Requires Approval, or is Denied when invoking a tool, managing agent lifecycle, accessing data, or using an integration.
- **Policy:** Defines operational rules for how the platform behaves—such as how external integrations synchronize, how work reviews and approvals are governed, and how notifications are delivered.

## 2.10 Ownership, membership, authority, and visibility

These four governance concepts are independent and MUST NOT be treated as interchangeable:

| Concept | Meaning | Constitutional rule |
| :---- | :---- | :---- |
| Ownership | Who holds legal or tenant control of a workspace or created an asset. | Workspace ownership does not grant automatic project execution or private-item authority. |
| Membership | Who currently participates in a workspace, project, or team. | Historical membership does not confer present access or mutation rights. |
| Authority | Who is permitted to create, edit, assign, claim, submit, approve, or delete. | Authority MUST be verified explicitly for the acting principal, target scope, and current state. |
| Visibility | Who is permitted to discover or read a record. | Visibility NEVER implies mutation authority; a reader MAY be forbidden from editing or approving. |

---

# 3 Identity and Tenancy Model

This chapter defines how people join LANCER, how workspaces act as isolated tenant boundaries, and what capabilities each user category holds at the workspace level.

## 3.1 User categories

Every account on LANCER is created with exactly one permanent User Category:

- **Organization Administrator:** Registers through self-service signup and completes organization profile setup, which creates and anchors an Organization Workspace. This account owns the organization workspace and administers its workforce, governance baselines, and integrations.
- **Employee:** Provisioned directly by an Organization Administrator (individually or via bulk import) with an active employee profile created in the same step. Employees do not go through self-service profile setup. Every newly onboarded employee begins with a standard worker workspace position; any functional job title recorded during onboarding is descriptive only and carries no permission authority.
- **Freelancer:** Registers through self-service signup and completes freelancer profile setup, which creates and anchors a 1:1 Personal Workspace. Freelancers may manage personal work in their own workspace and may also be engaged on projects or teams inside an organization workspace.

### Category immutability and transition rules

User categories are immutable once established. An Organization Administrator, Employee, and Freelancer account MUST NOT be silently converted into another category. If a person participates in LANCER in a different capacity (for example, an independent freelancer working on an organization's project), LANCER models that through contextual workspace and project participation rather than changing their account category.

## 3.2 Workspace types and tenancy context

A Workspace is LANCER's primary operational tenant boundary. Every project, folder, file, integration connection, and operational record is scoped to one workspace.

| Workspace type | Owner | Who operates inside it | Isolation rule |
| :---- | :---- | :---- | :---- |
| Organization Workspace | Organization Administrator | The owning administrator, provisioned employees, and engaged project/team participants. | Strictly isolated from other organization workspaces and from participants' personal workspaces. |
| Personal Workspace | Freelancer (1:1) | Only the owning freelancer and their personal workspace assistant. | Private to the owning freelancer; never exposed to external organizations. |

### Personal versus employed workspace context

Employees belong to their employer's Organization Workspace. Freelancers operate in their Personal Workspace by default, and when engaged on an organization's project or team, they operate contextually inside that project's Organization Workspace while their personal workspace assets remain strictly isolated.

## 3.3 Category-to-workspace capability matrix

The following rules define which workspace-level capabilities are shared and which are restricted by category or workspace position:

| Capability area | Organization Administrator | Employee | Freelancer |
| :---- | :---- | :---- | :---- |
| Authentication, password & session security | Allowed | Allowed | Allowed |
| Personal profile & personal notification preferences | Allowed | Allowed | Allowed |
| Organization profile & governance baselines | Allowed | Denied | Denied |
| Employee onboarding & directory management | Allowed | Denied | Denied |
| Elevate/demote employee to/from p-lead pool | Allowed (demotion blocked while leading a project) | Denied | Denied |
| Workspace connections and external tools | Allowed | Denied | Allowed (personal workspace only) |
| Workspace Assistant & custom workspace agents | Allowed | Only if granted workspace p-lead standing | Allowed (personal workspace only) |
| Organization Oversight of non-led projects | Allowed (bounded read-only) | Denied | Denied |
| External project/team participation | Only when explicitly assigned | When assigned to project/team | When engaged on project/team |

### Workspace p-lead standing and non-inheritance rule

An Organization Administrator MAY elevate an Employee to the workspace Project-Lead Pool (`p-lead`). At the workspace level, `p-lead` standing enables eligibility to be assigned as a Project Lead and grants access to the workspace leadership conversation drawer (Workspace Assistant, leadership direct messages, and the Project Leads group).

**Non-inheritance rule:** Workspace `p-lead` standing MUST NOT automatically grant Project Lead authority, dashboard views, project overviews, or change rights inside any project. Project authority comes solely from explicit project or team assignment.

## 3.4 Governance rules

- **Workspace Isolation:** Every workspace action MUST keep workspaces separate so no person or agent can read or alter another workspace's information.
- **Employee Onboarding Default:** Every newly provisioned employee MUST start at the worker workspace position; functional job titles MUST NOT elevate permissions.
- **Protected Demotion:** An Organization Administrator MUST NOT demote a `p-lead` employee while that employee is the active Project Lead of any project.

---

# 4 Shared Workspace Product Experience

This chapter describes how users experience LANCER at the workspace level. For each shared capability, it distinguishes what is universal for all accounts from what depends on workspace authority.

## 4.1 Authentication and profile lifecycle

- **Universal:** Every user signs in through a secure session, MAY refresh an active session, MAY update their password, and has online presence updated automatically while connected rather than through a manual setting.
- **Authority-dependent:** Self-service registration and initial profile setup apply to Organization Administrators and Freelancers (anchoring their workspace on completion). Organization-provisioned Employees receive their profile at onboarding and do not use self-service profile setup.

## 4.2 Dashboard and project discovery

- **Universal:** Every authenticated user has a single workspace dashboard entry point displaying their active work, projects they participate in, and pending review items if they hold review responsibility.
- **Authority-dependent:** Organization Administrators receive the organization portfolio dashboard (macro budgets, employee directory summaries, workspace-scoped and led-project agent activity, and bounded read-only oversight cards for non-led projects). Employees and Freelancers receive dashboards shaped strictly by their actual project and team assignments (Project Lead, Team Lead, or Worker), never by workspace `p-lead` standing.

## 4.3 Personal settings and security

- **Universal:** Every user MAY view and update their personal profile details, change their own password, inspect active sessions, and configure personal notification delivery preferences.
- **Authority-dependent:** Organization profile administration, workspace permission and policy baselines, workspace custom agent creation, and agent-creation delegation are restricted to the Organization Administrator (or Freelancer within their personal workspace). Employees are denied access to organization governance settings.

## 4.4 Workspace messaging

- **Universal:** Direct conversations and workspace messaging prevent duplicate messages, preserve history, and keep unread counts consistent.
- **Authority-dependent:** The Workspace Leadership Chat Drawer (Workspace Assistant, leadership direct chats, and the Project Leads group) is available only to the Organization Administrator and Employees with workspace `p-lead` standing, independent of project assignments. Workspace messaging MUST NOT expose project item-management controls.

## 4.5 Notifications

- **Universal:** Every user owns a personal notification inbox supporting category filtering (workspace, project, team, and worker spaces), read-state updates, and deletion.
- **Authority-dependent:** Who receives a notification, whether it elevates to a popup, and whether it is delivered silently are governed by workspace/project/team membership and notification policies. Displaced or non-member users MUST NOT receive notifications for work they no longer belong to.

## 4.6 Documents and assets

- **Universal:** LANCER provides one unified document library supporting folder hierarchies, authenticated file downloads, and full-text search within authorized scopes.
- **Authority-dependent:** Reading and changing documents follows their workspace, project, team, or work-item audience. Workspace-wide shared material is governed by workspace leadership, while project, team, and work-item material follows current participation.

## 4.7 Agent access

- **Universal:** Every agent interaction operates within a bounded session using the identity and permissions recorded by LANCER, with human approval or guided input when required.
- **Authority-dependent:** Access to the Workspace Assistant belongs to Organization Administrators, workspace `p-lead` employees (via the leadership drawer), and Freelancers in their personal workspace. Standard employees interact with agents scoped to their assigned projects, teams, or work items.

## 4.8 Search and research

- **Universal:** Full-text document search and agent-assisted external research operate within the caller's authorized context.
- **Authority-dependent:** Cross-session agent memory retrieval and document search MUST enforce workspace and scope boundaries so private or unrelated project records are never exposed.

## 4.9 Integrations

- **Universal:** Connected tools such as GitLab, Figma, Notion, and Google Workspace may exchange authorized context and deliverables through LANCER.
- **Authority-dependent:** The Organization Admin manages organization service connections, and freelancers manage their personal workspace connections. The Project Lead manages project service bindings. Participants access external work only within their current role and assignment, as defined in Chapter 13.

## 4.10 Shared visibility and isolation rules

| Workspace capability | Universal baseline | Authority-gated behavior |
| :---- | :---- | :---- |
| Dashboard & discovery | Single workspace dashboard entry point. | Portfolio oversight for Organization Admin; assignment-driven views for all others. |
| Settings & security | Personal profile, password, sessions, personal notifications. | Workspace governance, permissions, and custom agents restricted to Admin / Personal owner. |
| Workspace messaging | Direct conversations, unread tracking, and duplicate prevention. | The leadership conversation area is limited to the administrator and P-Leads. |
| Documents & search | Unified library, downloads, and scoped search. | Visibility and mutation strictly bound to workspace, project, team, or worker scope. |
| Connected tools | Authorized exchange of context and deliverables. | Connections may be registered only by the administrator or personal workspace owner. |

- **Normative Rules:** Every workspace feature MUST deny access when membership or scope cannot be verified. Presence MUST reflect current connections only, and workspace authority MUST NOT cross workspace boundaries.

---

# 5 Projects and Organizational Structure

This chapter defines how delivery work is organized inside a LANCER workspace, from the Project container through Teams, Milestones, Items, Documents, Conversations, Agents, and Integrations.

## 5.1 What a Project represents

A Project is a governed delivery container inside a workspace. It brings together objectives, timelines, budgets, status tracking, custom property definitions, teams, milestones, work items, documents, conversations, and project-level oversight.

## 5.2 Workspace-to-project ownership

Every Project belongs to exactly one Workspace (either an Organization Workspace or a Freelancer's Personal Workspace). All teams, project milestones, child Team Goals, items, project documents, and project agents created inside that project inherit that workspace as their tenant boundary.

## 5.3 Project lifecycle

- **Creation:** Authorized workspace creators establish a project with its core details, designated Project Lead, and optional initial milestones, teams, or custom fields.
- **Active Execution:** The Project Lead governs timelines, budgets, status updates, project logs, team structure, and deliverable delivery.
- **Leadership Handover:** An Organization Administrator MAY replace the Project Lead through one complete handover that transfers active leadership and unresolved review responsibilities without treating historical leadership as current authority.

## 5.4 Project Lead

Every Project has a single explicit human Project Lead. In an Organization Workspace, the Project Lead MUST be either the Organization Administrator or an employee with workspace `p-lead` standing. In a Personal Workspace, the Project Lead is the owning Freelancer.

## 5.5 Teams and Team Leads

A Team is an active execution stream inside a Project that organizes a worker roster around a focused area of delivery. Each team MAY have an explicit human Team Lead assigned by the Project Lead. Teams have no independent workspace ownership; they inherit tenancy strictly from their parent Project.

## 5.6 Workers and project membership

Project membership is determined strictly by current participation: leading the Project, leading an active Team within the Project, or belonging to an active Team's worker roster. Non-members—including Organization Administrators who do not explicitly lead the Project—are not project participants.

## 5.7 Project Milestones and Team Goals

Project Milestones are time-bound delivery checkpoints governed by the Project Lead. A Team Goal is a team-local child of exactly one Project Milestone and is created, updated, or deleted only by the active Team Lead for that team. Project Leads may read goals nested beneath their parent milestone but cannot mutate goals or attach Tasks to them. Team Leads may attach Tasks only to their own goals; Project Milestone task completion rolls up direct Tasks and Tasks attached to all child goals.

## 5.8 Tasks, Entries, and Deliverables

Inside a Project, planned work is represented as Tasks (with priorities, dependencies, and optional claimability) and executed output is recorded in Entries carrying submitted Deliverables (files and links). Both are managed through the project's unified Items workspace.

## 5.9 Documents and conversations

Projects maintain dedicated document spaces (project-wide space, team spaces, and worker-resource spaces) and scoped communication channels (direct 1:1 conversations, project/team group rooms, and shared item activity cards). Access to both documents and conversations is bounded by current project and team participation.

## 5.10 Project agents and integrations

A Project may host governed agents at project, team, and item scopes, within the workspace's limits. The Project Lead manages the project's external service bindings. A work association belongs to the person directly working on the item, as defined in Chapter 13.

## 5.11 Project isolation boundaries

| Structural layer | Governing owner | Isolation boundary |
| :---- | :---- | :---- |
| Project | Workspace (led by Project Lead) | Isolated to its owning workspace; non-members denied execution access. |
| Team | Parent Project (led by Team Lead) | Inherits its workspace through the Project. Team-library content and team conversations stay within current team members and the responsible Team Lead. A Project Lead is included only when they directly lead that team. |
| Milestone | Parent Project (Project Lead) | Project-level checkpoint. Visible within authorized project scope; mutations restricted to Project Lead. Its progress includes direct Tasks and child-goal Tasks. |
| Item / Document / Chat | Parent Project / Team / Item attribution | Cannot cross project or workspace boundaries. |
| Team Goal | Parent Team (active Team Lead), beneath one Project Milestone | Visible to the Project Lead beneath its milestone and to the owning team's authorized participants; only that active Team Lead may create, change, or remove the goal or attach Tasks to it. |

- **Normative Rules:** Project data MUST NOT leak across workspaces or to non-members. Organization Oversight for non-led projects MUST remain a bounded read-only summary and MUST NOT confer project membership, chat access, or execution authority.

---

# 6 Project Position Model

A project position describes the authority a person holds within a specific project. Positions are distinct from user categories — a category is an identity property set at account creation; a position is an operational role assigned within a project context. This chapter defines every recognised position, the rules that govern assignment, and the capabilities each position carries.

## 6.1 Canonical Positions

Lancer recognises three named project positions and one bounded access mode. No other positional labels exist within the project context.

### Project Lead

The highest authority within a project. The Project Lead owns the project's structure, staffing, work assignment, and overall delivery from inception to close. Exactly one Project Lead exists per project at any time: the person currently designated as its lead. Any user category, including an organisation administrator, may hold this position when explicitly assigned.

### Team Lead

A Team Lead governs a single active team within the project. They manage their team's worker roster, create and govern Team Goals beneath Project Milestones, assign Tasks to team workers or to themselves when unaligned or attached to their own goal, and review work submitted by team workers. They may also claim Tasks made available to their team. A person may lead at most one active team within a project at any time. When a team has not yet been assigned a dedicated Team Lead, the Project Lead serves in that role by default until an explicit assignment is made. Organisation administrators cannot hold the Team Lead position.

### Worker

A Worker is an active member of at least one project team. Workers execute assigned or claimed tasks, produce deliverables, and may create independent work entries. Organisation administrators cannot hold the Worker position.

### Organisation Oversight (Access Mode)

Organisation administrators who are not assigned as Project Lead on a given project hold no project position within it. They may access a bounded, read-only executive summary of that project for oversight purposes. This access mode does not grant project membership, task authority, or any write capability. It is not a project position.

## 6.2 Category and Position Assignment Rules

The table below records which user categories may hold each project position and the precise source of that assignment. `p-lead` (workspace position) confers eligibility to become a Project Lead but does not automatically make someone a Project Lead.

| User Category | Project Lead | Team Lead | Worker | Oversight Mode |
| :---- | :---- | :---- | :---- | :---- |
| Organisation Administrator | YES — explicit `ProjectTable.lead_id` only | NEVER | NEVER | YES — projects where not lead |
| Employee (any workspace position) | YES — explicit `ProjectTable.lead_id` only | YES — explicit `TeamTable.lead_id`; one active team per project | YES — active team roster | NO |
| Freelancer (employed in workspace) | YES — explicit `ProjectTable.lead_id` only | YES — explicit `TeamTable.lead_id`; one active team per project | YES — active team roster | NO |

*The following rules govern position assignment and must be treated as invariants:*

- **[P6-01]** A project position is always conferred by explicit record — never inferred from user category or workspace position alone.
- **[P6-02]** Organisation administrators can only hold the Project Lead position inside a project. They cannot be assigned as Team Lead or added to a team's worker roster.
- **[P6-03]** A user's workspace position of `p-lead` indicates eligibility and seniority but does not automatically assign them as Project Lead on any project.
- **[P6-04]** The Project Lead is the person currently designated to lead the project. There is exactly one at any time.
- **[P6-05]** The Team Lead is the person currently designated to lead the team. A person may lead at most one active team per project.
- **[P6-06]** When a team has no designated lead, the Project Lead fills that role automatically for all purposes until an explicit assignment is made.
- **[P6-07]** Worker status comes from active membership on a team's worker roster. Holding any other position in the project does not automatically add someone to a team's worker roster.

## 6.3 Shared Project Capabilities

The following capabilities are available to all active project participants — meaning anyone who holds a project position (Project Lead, Team Lead, or Worker). The scope of what is visible within each capability is bounded by the participant's position.

| Capability | Notes |
| :---- | :---- |
| Project Overview | View the project's summary, stated objectives, and current status. |
| Milestone Visibility | See project-level milestones and their completion state. Project Leads also see every child goal nested beneath its parent; Team Leads and Workers see only goals authorized for their own team scope. |
| Team Visibility | See the teams that exist within the project and their membership, subject to position-level scoping. |
| Item Visibility | View tasks, entries, and deliverables that fall within the participant's authority scope. |
| Project Documents | Access documents shared at the project level. |
| Project Conversations | Participate in the project's group conversation channel. |
| Notifications | Receive notifications for events within the participant's authority scope. |
| Analytics | View performance metrics relevant to the participant's scope. |
| Agent Interactions | Engage with agents operating within the project, subject to agent permission rules. |

## 6.4 Position-Exclusive Capabilities

The capabilities below are available only to specific positions. Where a capability is listed for one position, it is implicitly denied to all others unless otherwise noted.

### Project Lead

| Capability | Description |
| :---- | :---- |
| Full project settings | Edit the project's name, description, status, and all configuration. |
| Milestone management | Create, edit, reorder, close, and delete project-level milestones. Read child goals nested beneath milestones, but do not create, update, delete, or attach Tasks to Team Goals. |
| Team management | Create and edit all teams within the project. Assign and replace any Team Lead. |
| Candidate pipeline | View, approve, and reject team membership candidates. |
| Full member visibility | See all teams, all workers, and all assignments across the entire project. |
| Task assignment — any recipient | Assign Tasks to any eligible project member, including self, and optionally align them to project-level milestones. Team Goals are read-only to the Project Lead. |
| Claimable task creation | Create tasks open for any eligible team member to claim. |
| Deliverable review — all teams | Review and approve or return deliverables from any team. |
| Independent entry — self-publish | Publish their own independent work entries without review. |
| Project permissions and policies | Define and modify project-level permission and policy settings. |
| Project agent management | Create, configure, and remove project-scoped agents. |
| Project analytics — full scope | Access all project-wide performance analytics. |

### Team Lead

*All Team Lead capabilities are scoped to the single active team they lead.*

| Capability | Description |
| :---- | :---- |
| Team worker management | Add workers to and remove workers from their team. Cannot act on other teams. |
| Claimable task claiming | Claim tasks that the Project Lead has made available for team claiming. |
| Deliverable review — own team | Review, approve, or return deliverables submitted by their team's workers. |
| Team settings | Edit their team's name and description (if write access is delegated). |
| Team agent management | Create and configure agents scoped to their team (if delegated by Project Lead). |
| Independent entry submission | Create an independent Entry and either self-assign it for immediate publication or route it to the Project Lead for review. |
| Team conversation | Manage and participate in their team's group conversation. |
| Team analytics | Access performance metrics for their team. |
| Team Goal management | Create, update, and delete goals only for the single active team they lead and only beneath a project-level milestone. Deleting a parent milestone cascades its goals and notifies affected Team Leads. |
| Task assignment — own team | Assign Tasks to an eligible worker or to self. A Task may be unaligned or attached only to a goal owned by the led team; direct attachment to a project-level milestone or another team's goal is denied. |

### Worker

| Capability | Description |
| :---- | :---- |
| Task execution | Work on tasks assigned to them or tasks they have claimed. |
| Deliverable submission | Save work-in-progress and submit deliverables for review. |
| Attachment management | Upload and manage file attachments on their own tasks and entries. |
| Independent entry creation | Create an independent Entry, routed to the explicit Team Lead by default. If the team has no explicit Team Lead, the Project Lead is the default reviewer; the worker may also explicitly choose the Project Lead. |
| Worker-scoped documents | Create and manage documents within their worker resource scope. |
| Worker analytics | View their own performance metrics. |
| Team conversation participation | Send and receive messages in their team's group channel. |

### Organisation Administrator — Oversight Mode

When an organisation administrator is not the Project Lead of a given project, they may view an executive summary of that project in a read-only capacity. This access is intentionally limited.

| Access | Detail |
| :---- | :---- |
| Project overview (read-only) | View project name, status, and high-level objectives. |
| Milestone list (read-only) | See project milestone names and overall completion; Team Goals remain outside this limited oversight view. |
| Member list (read-only) | See who belongs to the project without detailed task data. |
| DENIED — all write operations | No task actions, no settings changes, no messaging, no assignment. |
| DENIED — team-level detail | Cannot see individual deliverables, item contents, or team conversations. |

## 6.5 Governance Rules

- **[P6-08]** A Team Lead who is not separately added to their team's worker roster may still claim claimable tasks assigned to their team. Their lead status on the team is sufficient.
- **[P6-09]** A person reviewing a task cannot claim that same task. The reviewer and the claimant must be different identities.
- **[P6-10]** A Team Lead may not claim a task on a team they do not lead, regardless of their category.
- **[P6-11]** Organisation-oversight access does not constitute project membership. It confers no task authority, no messaging rights, and no ability to affect project data.
- **[P6-12]** Project Lead replacement transfers all project governance authority — including default team-lead responsibility for unleaded teams — to the incoming lead immediately upon assignment.

---

# 7 Teams, Staffing, and Leadership Governance

Teams are the execution units inside a project. This chapter defines how teams are created and maintained, how employees and freelance candidates join a team, how leadership changes are governed, how active review responsibilities move during a handover, and how team visibility and group conversations stay aligned with current membership.

## 7.1 Team Creation and Editing

Only the Project Lead may create teams within a project. When a team is created, the Project Lead is recorded as its default Team Lead until an explicit Team Lead is appointed. Team creation requires a non-empty team name and a duration of at least one month, with an optional description and status (defaulting to active).

Optional team-scoped agents may be supplied when creating a team. All agent specifications are validated before the team is saved so that an invalid agent specification never leaves a partially created team behind.

Only the Project Lead may edit a team's name, description, duration, and status. Team names cannot be blank, and durations must be at least one month. Every completed change refreshes the team's conversation membership and notifies the other team participants and Project Lead.

## 7.2 Team Membership

A team's active worker roster contains the employees and onboarded freelancers authorized to execute work for that team. Organisation administrators can only hold Project Lead and are blocked from being added or onboarded as team workers. Duplicate membership requests for the same team are rejected.

Workers enter a team through one of two distinct staffing paths: Employee Allocation (direct assignment of an available workspace employee) or the Candidate Pipeline (interview assessment and onboarding of a freelancer).

## 7.3 Candidate Pipeline

Freelance candidates evaluated for a team move through a two-stage pipeline: `pre_interview` and `post_interview`.

| Stage / Action | Who May Act | Governing Rule |
| :---- | :---- | :---- |
| Register candidates | Project Lead | Adds freelancer accounts to the team's potential hires roster and notifies the Project Lead. |
| Launch interview | Project Lead | Creates or updates the candidate's interview record for the team. Candidates already at `post_interview` cannot be re-invited. |
| Complete assessment | Interview workflow | Records four scores (1 to 5) across domain expertise, analytical thinking, active responsiveness, and communication clarity, plus a valid total score (1 to 5), advancing the candidate to `post_interview`. |
| Onboard candidate | Project Lead | Promotes the candidate from potential hires into the team's active worker roster only after `post_interview` and a complete scorecard are verified. |

Once onboarded, the candidate is removed from the team's potential hires list, added to the active worker roster, added to the team's group conversation, and notified.

## 7.4 Employee Allocation

Employees belong to an organisation workspace and may only be allocated to teams within that same workspace. To prevent over-allocation, an employee is considered engaged if they belong to any active team in the workspace or lead any on-track project in the workspace.

Engaged employees are excluded from the workspace's unassigned employee pool and cannot be added to another active team. When a team becomes inactive or completed, or a led project leaves on-track status, employees without other active commitments return to the unassigned pool.

## 7.5 Team Lead Assignment and Replacement

Only the Project Lead may assign or replace a Team Lead. Every Team Lead appointment must satisfy three preconditions: the nominee must already belong to that team's active worker roster, the nominee must not be an organisation administrator, and the nominee must not currently lead another active team or an on-track project.

When a Team Lead is assigned or replaced, the team's lead record is updated, unresolved human review ownership is transferred (Section 7.8), the team's group conversation is reconciled, and the incoming lead, outgoing lead, and team members are notified.

## 7.6 Project Lead Replacement

Only the organisation's workspace administrator may replace a project's Project Lead. The replacement must be either the workspace administrator taking over personally or an employee in the same workspace whose workspace position is `p-lead`. Selecting the person who already leads the project is rejected.

Project Lead replacement is one all-or-nothing handover: unresolved project-level human reviews transfer to the new lead, project leadership is updated, active project agents receive the new context, the change is recorded, project conversations are updated, and the former lead, incoming lead, and workspace owner are notified.

## 7.7 Leadership Transfer Effects

Leadership changes take effect when the handover completes. The outgoing lead loses lead authority for that team or project, and the incoming lead assumes all rights and responsibilities of the position. Existing Team Goals remain with the team and become manageable by the incoming Team Lead. An incoming Project Lead also assumes responsibility for any team without its own Team Lead.

Conversation membership is updated immediately after a leadership handover. A temporary messaging problem is recorded for correction but does not undo a completed leadership change.

## 7.8 Review-Responsibility Transfer

Leadership handovers preserve accountability for work in flight without altering history. Only incomplete, human-reviewed items (incomplete tasks with current assignments reviewed by the former lead, and incomplete entries reviewed by the former lead) are transferred. Completed or archived items and agent-owned reviews remain untouched.

| Handover Type | Standard Routing | Self-Review Safeguard |
| :---- | :---- | :---- |
| Team Lead replacement | Incomplete human-reviewed tasks and entries on that team move from the former Team Lead to the incoming Team Lead. | Any incomplete Task assigned to or Entry submitted by the incoming Team Lead is escalated to the Project Lead unless it is valid Team Lead self-work: an unaligned Task, a Task attached to the team's own goal, or a self-assigned independent Entry. |
| Project Lead replacement | Incomplete human-reviewed tasks and entries across the project routed to the former Project Lead move to the incoming Project Lead. | Project Lead self-work remains routed to the incoming Project Lead, as Project Lead is the sole position permitted to self-publish. |

## 7.9 Removal and Displaced-Worker Behavior

Only the Project Lead may remove a worker from a team. Removal is blocked if either of two safeguards fails: (1) the worker is currently the Team Lead (a replacement Team Lead must be assigned first), or (2) the worker holds any active, non-terminal task assignments on that team (those tasks must be completed or reassigned first).

When removal completes, the worker leaves the team roster and group conversation, and the worker, Team Lead, and Project Lead are notified. An organisation employee with no other active team or on-track project leadership then becomes eligible for new allocation.

## 7.10 Cross-Team Visibility

| Position | What Is Visible in Project Teams |
| :---- | :---- |
| Project Lead | All teams in the project, their rosters, active assignment counts, assignment candidates, candidate pipelines, and the workspace's unassigned employee pool. |
| Team Lead | Strictly the single active team they lead in the project (roster, task distribution, assignment context, and Project Lead contact). Other teams and their pipelines are hidden. |
| Worker | Only the team(s) they belong to in the project, their teammates, their Team Lead(s), and the Project Lead contact. Other teams and candidate pipelines are hidden. |

## 7.11 Team Conversation Governance

Every team has a group conversation limited to its current Team Lead and worker roster. Creating or changing a team, allocating or onboarding a worker, removing a worker, or appointing a Team Lead automatically updates conversation membership so access reflects current staffing.

## 7.12 Governance Rules

- **[P7-01]** Only the assigned Project Lead may create teams, edit team governance via project teams, register or onboard candidates, allocate employees, remove workers, or assign Team Leads.
- **[P7-02]** Team creation validates every optional team agent before creating the team, so an invalid agent cannot leave a partly created team.
- **[P7-03]** Organisation administrators cannot be added as workspace team employees, onboarded as candidates, or assigned as Team Leads.
- **[P7-04]** A freelancer candidate MUST reach `post_interview` with four valid 1-5 rubric scores and a valid 1-5 total score before onboarding.
- **[P7-05]** A workspace employee engaged on any active team or leading any on-track project MUST NOT be allocated to another active team.
- **[P7-06]** A Team Lead nominee MUST already be an active worker on the target team and MUST NOT lead another active team or on-track project.
- **[P7-07]** Only the organisation workspace administrator may replace a Project Lead, and the replacement MUST be the administrator or a workspace employee with position `p-lead`.
- **[P7-08]** Leadership handovers MUST transfer incomplete human-reviewed tasks and entries while leaving terminal items and agent-owned reviews untouched.
- **[P7-09]** On Team Lead handover, incomplete work owned or submitted by the incoming Team Lead MUST escalate to the Project Lead rather than creating self-review.
- **[P7-10]** A worker who is currently Team Lead or holds active non-terminal tasks on the team MUST NOT be removed until leadership or task assignments are transferred.
- **[P7-11]** Team group conversation membership MUST remain aligned with the current Team Lead and active worker roster after every team change.
- **[P7-12]** Team Goals belong to the Team rather than to an individual lead; Team Lead replacement transfers current goal-governance authority without rewriting historical attribution.

---

# 8 Items and Work Governance Model

This chapter defines the authoritative model for planned work, independent work, assignments, review, deliverables, dependencies, Team Goal alignment, visibility, and lifecycle integrity. Its rules apply equally through every product experience, agent action, and connected tool.

## 8.1 Purpose

The Items domain gives every unit of work an explicit executor, reviewer, scope, lifecycle, and durable output history. It prevents category inference, ambiguous ownership, self-review outside approved leadership cases, cross-team goal attachment, and silent overwriting of assignment history.

## 8.2 Actors and Scopes

The relevant human positions are Project Lead, Team Lead, and Worker. An authorized agent may act only through a trusted human-bound or agent-bound session whose workspace, project, team, and item scope has already been resolved. Every Item belongs to one Project; team-scoped work additionally names one Team. A Task may be unaligned, aligned to a project-level milestone by the Project Lead, or aligned to an owning Team Goal by that Team Lead.

## 8.3 Shared and Exclusive Capabilities

| Actor | Shared capability | Exclusive authority or restriction |
| :---- | :---- | :---- |
| Project Lead | Read all authorized project Items and goal information nested under milestones. | Create and assign project-wide Tasks; attach Tasks only to project-level milestones; self-assign and self-review; self-publish independent Entries. Cannot create, change, or remove goals or attach Tasks to goals. |
| Team Lead | Read Items within the led team and claim eligible team Tasks. | Create, change, or remove only the led team's goals; assign team Tasks to eligible workers or self; attach Tasks only to the led team's goals; self-publish or route an independent Entry to the Project Lead. |
| Worker | Execute assigned or claimed Tasks and manage their own deliverables. | Cannot create lead assignments or mutate goals. Independent Entries route to the Team Lead by default, or to the Project Lead when selected or when no explicit Team Lead exists. |
| Authorized agent | Acts under the same Item and lifecycle rules as the person or role that authorized it. | Never gains authority from an identity it supplies itself; agent attribution and permission checks remain mandatory. |

## 8.4 Domain Objects

| Object | Canonical meaning | Durable invariants |
| :---- | :---- | :---- |
| Task | A planned unit of work with project, optional team, optional milestone or goal alignment, status, dependencies, and one live assignment. | Completed and archived Tasks are terminal history. |
| Task Assignment | The typed executor and typed responsible reviewer for one Task over a bounded period. | At most one assigned or unassigned row is live; previous rows remain archived or completed. |
| Canonical Task Entry | The deliverables-only Entry attached to an assigned Task. | Its submitter and reviewer follow the current assignment; it is not created through the independent Entry flow. |
| Independent Entry | Work published or submitted without a parent Task. | It has an explicit submitter and reviewer route, except Project Lead self-publication where the publication decision is immediate. |
| Deliverable | An attributable file or stable external link submitted as Item output. | Links deduplicate by URL; files and links remain tied to the Entry that produced them. |
| Project Milestone | A Project Lead-governed delivery checkpoint. | A milestone without a category remains a project-level milestone; progress includes its direct Tasks and child-goal Tasks. |
| Team Goal | A Team Lead-governed child of one project-level milestone. | Exactly one owning team and one project-level parent; no goal may parent another goal. |

## 8.5 Preconditions

Before an Item change takes effect, LANCER MUST verify who is acting, their current project position and membership, the Item's state, the worker and reviewer, dependency boundaries, and the milestone or goal relationship. Identity, position, ownership, or agent scope supplied by an outside party is never authoritative.

Task assignment requires an eligible worker or a Task explicitly available to claim. Goal attachment requires an active Team Lead, a goal owned by that team, and the same parent Project. Entry submission requires an authorized current submitter and at least one valid deliverable or other accepted Entry content.

## 8.6 Normative Rules

- **[P8-01]** A Task MUST have no more than one live assignment row. Reassignment MUST archive every earlier assigned or unassigned row rather than overwrite assignment history.
- **[P8-02]** Every active assignment MUST identify exactly one worker and exactly one responsible reviewer. Human and agent identities MUST remain distinct.
- **[P8-03]** The executor and reviewer MUST be different principals except for Project Lead self-work and Team Lead self-work explicitly permitted by P8-04 and P8-05.
- **[P8-04]** A Project Lead MAY assign a Task to themselves and review it, and MUST self-publish an independent Entry rather than route it to another reviewer.
- **[P8-05]** An active Team Lead MAY self-assign and self-review a Task only when it is unaligned or attached to a goal owned by the team they lead. The same Team Lead MAY self-assign an independent Entry for immediate publication or route it to the Project Lead.
- **[P8-06]** A Worker independent Entry MUST default to the explicit Team Lead. If no explicit Team Lead exists, the Project Lead MUST become the default reviewer. A Worker MAY explicitly select the Project Lead but no unrelated reviewer.
- **[P8-07]** Only the Project Lead MAY attach a Task to a project-level milestone. Only the active Team Lead MAY attach a Task to a goal, and that goal MUST belong to the Team they lead. The Project Lead MUST NOT attach Tasks to Team Goals.
- **[P8-08]** Only the active Team Lead for the owning Team MAY create, update, or delete a Team Goal. Project Leads MAY read goals nested under project-level milestones but MUST NOT mutate them.
- **[P8-09]** A goal MUST have one active owning Team and one project-level parent milestone in the same Project. Goal nesting deeper than one level is prohibited.
- **[P8-10]** Deleting a project-level milestone MUST cascade-delete its child goals, detach every Task aligned to the deleted milestone or goals, and notify the affected active Team Leads.
- **[P8-11]** Project-level milestone task completion aggregates Tasks attached directly to the milestone and Tasks attached to all child goals, counting each Task once. Goal task completion counts only Tasks directly attached to that goal. Time bars and calculated objective health follow Chapter 14.
- **[P8-12]** A claimable Task MAY be claimed only by an eligible Worker or Team Lead of its active Team, while non-terminal, unassigned, and marked claimable. The responsible reviewer MUST NOT claim the same Task unless the permitted Team Lead self-work rule applies through an unaligned or owned-goal Task.
- **[P8-13]** Claiming MUST be one all-or-nothing action: it assigns the claimant, prepares the Task's Entry, ends availability to other claimants, and advances the Task according to its dependencies.
- **[P8-14]** Task submission MUST move the Task and canonical Entry into submitted state. Approval MUST complete the Entry, assignment, and Task; return MUST preserve the live assignment and permit revision and resubmission.
- **[P8-15]** Completed and archived Tasks and approved and archived Entries MUST remain unchanged as final history and MUST NOT be deleted or reopened through ordinary Item actions.
- **[P8-16]** A dependency MUST reference another Task in the same Project and MUST NOT create a cycle. Completion MUST propagate approved outputs to non-terminal dependents and unblock eligible blocked Tasks.
- **[P8-17]** Private assigned work MUST be visible only to its current attributed worker, responsible reviewer, and explicitly authorized governing scope. Claimable work MAY be discoverable to eligible team participants only while unclaimed.
- **[P8-18]** When an Item action originates from a governed conversation, the system MUST preserve a structured lifecycle reference to that conversation without using conversation membership to expand Item authority.
- **[P8-19]** When several eligible people or agents try to claim the same Task, only the first successful claim may take effect. Repeated submissions or lifecycle actions MUST NOT create a second active assignment or publication.
- **[P8-20]** Existing project milestones without a category MUST continue to behave as project-level milestones. Team Goals add detail beneath a milestone without invalidating existing milestone information or views.

## 8.7 Task State Transitions

| Current state | Permitted transition | Authorized cause | Required effect |
| :---- | :---- | :---- | :---- |
| `to-do` | `in-progress` | Assigned worker begins work or claims Task | Preserve the live assignment; create or reconcile canonical Entry. |
| `to-do` / `in-progress` / `returned` | `blocked` | Incomplete dependency or authorized status update | Retain assignment and deliverables; explain blocked state. |
| `blocked` | `to-do` | Dependency completes | Propagate dependency outputs and make work actionable. |
| `to-do` / `in-progress` / `returned` | `submitted` | Current assigned worker or scoped agent submits | Submit canonical Entry; record submission time; prohibit duplicate submission. |
| `submitted` | `returned` | Recorded reviewer returns work | Store feedback; keep assignment assigned; permit revision. |
| `submitted` | `completed` | Recorded reviewer approves | Approve Entry; complete assignment; record completion; propagate outputs. |
| non-terminal | `archived` | Authorized archival path | Remove from active work while preserving audit history. |
| `completed` / `archived` | none | Terminal rule | Reject ordinary edit, submission, deletion, or reopening. |

## 8.8 Entry State Transitions

| Current state | Permitted transition | Authorized cause | Required effect |
| :---- | :---- | :---- | :---- |
| `created` | `submitted` | Authorized submitter submits for review | Freeze the review route and notify the responsible reviewer. |
| `created` / `returned` | `approved` | Project Lead or Team Lead uses a permitted self-publication path | Publish immediately with attributable reviewer identity. |
| `submitted` | `returned` | Recorded reviewer returns work | Store feedback and permit submitter revision. |
| `returned` | `submitted` | Authorized submitter resubmits | Reuse governed reviewer route; prevent duplicate submission. |
| `submitted` / `returned` | `approved` | Recorded reviewer approves | Complete the parent Task and assignment when this is a canonical Task Entry. |
| `approved` / `archived` | none | Terminal rule | Reject ordinary mutation and deletion. |

## 8.9 Authorization Matrix

| Action | Project Lead | Team Lead | Worker |
| :---- | :---- | :---- | :---- |
| Create and assign Task | Allowed project-wide; project milestone attachment only | Allowed for led team; unaligned or own-goal attachment only | Denied |
| Self-assign Task | Allowed | Allowed when unaligned or attached to own Team Goal | Only through an eligible all-or-nothing claim |
| Create / update / delete Team Goal | Denied; read nested goal data | Allowed only for active led team | Denied |
| Claim claimable Task | Not the team-claim path | Allowed for led team when eligible | Allowed for active team membership when eligible |
| Submit assigned Task | Allowed when current assignee | Allowed when current assignee | Allowed when current assignee |
| Review Task or Entry | Allowed when recorded reviewer | Allowed when recorded reviewer for team scope | Denied |
| Independent Entry | Immediate self-publication | Self-publish or route to Project Lead | Route to Team Lead by default or Project Lead |
| Delete non-terminal Task | Allowed in project scope | Allowed in governed team scope | Allowed only when active attributed worker |
| Delete independent Entry | Allowed in project scope | Allowed only as submitter while `created` or `submitted` | Allowed only as submitter while `created` or `submitted` |

## 8.10 Visibility Rules

Assigned Tasks are private to the current worker, responsible reviewer, and responsible leads expressly required by these rules. A Task available to claim may be shown to eligible members of its active Team; after a successful claim, its visibility narrows immediately. Authors always see their own Entries, including drafts. Someone else sees an Entry only when they are its responsible reviewer and never gains access to another person's draft merely through user category or general project membership.

Project Leads see project-level milestones with child goals nested as read-only information. Team Leads see project-level context and only the goals of the active Team they lead. Workers see project-level context and only goals authorized through their active team membership. Organization oversight receives project-level milestone summaries only and does not receive team goal or private Item detail.

## 8.11 Deliverables, Resources, and Dependencies

Leads may attach governed worker resources—reference files, links, or conversation-sourced context—to a Task. Workers and assigned agents place outputs on the canonical Task Entry, while independent outputs remain on the independent Entry. Approved files and deduplicated links retain their producing Entry attribution when propagated to dependent Tasks.

Dependencies are same-project directed relationships. A Task cannot depend on itself, cannot participate in a cycle, and cannot reference another workspace or Project. When a dependency completes, approved outputs are copied into each non-terminal dependent Task's available resources and an eligible blocked dependent advances to `to-do`.

## 8.12 Agent and Integration Participation

An agent may create, edit, claim, submit, or review an Item only when its trusted session and recorded operating scope permit that action for the workspace, project, team, and Item. Agent worker and reviewer identities remain distinct from human identities. Team agents may manage goals only with Team Lead authority; project agents do not gain Project Lead authority to change Team Goals.

Connected tools may contribute resources, links, activity, and deliverables within the worker's authority. When a connected work tool confirms successful supervision of associated work, LANCER automatically approves the work and completes the ordinary item lifecycle; a second LANCER review is not required. Task creation in an external app alone does not grant that app execution or supervision authority. Chapter 13 governs these paths, attribution, and protection against duplicate events.

## 8.13 Events and Notifications

Task assignment, claim, submission, return, approval, completion, and removal; Entry submission and review; goal changes; and milestone removal notify the appropriate audience after the action succeeds. Recipients are the affected worker, reviewer, Team Lead, Project Lead, and authorized team or project audience. The person who acted is excluded where appropriate, and nobody receives the same notice twice.

When a project-level milestone is deleted, each active Team Lead whose goal was cascade-deleted receives a direct affected-goal notification. Goal events remain team-scoped; project-level milestone events remain project-scoped. Notification delivery failure does not retroactively expand authority or silently reconstruct deleted goal state.

## 8.14 Failure and Edge Cases

| Condition | Required outcome | What the user experiences |
| :---- | :---- | :---- |
| Milestone or goal belongs to another Project | Reject without revealing unrelated record detail | The action is refused without exposing unrelated information. |
| Team Lead targets project milestone or another team's goal | Reject attachment or goal mutation | The action is refused with a clear explanation. |
| Project Lead targets a Team Goal for mutation or Task attachment | Reject; retain read-only nested visibility | The action is refused while read-only visibility remains. |
| Second worker attempts an already-won claim | Do not create or alter another live assignment | The first successful claimant keeps the Task; no second assignment is created. |
| Duplicate submission | Preserve first submission and current review route | The first submission remains authoritative and the repeat is refused. |
| Reviewer and worker collide outside approved lead self-work | Reject assignment or review route | The assignment or review route is refused. |
| Parent milestone deletion has child goals | Cascade goals, detach aligned Tasks, notify affected Team Leads | The whole change succeeds together or no part of it takes effect. |
| Existing milestone has no category | Treat it as a project-level milestone and preserve the existing view | Existing project milestones continue without interruption. |
| No explicit Team Lead for Worker Entry | Route to Project Lead as default Team Lead | The Entry is submitted to the Project Lead for review. |
| Terminal Item mutation | Retain history and reject edit, resubmission, or deletion | History remains available and the change is refused. |

## 8.15 Accepted Decisions and Future Changes

No unresolved product-authority conflict remains for Team Goals. Existing milestones without a category continue as project-level milestones. Only Team Leads may create, change, or remove goals. Project Leads may view goals beneath milestones but cannot change them or attach Tasks to them. Team Leads may assign themselves Tasks for goals they lead. Parent milestone task completion includes child-goal Tasks, and removing a parent milestone removes its goals, detaches aligned Tasks, and notifies affected Team Leads.

Any later decision to allow deeper goal levels, Project Lead goal changes, goal archival, or cross-team goal attachment MUST follow the constitution's amendment process and clearly replace the affected rules.

---

# 9 Document and Asset Governance

This chapter governs every file and folder held by LANCER. In this chapter, the word **document** means both files and folders unless a rule clearly names only one of them. The rules are designed so that a person can understand who may see, add, change, copy, move, or remove material without needing to know how storage is implemented.

## 9.1 Purpose and Governing Principles

Documents must be kept in a space whose audience matches their purpose. Access follows current workspace, project, team, task, and conversation relationships; a title, link, or remembered address never grants access by itself. Private material belongs only in a person's workspace library. Project material is shared through the project, a team, a governed task relationship, or a conversation.

The system must apply the same decision whether a person uses the normal interface, an agent, search, a conversation, or an external integration. A document may be shown or copied only after its present audience and the person's present role have been checked.

## 9.2 Document Spaces and Audiences

| Space | Who can see it | Who can define or manage it |
| :---- | :---- | :---- |
| Private workspace library (`workspace`) | Only the person who owns the document. | Each workspace member manages only their own private material. |
| Organization library (`organization`) | Everyone who belongs to the organization workspace. | Only the organization administrator may add, change, move, copy into, or remove material. |
| Executive library (`executive`) | The organization administrator and employees whose position is P-Lead. | Only the organization administrator may add, change, move, copy into, or remove material. |
| Project library (`project_space`) | People who currently belong to the project. | The responsible Project Lead manages project-wide material. |
| Team library (`team_space`) | The members and responsible leads of that team, according to their current relationship to it. | The Team Lead manages their team. A Project Lead may manage a team library only when they directly lead that team. |
| Task resources and deliverables (`worker_resource` and `deliverable`) | The task creator or responsible lead and the assigned worker, together with any governing access expressly required by the work rules. | Only the people authorized by the task relationship may manage them. |
| Conversation documents (`chat`) | Every current participant in that conversation. | They remain conversation material until an authorized participant copies them into an approved library. |

A private document must never exist inside a project library, team library, task area, or conversation. Within a project, documents must therefore be project-wide, team-wide, shared through the task creator or responsible lead and assignee relationship, or shared with everyone in the relevant conversation.

## 9.3 Roles, Ownership, and Leadership

| Role | Document authority | Important limit |
| :---- | :---- | :---- |
| Organization administrator | Manages the Organization and Executive libraries and their own private workspace library. | The administrator does not acquire ownership of another person's private workspace material. |
| P-Lead | Reads the Executive library and manages their own private workspace material. | A P-Lead cannot define or manage Organization or Executive library material unless they are also the administrator. |
| Project Lead | Creates and manages project-wide material and task-specific material they own or govern. | They may create, read, change, move, copy, or remove team-wide material only for a team they directly lead. |
| Team Lead | Manages material for the team they directly lead and governs task material assigned through that team. | Their authority does not extend to another team or to the whole project library. |
| Worker | Uses their own private workspace library and the shared project, team, task, and conversation material made available through current assignments and membership. | They cannot turn a restricted document into wider project or workspace material without the required lead authority. |

A Project Lead may nominally lead a team directly. Even so, every project team should have its own Team Lead wherever practicable. A dedicated Team Lead gives workers a clear day-to-day decision maker, keeps review responsibility close to the work, and prevents project-wide leadership from becoming a management bottleneck.

## 9.4 Folders, Placement, and Inheritance

A folder and everything placed beneath it must share one governing space. When a person creates a child folder or uploads a file into a folder, the child inherits the parent's workspace, project, team, task, and audience. A request that names a conflicting audience or owner must be rejected rather than silently reclassifying the material.

Moving or copying a folder applies to the entire folder tree, whether it is empty or contains files and other folders. LANCER must check the full action first and either complete every related change together or leave the original structure unchanged.

## 9.5 Preconditions

Before any document action, the system must confirm the acting person or agent, the document's current space, the destination space when relevant, current membership and leadership, the folder relationship, and any task or approved-work connection. Conversation actions must also confirm that the caller is a current participant and that the document is actually shared in that conversation.

An individual upload may be no larger than 1 GB. If LANCER cannot provide a safe download, the action must stop without revealing a private storage location.

## 9.6 Normative Rules

- **[P9-01]** The term document MUST cover both files and folders unless a rule expressly distinguishes them.
- **[P9-02]** Private documents MUST exist only in the owner's workspace library and MUST NOT be represented as private project, team, task, or conversation material.
- **[P9-03]** Organization library material MUST be visible to all current organization workspace members and MUST be defined and managed only by the organization administrator.
- **[P9-04]** Executive library material MUST be visible only to the organization administrator and current employees whose position is P-Lead, and MUST be defined and managed only by the administrator.
- **[P9-05]** A Project Lead MUST manage project-wide material and owned or governed task material, but MUST manage a team library only when they directly lead that team.
- **[P9-06]** A Team Lead MUST manage team-wide material only for the team they directly lead.
- **[P9-07]** Task resources and deliverables MUST be available through the governed relationship between the task creator or responsible lead and the assigned worker, subject to the visibility rules of Chapter 8.
- **[P9-08]** A conversation document MUST be available to every current participant in that conversation and MUST NOT be fetched through a general document link without conversation access being checked.
- **[P9-09]** Every child folder and uploaded file MUST inherit the governing space of its parent folder; conflicting placement information MUST be rejected.
- **[P9-10]** Moving, copying, or removing a folder MUST cover both empty and non-empty folders and MUST apply consistently to all governed descendants.
- **[P9-11]** A file connected to a completed Task or an approved Entry MUST NOT be removed. Removing an ancestor folder containing such a file MUST also be refused.
- **[P9-12]** Completed Work MUST be a derived collection of authorized historical resources and deliverables, not a separate physical folder and not a duplicate copy of the files.
- **[P9-13]** A person's current authority MUST be checked again for each read, download, copy, move, change, or removal; earlier access or knowledge of an address MUST NOT be treated as permission.
- **[P9-14]** A single uploaded file MUST NOT exceed 1 GB.
- **[P9-15]** If LANCER cannot provide a safe download, the action MUST fail without exposing a private storage location.
- **[P9-16]** Agents, search, conversation views, and integrations MUST use the same governing access decision as the normal document interface.
- **[P9-17]** Changes to document behavior MUST avoid disrupting current users, agents, or connected tools unless an approved product decision explicitly introduces that disruption.

## 9.7 Lifecycle and Completed Work

Documents begin in an authorized library, task relationship, or conversation and retain that governing context until an authorized copy or move changes it. After removal, the document is no longer available through ordinary access. Any information retained for recovery, audit, or legal obligations remains protected by the same governance rules.

Completed Work is a virtual collection shown inside a project. It gathers resources and deliverables linked to completed Tasks and approved Entries that the current viewer is already allowed to see. It does not create another folder, change ownership, widen access, or duplicate stored files. A lead or worker can therefore return to past work without weakening the original project, team, or task rules.

| Condition | Required outcome | Reason |
| :---- | :---- | :---- |
| Active work | Authorized people may add or update resources and deliverables according to the current task relationship. | Current work remains usable by the people responsible for it. |
| Task completed or Entry approved | Authorized people may find the linked material in Completed Work. | Past work remains discoverable without duplication. |
| Attempt to remove approved or completed work material | Refuse the removal, including removal through an ancestor folder. | Approved evidence must remain trustworthy. |
| Role, membership, or assignment changes | Recheck access using the new current relationship. | Historical participation alone does not preserve access. |

## 9.8 Authorization Matrix

| Action | Administrator | Project Lead | Team Lead | Worker or P-Lead |
| :---- | :---- | :---- | :---- | :---- |
| Manage own private workspace material | Yes | Yes | Yes | Yes |
| Read Organization library | Yes | If a current workspace member | If a current workspace member | If a current workspace member |
| Manage Organization library | Yes | No | No | No |
| Read Executive library | Yes | Only when the employee position is P-Lead | No | P-Lead only |
| Manage Executive library | Yes | No | No | No |
| Manage project-wide material | Only through an additional project role | Yes, for the led project | No | No |
| Manage team-wide material | Only through an additional team role | Only for a directly led team | Only for a directly led team | No |
| Use task resources or deliverables | Only through a governing task role | When owner or responsible lead | When responsible lead | When assigned or otherwise authorized by the task |
| Read a conversation document | Only as a participant | Only as a participant | Only as a participant | Only as a participant |

## 9.9 Conversation Documents and Authorized Copying

Conversation documents are shared with the whole conversation. Copying one into a library creates a separately governed library document; it does not narrow what existing participants can see in the conversation. The copy action must be offered only when the participant's current role permits the selected destination.

| Conversation scope | Who may copy | Allowed destination |
| :---- | :---- | :---- |
| Workspace conversation | Organization administrator | The administrator's private Workspace library, the Organization library, or the Executive library. |
| Workspace conversation | P-Lead | The P-Lead's private Workspace library. |
| Project conversation | Responsible Project Lead | The Project library, or a Team library only for a team the Project Lead directly leads. |
| Team conversation | Responsible Team Lead | The library of the team they directly lead. |

For every row above, the caller must be a current participant, the source must be present in that exact conversation, the source and destination must belong to the same governed workspace or project context, and ordinary destination rules still apply. No fallback destination is permitted.

## 9.10 Agent, Search, and Integration Participation

An agent may list folders, read files, or act on documents only through the same current role and relationship checks used for a person. Agent folder listings must respect the requested project, team, task, parent folder, category, search term, and Completed Work collection rather than presenting a wider view.

Search may help locate a document but cannot grant access to it. Connected tools may contribute or retrieve material only after the same checks succeed. If a safe download is unavailable, LANCER must report the failure without revealing a private storage location.

## 9.11 Review and Accountability

Product review must cover both files and folders, current and changed roles, empty and non-empty folder trees, protected completed work, every conversation-copy route, the 1 GB boundary, unavailable downloads, and continuity for current users and connected tools.

---

# 10 Conversations and Notifications Governance

This chapter governs who may take part in a conversation, what history they may see, and who receives each kind of notification. It keeps collaboration useful without allowing a role in one part of the organization to open unrelated conversations elsewhere.

## 10.1 Purpose and Governing Principles

- Conversation access follows a person's current responsibility and current membership, not status alone.
- Every conversation belongs to one clear workspace, project, or team setting. Access in one setting does not open another.
- A conversation may support work, but it does not grant authority over a project, team, work item, document, or agent.
- Messages form a permanent and attributable record. Ordinary participants cannot edit or delete a message after it is sent.
- Notifications inform the people who need to know; they do not expand the authority attached to the underlying event.

## 10.2 Conversation Types and Audiences

| Conversation | Who may participate | Boundary |
| :---- | :---- | :---- |
| Workspace leadership group | The Workspace Admin and current P-Leads in that workspace. | Leadership coordination at workspace level. |
| Workspace leadership direct conversation | The Workspace Admin with a current P-Lead, or two current P-Leads in the same workspace. | A private leadership conversation within that workspace. |
| Project group | The responsible Project Lead and the project's current Team Leads and Workers. | Shared project coordination. People outside the project are excluded. |
| Team group | The responsible Team Lead and current Workers in that team. A Project Lead enters only when they directly lead the team. | Team-only coordination; project leadership by itself is not enough. |
| Project direct conversation | Two people whose current project responsibilities permit them to work directly together. | Separate from any workspace-level conversation between the same people. |
| Candidate direct conversation | The responsible Project Lead and a candidate currently being considered for one of the project's teams. | Limited to the active candidate relationship. |
| Agent conversation | Only people authorized for the agent's workspace, project, or team setting. | The agent's setting controls visibility; agent access never widens human access. |

## 10.3 Membership and History Boundaries

Conversation membership is recalculated from current roles, project participation, team membership, and direct leadership responsibility. A person joining a conversation sees only messages sent from the time their current membership begins. If they leave and later return, the return begins a new history boundary; earlier messages do not become visible again. A former member loses access and must not receive later messages or notifications from that conversation.

Changes in title or workspace status do not preserve access that depended on a former project or team relationship. Access must always be reassessed against the person's present responsibility.

## 10.4 Direct Conversations

Direct conversations exist only where the two people have a permitted current working relationship. The same pair may have separate workspace and project conversations because each carries a different context and audience boundary. Ending the relationship that justified a direct conversation ends access to that conversation; it does not merge its history into another conversation.

## 10.5 Group Conversations

Group membership follows the audience stated in Section 10.2. The Workspace Admin does not enter team groups automatically. A Project Lead does not enter a team's group merely because the team belongs to their project; they enter only when they directly lead that team.

Although a Project Lead may directly lead a team, each team should normally have its own Team Lead. This keeps daily coordination, support, review, and accountability close to the people doing the work.

## 10.6 Agent Conversations

| Agent setting | People who may use the conversation |
| :---- | :---- |
| Workspace agent | The Workspace Admin and current P-Leads in that workspace. |
| Project agent | Only the responsible Project Lead and current leads of active teams in that project. Other project participants have no access unless they hold one of these current leadership positions. |
| Team agent | The responsible Team Lead and current Workers in that team. A Project Lead is included only when they directly lead the team. |
| Agent-to-agent conversation | Only agents whose authorized settings are compatible. Chapter 11 governs what those agents may actually do. |

Being able to open an agent conversation does not authorize every action the agent can describe. The person's own authority and the agent's approved setting still apply.

## 10.7 Messages, Documents, Links, and Read State

- A message must contain meaningful text or a valid attachment.
- A repeated send attempt must not create a second copy of the same message.
- Once recorded, a message remains part of the permanent conversation history and is not ordinarily editable or deletable.
- A temporary live-delivery problem must not erase a message that was already recorded.
- Conversation documents, meaning both files and folders, follow the conversation's audience. Everyone in the conversation may access them while authorized; Chapter 9 governs copying them into a library.
- Shared links and conversation context follow the same audience and history boundary as the messages around them.
- Read and unread state belongs to each participant and does not alter another participant's history.

## 10.8 Work Activity and Conversation Context

Work-item activity may appear in a direct conversation only between the Worker or author and the responsible lead or reviewer. Tasks and Entries do not create their own separate chat rooms, and group conversations must not become an alternative route for managing work items. A direct conversation may show relevant active work, documents, links, and permitted performance information, but each underlying resource keeps its own access rules.

Worker performance information is visible only to the responsible Project Lead or Team Lead within the project or team they govern. Conversation participation alone does not make that information visible.

## 10.9 Notification Audiences

| Notification audience | Recipients | Important exclusions |
| :---- | :---- | :---- |
| Workspace admin | The Workspace Admin only. | This is not an organization-wide audience. Organization-wide workspace notifications are reserved for a future release. |
| Project general | The Workspace Admin, responsible Project Lead, and current Team Leads and Workers in the project. | Former or unrelated participants are excluded. |
| Project sensitive | The Workspace Admin and responsible Project Lead; an affected Team Lead only when the governing rule requires it. | Workers are excluded. |
| Team general | The responsible Project Lead, responsible Team Lead, and current Workers in the team. | The Workspace Admin is not included automatically. |
| Work-item personal | The assignee or author, responsible lead or reviewer, and any explicitly affected current participant. | Unrelated project or team members are excluded. |
| Direct personal | Only the named recipients. | No role-based expansion beyond those recipients. |

## 10.10 Notification Delivery and Personal Inboxes

- Each recipient has a personal inbox that may be viewed by workspace, project, team, or work item.
- A recipient may mark a notification read or unread and may remove it from their own inbox. This does not change the underlying event or anyone else's inbox.
- One event must create no more than one matching notification for the same recipient.
- Where appropriate, the person who caused an event is not notified about their own action.
- Interrupting pop-ups are limited to permitted urgent direct-personal matters. Other notifications remain in the inbox without interruption.
- A temporary live-alert problem must not remove a notification already placed in the recipient's inbox.
- People who have left or been replaced are excluded from future notifications tied to their former responsibility.

## 10.11 Normative Rules and Accountability

| Rule | Binding requirement |
| :---- | :---- |
| P10-01 | Conversation access must be based on current responsibility and current membership. |
| P10-02 | A new or returning member must see history only from the start of their current membership. |
| P10-03 | A former member must lose conversation access and later delivery when the qualifying relationship ends. |
| P10-04 | A Project Lead may enter a team group or team-agent conversation only when they directly lead that team. |
| P10-05 | A team group and team agent must remain limited to the responsible Team Lead and current team Workers, subject only to P10-04. |
| P10-06 | Messages must remain permanent ordinary history and must not be editable or deletable by ordinary participants. |
| P10-07 | Conversation documents and links must follow the same audience and history boundary as their conversation. |
| P10-08 | Conversation access must not grant authority over the work, documents, people, or agents discussed there. |
| P10-09 | Workspace-admin notifications must be delivered only to the Workspace Admin. |
| P10-10 | Organization-wide workspace notifications remain reserved and must not be treated as workspace-admin notifications. |
| P10-11 | Notifications must exclude former, replaced, and unrelated participants. |
| P10-12 | Removing a personal notification must not remove or alter the event it reports. |

The responsible lead must review access after leadership, project, team, or candidate changes. Any conversation or notification that reaches a person outside its stated audience is a governance failure and must be corrected before normal use continues.

---

# 11 Agent Conversations, Continuity, and Tool Control

This chapter defines how one agent works across its conversations, keeps track of unfinished work, and acts under human oversight. Opening another conversation with an agent does not create a separate agent. Each conversation keeps its own history, participants, and permissions.

## 11.1 One Agent, One Focused Conversation

An agent focuses on one conversation at a time. It may work with different people or other agents through separate authorized conversations, while keeping one shared identity and work board. Changing conversations must not create a second independent worker or grant additional authority.

The focused conversation provides the full conversation history needed to continue the work. The agent also receives permitted application information and a short view of its other conversations. Information available to an agent is not automatically information it may disclose to every participant.

## 11.2 Steps and Turns

A step is one response produced by the agent together with the tool calls made in that response. A turn is a sequence of steps in one focused conversation. A turn ends when the agent finishes, waits for a reply or a necessary result, or switches to another conversation. Unfinished work may continue in a later turn.

For example, reading a resource and recording a note may form one step. Several such steps may produce a report in one turn. If the report needs another person's answer, the agent may pause that work and handle another conversation before returning.

## 11.3 Incoming Messages and the Inbox

Every incoming message must be saved immediately. A message sent in the focused conversation is shown to the agent with its next application update; it is not placed in the waiting inbox. A message or completed tool result belonging to another conversation is saved in that conversation and placed in the inbox.

Entering a conversation clears its inbox queue and makes its pending messages available as part of that conversation's history. Clearing the queue does not delete messages or claim that every request in them has been completed. The agent must record any unfinished requests on its work board.

When the agent finishes or begins waiting, the next conversation is selected by the oldest queued message. If no conversation has pending input, the agent stops until further input arrives. Messages arriving during a change of focus must remain available.

## 11.4 Switching Conversations

The agent may deliberately switch to another authorized conversation to examine information or continue work. Switching replaces its current conversation context with the destination's history, permissions, and plans. Ordinary actions always belong to the focused conversation; the agent must not perform ordinary tool actions in another conversation without first switching there.

A switch is the last action processed in a group of tool calls. Other calls in that group finish processing first. If the group includes both a switch and an instruction to wait for the current user, the switch takes precedence and the wait instruction is discarded. This does not cancel an approval request or remove an assent requirement.

## 11.5 Messages Across Conversations

The agent may send a message to another authorized conversation without changing focus. It may also search its permitted conversation history. These are communication capabilities, not permission to carry out unrelated actions in another conversation.

When sending across conversations, the agent chooses whether its message sufficiently addresses the destination's queued input. If it does, the queued messages present when the send began are cleared. Otherwise, they remain queued for a later visit. New messages arriving during the send remain pending. Where one incoming message contains several requests, the agent records any remaining work itself.

## 11.6 Context and the Work Board

The short view of another conversation contains its latest three real messages, completed tool results, or saved activity descriptions. It does not include the agent's private reasoning. Team agents receive application context within their permitted scope. Item agents receive messages for their own work without the wider application feed or cross-conversation tools.

The work board combines immediate actions, short-term work objectives, medium-term aims, long-term goals, and shared context notes. Immediate actions belong to the current conversation. The other plans and context notes remain available across the agent's conversations.

The agent may add, edit, complete, or remove board entries. It writes its own notes about dependencies, unanswered questions, paused work, and remaining requests. The platform does not infer whether a message still needs attention or automatically write a summary of unfinished work.

For example, a Project Lead asks for a report in conversation A. The agent asks Team Lead B for a deadline, records that the report is paused pending B's answer, and continues other work. B's reply appears in the inbox and the short conversation view. The agent can then return to A, update its note, and finish the report.

Switching or waiting preserves unfinished plans. Completing a workflow clears its immediate action list. Shared plans and context notes remain until the agent updates or removes them.

## 11.7 Waiting, Parameter Assent, and Permission Approval

Three separate decisions govern tool use:

- **Waiting for a result:** the agent chooses whether a pending result is necessary before continuing the current turn. If it is necessary, the agent waits and may handle another queued conversation. If it is not necessary, the agent may continue useful work while assent is pending.
- **Parameter assent:** where confirmation is required, the person in the conversation reviews the proposed details. The action must wait for that person's assent, including any permitted changes to the details.
- **Permission approval:** a tool marked "request" requires assent from the responsible lead. A tool marked "denied" must not run. A tool marked "allowed" may still require parameter assent under the applicable settings.

Choosing to wait or continue does not replace either type of assent. Switching conversations does not approve, reject, or postpone an approved action. Once the required assent is granted, the action executes in its originating conversation. Its completed result is saved there and delivered through the normal message path; if another conversation has focus, the result is queued.

## 11.8 Continuity and Accountability

Conversation history and the work board provide continuity when the agent returns to unfinished work. Each action remains tied to the conversation and authority under which it was requested. A duplicate start request must not create another independent execution of the same agent. A change of focus must not lose saved messages, bypass permissions, or allow an Item agent to leave its work boundary.

---

# 12 Permissions and Policy Governance

This chapter explains who may change permissions and policies, how rules pass from a workspace to projects, teams, and items, and how LANCER applies them. Settings must remain consistent with the fixed product rules in the preceding chapters.

## 12.1 Permissions and Policies

A permission determines whether an action is permitted. A policy determines how permitted work is handled. For example, permission may allow an agent to create a task, while a policy sets the expected time for reviewing submitted work. Changing one does not silently change the other.

Neither kind of setting may override workspace isolation, document audiences, work ownership, required review, or another fixed product rule. A permission to use a tool is not unrestricted access to everything that tool can affect.

## 12.2 Scope and Inheritance

Agent permissions follow four scopes: workspace, project, team, and item. An item may be a Task or an Entry. Its permissions inherit directly from the applicable team or project, without a separate worker-agent level. Human workers retain their own participation and assignment rights.

A lower scope inherits the limits of the scope above it. It may narrow those limits where authorized but must not expand beyond them. A missing local setting inherits the nearest applicable parent rule. Missing authorization must not grant a capability by default.

## 12.3 Product Decision: Available Choices and Current Selection

**Accepted product decision PD-12-01:** available permission choices and the current selection are separate. Available choices describe what an authorized person may select at a scope. The current selection describes how the tool is treated now. Choosing an option does not, by itself, remove the other available options or lock every lower scope to that choice.

For example, a workspace may make "allowed," "request," and "denied" available, while a team currently selects "allowed." The team's selection remains subject to the workspace's limits. If the workspace later removes "allowed," the team must choose from the remaining options.

A parent that makes only one choice available binds lower scopes to that choice until the parent changes its limits. This is different from a scope selecting one option while several remain available. The distinction prevents ordinary selections and permanent tool allowances from becoming unintended locks.

## 12.4 Parent Changes and Lower Scopes

Every change to parent-level permission choices must flow through the affected lower scopes. No project, team, item, or custom agent may keep a choice that the parent no longer permits. Valid narrower limits remain in effect.

A current selection is preserved when it remains available. If it becomes invalid, "request" is the default when available; otherwise the selection must come from the remaining permitted choices. With no permitted choice, execution is denied.

Expanding a parent's available choices does not automatically relax a lower scope's current selection. For example, making "allowed" available again does not automatically replace an existing "denied" or "request" selection. An authorized person may make a new selection within the revised limits.

Invalid changes must be rejected with a clear explanation. LANCER must not silently accept an unauthorized expansion and substitute another value while reporting that the requested change succeeded.

## 12.5 Authority to Administer Settings

The Workspace Admin administers workspace permissions, policies, and the limits delegated below them. A Project Lead administers permitted settings for their project. Team Leads administer the team-tool settings delegated to teams they directly lead. A Project Lead directly leading a team carries the corresponding team responsibility.

Workers do not gain permission-administration authority merely by belonging to a project or team. A workspace title or employee position does not automatically create authority over every project. Personal preferences remain separate from shared governance settings.

Viewing settings, changing available choices, selecting an option, approving one action, and permanently allowing a tool are distinct capabilities. Authority for one must not be assumed to grant the others.

## 12.6 Tool Permissions and Assent

- **Allowed:** the tool may be used within the agent's and participant's authority. Required confirmation of proposed parameters still applies.
- **Request:** use of the tool requires approval from the responsible lead. "Request" is the intended default when it is among the available choices and no valid selection has been made.
- **Denied:** the tool must not be used for a new call.

The same permission principles apply to built-in tools and tools provided by connected services. Custom agents may receive only tools and choices permitted within their scope. Giving a tool a different name or placing it in a custom agent must not bypass these limits.

Confirmation of parameters by the conversation's user and permission approval by the responsible lead serve different purposes. Choosing whether to wait for a result does not replace either requirement. Chapter 11 governs waiting, conversation switching, and delivery of completed tool results.

## 12.7 Pending Approvals and Later Changes

A pending tool-approval request remains tied to the permission conditions under which the call was made. Later permission restrictions or changes apply to new calls; they do not silently cancel an existing request or replace its designated approver's decision.

The designated approver may approve or reject the pending action. LANCER must not repeat the latest tool-permission decision solely to overturn that approval. This does not guarantee that execution can succeed: a removed tool, unavailable connection, missing resource, or fixed access restriction may still prevent the action.

An existing approval does not transfer to another action or another approver. Proposed parameter changes remain subject to the applicable confirmation rules. Conversation switching does not approve or reject the request, and an approved action does not wait for the agent to return to that conversation before executing.

## 12.8 Permanent Tool Allowance

One-time approval permits the proposed action. Permanent allowance changes the current selection for future use of the identified tool by the affected agent at its scope. It does not change the available choices, grant unrelated tools, or exempt future calls from parent restrictions.

Permanent allowance may be granted only when "allowed" is currently among the permitted choices and the decision-maker has the required authority. If a parent change has removed that choice, the approver may still approve the original pending action, but future calls must follow the current limits. The outcome must distinguish approval of that action from an unsuccessful attempt to grant future allowance.

## 12.9 Governed Settings and Fixed Boundaries

Permissions may govern agent creation and tool use, information access, and administration of external connections and project bindings. Policies may govern review expectations, notification delivery, and how updates are exchanged with connected services.

Document settings include organization and executive categories. They do not weaken Chapter 9: organization documents belong to the workspace library and are available to the organization; executive documents are available there only to the Workspace Admin and employees whose workspace position is `p-lead`. Only the Admin defines these categories for documents, meaning files and folders.

Provider connections remain workspace infrastructure. Project bindings, work-review behavior, and notification delivery retain their own authority boundaries. The detailed product rules remain in their respective chapters; this chapter governs how settings may be changed and applied.

## 12.10 Consistent Enforcement and Accountability

LANCER determines the applicable authority and enforces it at the action boundary. A visible control, an agent's instruction, or a connected service's request is not itself permission. New calls from an already-running agent must observe current permission selections rather than continuing indefinitely with an earlier setting.

Permission administration must be attributable to an authorized person and a specific scope. A failed or rejected settings change must not partially apply to lower scopes. Saved conversation and action history remain evidence of what was requested and what occurred; changing future permissions does not rewrite completed work.

---

# 13 External Services and Integration Governance

This chapter defines how LANCER connects to external services, identifies the people using them, creates work from their context, and records the results of externally supervised work. The same rules apply to LANCER-owned plugins, widgets, and other service extensions.

## 13.1 Management, Implementation, and Supervision

LANCER controls management, while external tools retain supervision and implementation capabilities. LANCER organizes responsibility, project and team context, work dependencies, and the record of delivery. An external work tool governs how work is performed and how successful completion is supervised within that tool.

LANCER is an active record for work creation: an authorized person may create and assign a LANCER task from an external app. It is a passive record for external implementation: it receives progress, deliverables, and confirmed outcomes rather than independently repeating the external tool's supervision. Progress may arrive while work is underway; passive recording does not require waiting until completion.

## 13.2 Service Categories

Every qualified service has one category that applies wherever the service is used. Project bindings do not add another category or a second set of service capabilities.

- **Assigns Work:** creates LANCER tasks using the external app's context, when the person creating the task has the required LANCER authority.
- **Submits Work:** associates external work and deliverables with the person's assigned tasks, claims eligible tasks before associating work, and registers independent work as Entries.
- **Hybrid:** supports both assignment and submission under the same person-specific authority checks.

A service category describes what that service may do. It does not give every user permission to do it. Assignment requires the appropriate lead authority in LANCER and the same checks in the service extension. Self-assignment does not turn an assignment-only service into a submission service.

## 13.3 Workspace Connections and Project Bindings

The Workspace Admin connects and manages services for the organization. A freelancer manages connections in their own personal workspace. The Project Lead binds an available service to their project and its relevant external resources. Workspace administration alone does not confer Project Lead authority.

Workspace connections, personal account links, and work associations serve different purposes. A workspace connection establishes the service available to that workspace. A personal account link identifies a person using it. A work association identifies the external resource performing a particular Task or Entry. None replaces the others.

Employees use their organization's connections. A hired freelancer uses the client workspace's connection for client work while retaining separate personal connections for independent consulting. One LANCER account may participate in several authorized contexts without merging their resources or access rights.

## 13.4 Verified Personal Account Links

A person signs into LANCER and uses the external service's standard sign-in and authorization process to prove ownership of their external account. LANCER links the verified service account identifier to that person's existing LANCER account. Email matching is not used to establish the link.

The same external identity within a workspace connection cannot belong to two LANCER accounts. An unknown, ambiguous, or unlinked identity must not be attributed to the Project Lead or another fallback person. A signed service event proves where an event came from; it does not, by itself, establish the work author's identity or authority.

Every protected action checks current workspace and project participation. A saved link is not a permanent grant of access. Removing an account link or revoking a connection prevents further use through it while preserving existing work history. Leaving one client does not change a freelancer's personal workspace or access to another client.

## 13.5 Creating Tasks from External Context

The main benefit of external assignment is that the source app supplies useful context. A selected email conversation, service record, document, or similar resource may help define the task's title, instructions, working resources, and permitted custom properties. LANCER applies its ordinary assignment and validation rules before registering the task.

Only permitted custom properties may be supplied. External values cannot alter protected management fields or silently introduce new project fields. Resources must be suitable for the intended task audience and follow Chapter 9. A private source link does not make its contents available to an assignee who cannot access it.

The originating app receives confirmation of creation. That app does not gain continuing access to the task merely because it created it. In particular, the creator cannot use it to retrieve, change, or supervise the task unless they are also the assigned worker. The creator retains their ordinary management and review capabilities inside LANCER.

## 13.6 Creation Source and Execution Path

**Accepted product decision PD-13-01:** the source used to create a task is separate from the tool used to perform and supervise it. Recording an external creation source must not automatically establish an execution association.

If the assignee works through LANCER, they submit in LANCER and the responsible reviewer reviews there under Chapter 8. If the assignee works through a connected external work tool, they associate the task with their external work. That tool's confirmed successful supervision is sufficient for automatic LANCER approval and completion.

For example, a lead creates a task from an email conversation. The assignee may submit the result in LANCER for review, or perform the task in a connected development tool that supervises the work. Completion from that development tool updates LANCER. The email app does not become the task's supervisor.

## 13.7 Work Ownership and Association

Only the currently assigned worker may associate external work with a Task. Only the author may associate external work with an independent Entry. Being the reviewer, responsible lead, or Workspace Admin is not sufficient. A lead who self-assigns qualifies as the worker, subject to the service's category.

A person must successfully claim an eligible task before associating external work with it. Claiming follows the ordinary all-or-nothing assignment rules. Reassignment ends the former worker's execution authority; an earlier association must not complete a new assignment without the new worker establishing the association.

The LANCER-owned service extension supplies the work association and independent Entry registration steps. Native service events report activity and supervised outcomes for that associated work. They do not create unowned Entries or treat a task number found in external text as permission to update that task.

## 13.8 Context, Resources, and Progress

External context is limited to the person's authorized project and team information, their own work, and tasks they are eligible to claim. A reviewer cannot use an external work view to obtain another person's task simply because they review it. Team documents remain restricted to the person's permitted teams.

Progress updates from external service events are recorded as service progress properties, separately from the project's management properties. Progress does not itself mean approval. External references must identify both the relevant service container and the work resource, so similar identifiers in different projects cannot update the wrong work. One external work resource can identify only one LANCER work item within the same connection and external container.

## 13.9 Completion, History, and Repeated Events

Confirmed successful external supervision automatically approves the associated work. Task completion also completes its canonical Entry and assignment and applies the ordinary dependency and approved-resource rules. The record identifies the external completion source; it must not falsely state that a human reviewer performed the approval. The accepted submission time is recorded on both the Task and its canonical Entry. Outbound work updates require a current worker association, personal account link, and project service binding.

A repeated creation request or completion event must not create duplicate work or repeat a completed transition. An event still being processed must not be reported as successfully handled merely because another copy arrived. If duplicate protection or acknowledgement is unavailable, the sender receives a retryable failure. Connection or scope mismatches fail without changing unrelated work.

There are no "LANCER wins" or "external service wins" conflict settings, and no optional second LANCER review for externally supervised completion. Management and execution responsibilities determine which updates are valid.

## 13.10 MCP Tools

MCP tools give LANCER agents access to resources and actions in external systems that matter to their work. They remain tools and follow the ordinary permission, parameter-assent, and responsible-lead approval rules in Chapters 11 and 12. They do not require an additional integration governance layer.

Permission to call an external tool is not unrestricted permission over the service's resources. A successful tool response is not proof of successful work supervision and must not, by itself, approve a LANCER item.

## 13.11 Designing LANCER-Owned Service Extensions

**Accepted product decision PD-13-02:** service extensions provide a small connection between the external app and LANCER's existing work operations. They must not become a second management or review system.

**Accepted product decision PD-13-03:** completion guidance from an integration is advisory only. A service extension may use conversation context or other available signals to suggest that work is ready or warn that it may be unfinished. It must never block, delay, require another person's approval, silently change the selected deliverables, or complete work on the strength of that inference. The worker may proceed despite a warning. This does not bypass ordinary identity, ownership, scope, file-validation, or duplicate-protection checks; those protect valid recording and do not judge whether the work is good enough or finished.

- Establish the person's identity through standard authorization and use the selected workspace and project context. Never accept an arbitrary user identifier or email as authority.
- Offer only actions permitted by the service category and the person's actual LANCER responsibility. Enforce these rules again when LANCER receives the action.
- Use source context to prepare task details and relevant resources. Make the proposed assignment understandable before the person creates it, and return a clear creation confirmation.
- Use the existing task creation, claim, Entry, resource, and completion operations. Keep provider-specific event interpretation within the service adapter rather than duplicating LANCER work rules.
- Keep creation source separate from execution association. Do not expose creator-only supervision controls in the external app. Offer association only for work the person directly owns.
- Verify incoming service events, preserve stable event identifiers, and report failures clearly. Do not guess authorship, project context, or completion when required information is absent.
- Send work updates only through the authorized execution association. Protect credentials and keep private or unrelated project information out of service context.

---

# 14 Analytics, Time Progress, and Objective Health

## 14.1 Purpose and Reading Rules

This chapter defines the meaning, audience, calculation, and required inputs of LANCER analytics. It governs dashboards, project summaries and overviews, Analytics views, milestone and goal views, worker queues, and conversation summaries. Organization administrators see their organization portfolio; Project Leads see their managed projects; Team Leads see their led teams; workers see their own work and the project aggregates they are permitted to view. Employees and freelancers use the same formulas within their authorized context. A Project Lead directly leading a team also uses that team's lead view.

A work objective is a Project, Milestone, or Goal. Its time bar and its health state answer different questions. A time bar shows how much of the allocated time has been used. Health combines direct task completion, elapsed time, and the health of child objectives. Neither a full time bar nor completion of every currently defined Task automatically completes the objective.

Precomputed values are calculated by the backend and displayed by the frontend. Counts, percentages, averages, historical charts, and objective health belong here. Edge-computed values are live calculations in the browser using backend-supplied timestamps and lifecycle facts. A backend health or overdue count is accurate at its stated calculation time; it is refreshed with the data, while live clocks continue advancing locally.

## 14.2 Counting Work and Reporting Periods

Count each Task once. Its canonical submission Entry is not another work item. Independent Entries are counted separately where a work or review total includes them. Current task distributions use the six task states: `to-do`, `in-progress`, `blocked`, `submitted`, `completed`, and `returned`. Archived work is excluded from current workload and task-completion denominators. Completed historical work requires preserved completion evidence; missing dates must not be invented.

`Task completion percentage = completed Tasks ÷ total applicable Tasks × 100`. This is a work-completion value, never the time-bar value. Milestone task completion includes its direct Tasks and its child goals' Tasks once each. Goal task completion includes only its direct Tasks. Project task completion includes applicable project Tasks across teams and objectives. A combined Task-and-independent-Entry completion value, where provided, must be labelled **all-work completion** and must not substitute for task completion.

Counts describe either the current state or events in a named reporting period. Delivery volume, punctuality, and turnaround use Tasks completed within the selected period. Human review turnaround uses review decisions within that period; first-pass quality uses first human decisions within that period. Periods include their start and exclude their end. The default period is 30 days; all-time has no lower date boundary. The analytics request selects it with `all_time=true`; existing `period_days` requests remain valid. Weekly activity uses seven dated UTC calendar buckets ending today, with today limited to the calculation time.

Current work belongs to its current assignee. Completed work belongs to the assignment that completed it, not every former assignee. Add counts before calculating an aggregate percentage; do not average team percentages without weighting their underlying populations. Calculate from the full authorized population, not a paginated or filtered browser list. Round only the final display value. Counts may be zero. An average or rate without qualifying evidence is `null` and must display as unavailable, not as measured zero. Valid zero-hour observations remain valid.

## 14.3 Time Bars for Projects, Milestones, and Goals

**Accepted product decision PD-14-01:** every Project, Milestone, and Goal progress bar represents elapsed allocated time and is edge computed. The backend supplies the schedule and completion facts; the browser calculates the live percentage. Work completion influences health, not the time bar.

`Time used percentage = max(0, ending time − start time) ÷ (deadline − start time) × 100`. Ending time is the current time while the objective is open, or its recorded completion time once explicitly completed. The deadline must be later than the start. Missing or invalid schedule inputs, including an unknown completion timestamp on completed historical work, produce an unavailable value.

The number is not capped at 100%. A finish after 120 days against a 100-day allocation remains 120%. The visual track may fill to its boundary at 100%, but its label must show the actual percentage or overrun. Completing all current Tasks at the first quarter leaves an open objective's time bar at 25%; additional work may still be added. Reopening an objective resumes its clock and a subsequent completion records the new finish time.

Project and team durations expressed in calendar months are resolved by the backend into actual end timestamps. Clients must not substitute 30 days for a month. Milestone and goal durations use their recorded day allocations. A Task's planned finish must fit within the applicable Goal, Milestone, and Project deadlines; comparing duration lengths alone is insufficient when the Task starts late in its parent schedule.

## 14.4 Objective Health and Hierarchy

**Accepted product decision PD-14-02:** objective health follows the ordered rules below. The proportional thresholds are product policy, not predictions of effort or success. They allow some uneven delivery without requiring an additional planning system.

| Priority | Condition | Calculated health |
| :---- | :---- | :---- |
| 1 | The objective has explicitly been completed. | Completed; retain an existing equivalent lifecycle label such as Achieved. |
| 2 | It is open and its own deadline is strictly earlier than the calculation time. | Overdue. |
| 3 | Any unfinished child objective is at risk or overdue. | At risk. A child's overdue state does not make the parent overdue before its own deadline. |
| 4 | For direct Tasks, elapsed percentage exceeds completion percentage by more than 20 percentage points; OR at least 90% of allocated time is used and direct-task completion remains below 100%. | At risk. |
| 5 | The schedule and available work are assessable and none of the preceding conditions applies. | On track. |
| 6 | Required schedule or work evidence is unavailable, including an unassessable child without other known risk. | Unavailable (`null`), with a reason. A known overdue deadline or troubled child still establishes the applicable state. |

| Objective | Direct work used for its own completion test | Child states used |
| :---- | :---- | :---- |
| Goal | Tasks attached to that goal. | None. |
| Milestone | Tasks attached directly to the milestone; exclude goal Tasks from this direct-work test. | Its child goals. |
| Project | Project/team Tasks not attached to any milestone or goal. | Its milestones. |

Calculate goals first, then milestones, then the project. An objective with no direct Tasks can be assessed from its children and its own schedule. An objective with neither Tasks nor children has no work evidence; its own missed deadline can still make it overdue. A stored lifecycle status remains separate from calculated health. The backend supplies the health reason and calculation timestamp, without changing lifecycle status as a side effect of reading analytics.

Examples: 70% of time used and 40% of direct Tasks completed is at risk. Exactly a 20-point gap before the final 10% is not sufficient by itself. At 90% elapsed with unfinished direct work, the objective is at risk. An overdue goal makes its milestone and project at risk unless their own deadlines have also passed. These proportional rules replace the seven-day/80%-completion policy.

## 14.5 Organization Administrator Dashboard and Portfolio

| Value / location | Calculation | Calculation location |
| :---- | :---- | :---- |
| Total, active, and completed projects / workspace dashboard | Count distinct portfolio Projects. Active includes on-track, at-risk, delayed, or overdue lifecycle states; completed counts explicit completion. | Backend |
| Teams and workforce / portfolio | Count distinct Teams or people in the stated population. Employees, Project Leads and Team Leads are not necessarily disjoint groups. Do not add overlapping role counts as total headcount. | Backend |
| Allocated budget / portfolio | Sum recorded project budgets within a common currency. Allocation is not expenditure, budget burn, or financial return. | Backend |
| Task distribution / dashboard | Count each current task state; segment percentage = state count ÷ total applicable Tasks × 100. | Backend |
| Portfolio task completion | Total completed Tasks ÷ total applicable Tasks across the portfolio × 100. | Backend |
| Project health distribution | Count each project's calculated health, using Section 14.4. Completed Projects are separate; unavailable assessments must not be counted as on track. | Backend |
| Review turnaround and first-pass quality / portfolio | Apply Section 14.8 to the organization's authorized work population and selected period. | Backend |
| Project cards and executive summaries | Use the same project task counts, schedule inputs, and calculated health as the project view. | Backend values; edge-computed objective time bar. |

## 14.6 Project Lead Dashboard and Project Views

| Value / location | Definition and formula |
| :---- | :---- |
| Managed projects / dashboard | Count active Projects for which the viewer is the responsible Project Lead. |
| Active team streams / dashboard | Count active teams in those managed Projects. |
| Pending reviews / personal lead dashboard | Count submitted work assigned to that person for review, without counting a Task and its canonical Entry twice. |
| Bottleneck Tasks / dashboard | Count distinct Tasks currently blocked or returned. |
| Project task completion and task-state distribution / overview and Analytics | Use Section 14.2. "In progress" counts only that state. "Active Tasks" includes unfinished states and must not display completed-task counts. |
| Completed milestone ratio / summary | Count explicitly achieved/completed milestones ÷ total milestones. On track is not completed. |
| Team member count / project summaries | Count distinct people in the stated membership population. A person in two teams is not two project members. |
| Team and worker comparisons / Analytics | Show each team's or worker's own counts and period performance. Never repeat team totals as every worker's personal result. |
| Review breakdown / project Analytics | Count currently submitted, approved/completed, and returned work; count independent Entries separately and exclude canonical-entry duplicates. |
| Dependency blockers / project Analytics | Count unfinished Tasks whose required predecessor remains incomplete. This is distinct from every Task marked blocked. |
| Milestone and project time bars / all project surfaces | Use Section 14.3. Labels must describe time used, not work completed. |
| Project and milestone health / all project surfaces | Use Section 14.4. Do not use elapsed time as task completion or a lifecycle label as a substitute for calculated health. |

All counts, fractions, percentages and performance comparisons in this section are backend-precomputed. Only the time bars and relative-time labels are edge computed.

## 14.7 Team Lead, Worker, and Conversation Analytics

| Audience / value | Definition and formula |
| :---- | :---- |
| Team Lead: members and online members | Members = distinct current team members. Online members = those currently reported online; presence is not membership or productivity. |
| Team Lead: task pipeline and worker roster | Count the six current task states. Worker rows use that worker's assignment attribution, not every historical assignment. Assigned counts and period completed counts must be labelled with their different populations. |
| Team Lead: velocity | Count Tasks completed during the selected period. A current status distribution is not velocity: it cannot establish when the completed work occurred. |
| Team Lead: Tasks Late | Count Tasks with a valid deadline earlier than the calculation time and status `to-do`, `in-progress`, `blocked`, or `returned`. Exclude `submitted` and `completed` Tasks. Unstarted Tasks without a calculable deadline are not assumed overdue. |
| Team Lead: pending reviews, blockers, returns | Count submitted work, blocked Tasks, and returned work respectively. A returned Task past its applicable deadline is again overdue and unsubmitted. |
| Worker: own completion and task states | Completed own Tasks ÷ applicable own Tasks × 100, plus state counts. Keep personal completion separate from project task completion. |
| Worker: open queue | Count own Tasks in `to-do`, `in-progress`, `blocked`, or `returned` states. Submitted work is shown separately as awaiting review. |
| Worker: completion during period and weekly activity | Count dated completion events within the stated period or each dated daily bucket. Do not reconstruct history from current status counts alone. |
| Worker: next deadline | Select the earliest valid deadline among applicable unfinished work. Do not silently discard overdue work. The absolute date comes from the backend; its relative label is edge computed. |
| Worker: project card and objective time bar | Show the authorized project aggregate and use Section 14.3 for the objective bar, not personal task completion. |
| Conversation: active work | Count own Tasks in `to-do`, `in-progress`, `submitted`, `blocked`, or `returned` states, plus independent Entries in `created`, `submitted`, or `returned` states. |
| Conversation: awaiting review and blocked/returned work | Awaiting review counts submitted Tasks and independent Entries. Blocked/returned counts blocked or returned Tasks plus returned independent Entries. |
| Conversation: on-time and first-pass approval | Apply the corresponding delivery and first-decision definitions to the conversation's authorized work population. Conversation summaries are all-time unless a period is explicitly supplied. |

## 14.8 Delivery, Turnaround, and Human Review Formulas

| Metric | Formula and evidence |
| :---- | :---- |
| Task deadline | Task start timestamp + allowed completion duration in days. Missing or invalid inputs mean no calculable deadline. |
| On-time delivery rate | Completed Tasks whose accepted submission is at or before the deadline ÷ completed Tasks with valid deadline and submission evidence × 100. Use the selected completion period. |
| Task turnaround hours | (Submission eventually accepted as completing the Task − Task start) in seconds ÷ 3,600. Includes nights, interruptions and revision time before that accepted submission. Excludes the final review wait. This is elapsed turnaround, not measured active labor. |
| Average task turnaround hours | Sum valid nonnegative turnaround hours ÷ qualifying Tasks completed in the selected period. Missing evidence gives `null`; zero is valid. |
| Average human review turnaround | Sum (human decision time − that cycle's submission time), in hours, ÷ qualifying human review cycles decided during the period. Pair each submission with its own decision; do not pair an old decision with a later resubmission. |
| First-pass approval rate | Items approved at their first human review ÷ items whose first human review occurred in the period × 100. A first return remains a first-pass failure even after later approval. Resubmission does not create another denominator item. |
| Review target comparison | Compare average human review hours with the configured review target. If a gauge is shown: average hours ÷ target hours × 100. Do not hardcode the illustrative 24-hour target from a design example. |
| Unavailable evidence | No qualifying observations means `null`. Preserve the observation count where supplied. Missing historical submission/decision pairs must not be invented. |

External supervision contributes to work completion and delivery counts, but automatic external approval must not be attributed to a human reviewer or counted in human review speed and first-pass quality. Agent decisions are also separate from human review performance. Actual hours actively worked cannot be derived from task start/submission timestamps. The reader-facing term is **task turnaround hours**.

## 14.9 Goal Analytics in the Team Lead View

Each team goal supplies its identity, parent milestone, lifecycle status, task counts, backend-calculated health and reason, and schedule inputs. Goal analytics belongs to the team that owns the goal; project-level views may roll up authorized goal information without changing goal ownership.

| Goal value | Formula / source |
| :---- | :---- |
| Total, completed and remaining Tasks | Count applicable direct goal Tasks; remaining = total − completed. |
| Task completion percentage | Completed direct goal Tasks ÷ total direct goal Tasks × 100. No Tasks gives `null`, not fabricated 0% work completion. |
| Task distribution, pending review, blocked and returned | Use the corresponding direct-task state counts and percentages. |
| Completed during period, on-time rate and turnaround | Apply Section 14.8 to the goal's direct Tasks and selected completion period. |
| Goal health | Use the goal's direct task completion and own elapsed time under Section 14.4. |
| Goal time bar | Edge compute from the goal's start, deadline, lifecycle and recorded finish time under Section 14.3. |
| Team goal summary | Total goals; explicitly achieved/completed goals; achievement rate = achieved ÷ total × 100; task completion across goals = completed distinct goal Tasks ÷ total distinct goal Tasks × 100. |
| Tasks outside goals | Count applicable team Tasks whose milestone reference is not one of that team's goals. These Tasks must not disappear when assessing all team work. |

## 14.10 Live Calculations and Required Inputs

| Live display | Edge formula | Required backend facts |
| :---- | :---- | :---- |
| Objective time used | Section 14.3; retain percentages above 100%. | Start, resolved deadline, explicit completion flag and completion time, server time reference. |
| Time until deadline | Deadline − current time. A negative value means overdue. | Deadline and lifecycle state. |
| Overdue duration | `max(0, current time − deadline)`, while unfinished and in the relevant state. | Deadline and lifecycle state. |
| Task elapsed time | Current time − start while working; recorded accepted submission − start for accepted work. | Start, task state and applicable submission timestamp. |
| Pending review age | Current time − current submission timestamp while awaiting review. | Current submission timestamp and review state. |
| Relative last activity | Current time − last recorded qualifying activity timestamp. | Defined activity timestamp; do not substitute unrelated record updates. |

Live values must refresh as time passes, not only when an unrelated component renders. Use the backend time reference to avoid silently relying on an inaccurate device clock. Invalid or missing inputs display unavailable. Health remains the backend assessment at `computed_at`; the browser must not invent a different health policy.

## 14.11 Analytics Field Guide and Compatibility

Existing response envelopes, field names and nesting remain stable. Objective lifecycle status remains `status`; calculated health is supplied separately. Existing `completion_percent`, `task_completion_percent` and `progress_percent` values remain task-completion values for compatibility and are not the inputs for objective time bars. Unavailable averages and rates may be `null`. Frontend consumers must handle `null` explicitly rather than convert it to zero.

| Field / location | Meaning and use |
| :---- | :---- |
| `schedule` on objective analytics | `start_at`, `due_at`, `completed_at`, `is_completed` and `server_now` supply the edge-computed objective bar. A completed objective with unknown `completed_at` must not continue counting to the present. |
| `health_state`, `health_reason`, `computed_at` | Backend assessment, explanation and timestamp. Health values are `on-track`, `at-risk`, `overdue`, `completed`, or `null`. Existing lifecycle labels are retained independently. |
| `direct_task_completion_percent` | Completion of only the direct Tasks used in the objective's own health test. Different from the milestone's inclusive task rollup. |
| `task_status_counts` and `task_status_percentages` | Backend counts and ratios of the six applicable task states. |
| `tasks_completed` versus `completed_tasks` | In delivery metrics, `tasks_completed` counts completions in the selected period. In task-count summaries, `completed_tasks` counts currently completed Tasks. Do not interchange these populations. |
| `tasks_late` | Backend snapshot count of overdue, unsubmitted, unfinished Tasks; Section 14.7 is authoritative. |
| `average_cycle_time_hours` / `personal_avg_cycle_time_hours` / `avg_cycle_time_hours` | Compatibility field names for average task turnaround hours in their respective audience payloads. |
| `deliverable_review_sla_hours` / `submission_quality_rate` | Compatibility names for average human review turnaround and first-pass human approval percentage. |
| `period_start`, `period_end`, `reporting_timezone`, `weekly_activity` | Reporting boundaries and dated UTC completion buckets. A `null` `period_start` denotes all-time. |
| `on_time_sample_size`, `turnaround_sample_size`, `review_cycle_sample_size` | Counts of qualifying evidence where supplied; do not interpret an unavailable average as a zero observation. |
| `analytics.goal_summary` in team analytics | `total_goals`, `achieved_goals`, `achievement_rate`, `task_completion_percent` and `tasks_outside_goals`. |
| `analytics.goal_analytics` in team analytics | One row per goal: `goal_id`, `parent_milestone_id`, `title`, `status`, counts, period delivery values, `task_completion_percent`, health, calculation time and schedule inputs. |
| `project_risk_matrix.delayed` | Existing compatibility key for the count of overdue projects. `unavailable` counts unassessable projects. The other existing keys `on_track` and `at_risk` retain their names. |

## 14.12 Consistent Interpretation Across Screens

All surfaces use these definitions. An on-track milestone is not a completed milestone. A completed-task count is not a percentage. Team totals are not individual totals. Time used is not work completed. A status distribution shows where work stands now; velocity states how many Tasks completed within a named period. A rate and its numerator, denominator and period must describe the same population.

**Task turnaround hours** replaces hours-worked wording wherever start and submission timestamps are the available evidence. Allocated budget is not financial expenditure or return. No unsupported effort or financial values may be inferred from elapsed calendar time. This chapter's formulas and field definitions govern implementations even when an illustrative design uses different labels or sample figures.
