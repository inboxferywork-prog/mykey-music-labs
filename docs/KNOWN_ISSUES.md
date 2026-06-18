# Known Issues and Postponed Ideas

This file tracks limitations, deferred features, and frozen decisions. Its purpose is to prevent unnecessary architectural churn — if something is here, it was a deliberate choice to defer it, not an oversight.

---

## Frozen Architecture Decisions

| Decision | Reason |
|---|---|
| Fixed playhead postponed | Current scrolling approach works; migration cost > benefit |
| Major renderer changes frozen | Renderer is stable; rewrite risk outweighs improvement |
| Timing engine redesign frozen | Engine is authoritative and functioning; redesign would destabilize everything |

---

## Postponed Features

| Feature | Status | Notes |
|---|---|---|
| Advanced notation overlays | Postponed | Deferred until core games are complete |
| Bar number system | Postponed | Not needed for current learning flow |
| Phrase labels | Postponed | Nice to have, not required |
| Teacher dashboard | Planned (Phase 4) | After planet games are complete |
| Firebase user progress persistence | Planned | Currently session-only |

---

## Current Limitations

- Planet game state is not persisted between sessions (local only)
- No user authentication system yet
- No teacher-facing tools yet

---

## How to Use This File

Before opening a discussion about any item on this list, check whether it was explicitly deferred here. If it was, there was a reason. Only reopen if there is a concrete new reason to change the decision.
