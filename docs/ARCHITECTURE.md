# Architecture

## Core Principle

**RuntimeEngine is authoritative. Renderer is passive.**

The RuntimeEngine owns all playback state. The Renderer reads from engine state and draws accordingly. Nothing in the renderer should set or override engine state.

---

## Current Systems

| System | Role |
|---|---|
| **RuntimeEngine** | Master clock, playback position, state machine |
| **GuidedLearning** | Guides the user through segments with feedback |
| **PracticeLoop** | Repeats a segment for focused practice |
| **SegmentPlayer** | Plays a specific segment of a song |
| **KeyboardSync** | Syncs on-screen keyboard highlights to playback position |
| **Overlay Guidance** | Displays fingering, note labels, and visual cues over the score |

---

## Data Flow

```
RuntimeEngine (authoritative)
    │
    ├── GuidedLearning (reads state, sends events)
    ├── PracticeLoop (reads state, controls segment boundaries)
    ├── SegmentPlayer (reads state, defines playback range)
    │
    ▼
Renderer (passive — reads engine state, never sets it)
    │
    ├── KeyboardSync (visual only)
    └── Overlay Guidance (visual only)
```

---

## Single Source of Truth

Avoid multiple systems tracking the same state (e.g., playback position, current note, current segment). Only RuntimeEngine tracks live playback state. All other systems subscribe to it.

---

## What Is Frozen

- No major renderer rewrite
- No timing engine redesign
- No fixed playhead migration

These are stable enough. Reopening them would cost more than the benefit they provide.
