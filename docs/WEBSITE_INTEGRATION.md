# Website Integration

## Page Hierarchy

```
Website (main landing)
    └── song-hub.html
          └── orbit.html
                └── planet.html
                      └── Games (Flash Notes, Match Notes, etc.)
```

---

## song-hub.html

**Entry point for a specific song.**

Responsibilities:
- Receives `?src=` query parameter pointing to the song data
- Displays song title, metadata, preview
- Provides entry into orbit view for that song

---

## orbit.html

**The solar system view for a song.**

Responsibilities:
- Loads `learning_segments` for the song
- Displays planet ring for each segment
- Opens the correct planet when a segment is selected

---

## planet.html

**The interactive learning container for one segment.**

Purpose:
- Hosts all planet games for a given segment
- Acts as the learning journey shell

Status:
- Shell completed
- Games in development

---

## Parameter Flow

```
?src=<song_path>
    → song-hub.html loads song info
    → orbit.html loads segments from same src
    → planet.html receives segment index
    → games load segment data
```

---

## Design Rule

Each page has a single responsibility. Pages pass parameters forward. No page should reach backward into a parent page's state.
