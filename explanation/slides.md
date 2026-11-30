---
theme: academic
title: "Debate 101: Foundational Elements"
coverAuthor: Qianhe Chen
coverDate: 2024.09.16
transition: slide-left
mdc: true
hideInToc: true
download: /Debate101.pdf
exportFilename: Debate101
export:
  format: pdf
  timeout: 100000
  dark: false
  withClicks: true
  withToc: true
---
# Debate 101: Foundational Elements
## Conch: Competitive Debate Analysis via Visualizing Clash Points and Hierarchical Strategies

---
layout: table-of-contents
---

---

# What is Debate?

Debate is a **formal discussion** on a **specific topic**, where **two** sides present opposing **arguments**.

Debates help participants develop critical thinking, public speaking, and persuasion skills while exploring complex issues from different perspectives.

The goal of a debate is **not** necessarily to change the opponent's mind, but to **present** the most compelling case for your position and convince the judge or audience.

```mermaid
graph LR
    A[Debate]
    B[Specific Topic]
    C[Side 1]
    D[Side 2]
    E[Arguments]
    F[Judge/Audience]

    A --> B
    A --> C
    A --> D
    C --> E
    D --> E
    E --> F
```

---

# Arguments and Argumentation in Debate

* Arguments: **Statements** or **assertions** that support a particular position or claim in the debate.
* Argumentation: The **process** of developing and presenting arguments in a structured and persuasive manner.

```mermaid
graph LR
    A[Debate] --> B[Arguments]
    A --> C[Argumentation]
    B --> D[What: Individual claims]
    C --> E[How: Process of presenting claims]
    B -.-> |Used in| C
```

---
layout: two-cols-header
---
# Arguments and Argumentation in Debate Analysis

::left::

Analyzing debates through Arguments and Argumentation provides a comprehensive view of the debate process.

This approach examines both the content (Arguments) and the presentation strategy (Argumentation) used by debaters.

It reveals not only the strength and relevance of the **points** made, but also the effectiveness of their delivery and overall **persuasive structure**.

::right::

```mermaid
graph TD
    A[Debate Analysis]
    A --> B[Arguments]
    A --> C[Argumentation]
    B --> D[What is said]
    C --> E[How it's said]
    D --> F[Claims]
    D --> G[Evidence]
    E --> H[Structure]
    E --> I[Delivery]
```

---
layout: two-cols-header
---

# What is Refutation?

::left::

Refutation is a **direct** response to an argument, **challenging** its claim or evidence.

While an argument presents a position, refutation aims to **weaken** or **disprove** that position, often by presenting counter-evidence or exposing logical flaws in the original argument.

The debate is **won** by the speakers who most effectively refute the opposition and most ably de-fend their own case.

::right::

```mermaid
flowchart LR
    A[Argument] --> B[Claim]
    A --> C[Evidence]
    D[Refutation] -.->|Challenges| B
    D -.->|Counters| C
    D --> E[Counter-Claim]
    D --> F[Counter-Evidence]

%%    classDef default fill:white,stroke:#333,stroke-width:2px;
```


---

# The Clash in Debate

Clash is the term given to **addressing** and **refuting** another debater’s argument.

**Without clash, there isn’t any debate.**

Debaters **MUST** clash directly and specifically to their opponents’ arguments.

Clash is a **central**, **deciding** factor of a debate.
If a partners fail to clash with major points, they should lose the debate.

---
hideInToc: true
---

# The Clash in Debate

```mermaid
flowchart LR
    A[Debate] --> B[Argument]
    B --> D{Clash}
    D --> |Response| C[Refutation]
    D --> |No Response| G[May Lose]
    C --> E[Success]
    C --> F[Failure]
    E & F --> A
    G --> A
```

---

# The Difference between Clash and Argument

While arguments form the content of a debate, clash represents the active engagement and refutation of opposing viewpoints.

**Arguments** can exist **independently**, but **clash** occurs when these arguments directly address and challenge **each other**.

```mermaid
graph LR
    A1[Argument 1]
    A2[Argument 2]
    C((Clash))

    A1 --> C
    A2 --> C

    style A1 fill:white,stroke:#333,stroke-width:2px
    style A2 fill:white,stroke:#333,stroke-width:2px
    style C fill:white,stroke:#333,stroke-width:2px,stroke-dasharray: 5 5
```

---

# Learning and Growth Through Debate: The Power of Refutation and Clash

People focus on Refutation and Clash in debates because these elements are crucial for learning and intellectual growth.

By engaging in and observing Refutation and Clash, individuals learn to articulate ideas more effectively, consider multiple viewpoints, and develop a more nuanced approach to complex issues.

This focus not only improves debate skills but also cultivates valuable life skills applicable in various professional and personal contexts.
