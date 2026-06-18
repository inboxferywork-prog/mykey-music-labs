# AI Context — Interactive Piano Learning Platform

> **Start here.** This is the entry point to all project documentation.
>
> | Document | What it covers |
> |---|---|
> | [PRODUCT_PHILOSOPHY.md](PRODUCT_PHILOSOPHY.md) | Priority order, anti-over-engineering rules |
> | [ARCHITECTURE.md](ARCHITECTURE.md) | RuntimeEngine authority, system map, data flow |
> | [PROJECT_STATUS.md](PROJECT_STATUS.md) | Completed, in progress, next up, frozen |
> | [CURRENT_SESSION.md](CURRENT_SESSION.md) | Last session state — update after each session |
> | [ROADMAP.md](ROADMAP.md) | Phase plan and sequencing rules |
> | [WEBSITE_INTEGRATION.md](WEBSITE_INTEGRATION.md) | Page hierarchy and parameter flow |
> | [PLANET_SYSTEM.md](PLANET_SYSTEM.md) | Planet learning journey design |
> | [FIREBASE_WORKFLOW.md](FIREBASE_WORKFLOW.md) | Deploy commands, cross-computer sync |
> | [COMPUTER_MIGRATION.md](COMPUTER_MIGRATION.md) | Resume on a new machine |
> | [KNOWN_ISSUES.md](KNOWN_ISSUES.md) | Frozen decisions, deferred features |

## Vision

Interactive Piano Learning Platform with four core pillars:

- **Note Reading** — Develop sheet music literacy
- **SightPlay** — Real-time play-along with guided feedback
- **Built-in Gamification** — Planet-based learning journey
- **Teacher Progress Tracking** — Monitor student advancement

---

## Core Principles

- **Proven > Perfect** — Use what works, not what's theoretically ideal
- **Product Shape > Pixel Perfection** — Structure and flow before visual polish
- **Avoid Overengineering** — Solve the actual problem, not the hypothetical one
- **RuntimeEngine is Authoritative** — Single source of truth for playback state
- **Renderer is Passive** — Renderer reacts to engine state; never drives it

---

## Current Phase

**Planet Games Implementation**

---

## Frozen Decisions

These are not up for reconsideration unless explicitly reopened by the user:

- No major renderer rewrite
- No timing engine redesign
- No fixed playhead migration

---

## Website Hierarchy

```
Website
  └── song-hub.html
        └── orbit.html
              └── planet.html
                    └── Games
```

---

## Planet Learning Flow

```
Song Explore
    ↓
Flash Notes
    ↓
Match Notes
    ↓
Build Melody
    ↓
Ear Challenge
    ↓
Together Play
    ↓
Rhythm Echo
    ↓
Planet Report
```

Each planet represents one stage of this journey. The planet is a learning journey, not a menu.
