# Planet System

## Concept

A planet is not a menu. It is a **learning journey** for one song segment. The user moves through stages in sequence, each building on the last.

---

## Learning Journey

```
Song Explore      — Listen and understand the segment
    ↓
Flash Notes       — Quick note recognition drills
    ↓
Match Notes       — Match notes to positions on staff
    ↓
Build Melody      — Reconstruct the melody piece by piece
    ↓
Ear Challenge     — Identify notes by ear
    ↓
Together Play     — Play along with the backing track
    ↓
Rhythm Echo       — Echo rhythmic patterns
    ↓
Planet Report     — Summary and score for this segment
```

---

## Design Rules

- Stages unlock in order — no skipping ahead
- Each stage has a clear pass condition before the next unlocks
- Planet Report shows aggregate performance across all stages
- The journey should feel like progression, not grinding

---

## Technical Notes

- planet.html is the shell that hosts all stages
- Each stage is a self-contained module loaded inside planet.html
- Stage state (pass/fail, score) is tracked locally per session
- Future: stage state persisted to Firebase per user

---

## Tone

Encouraging, not punishing. The user should want to replay stages, not feel forced to.
