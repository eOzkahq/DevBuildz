# IBYNO

## Music Discovery & Listening Application

> Discover, listen, and organize music through a simple, personal experience.

### 1. Overview

IBYNO is a music discovery and listening application designed to help users explore, enjoy, and organize music seamlessly.

The project focuses on creating an intuitive music experience centered on music discovery, audio playback, personal library management, and custom playlists.

Instead of overwhelming users with complex interfaces or fragmented features, IBYNO aims to provide a clean, focused environment where finding and enjoying music feels natural and effortless.

### 2. Core Direction

The primary focus of IBYNO is built on three core pillars:

- **Music Discovery:** Helping users find new artists, tracks, and genres suited to their tastes.
- **Music Listening & Playback:** Providing a reliable, responsive, and distraction-free audio playback experience.
- **Organization & Personalization:** Enabling users to curate personal music libraries, manage playlists, and keep track of their favorite listening history.

The platform emphasizes user delight and effortless listening over excessive social or commercial complexity.

### 3. Core Feature Areas

**3.1 Music Discovery**
- Genre and mood exploration.
- Curated and featured track recommendations.
- Search across tracks, artists, and albums.
- Seamless exploration of related artists and musical styles.

**3.2 Audio Playback & Player Controls**
- Standard playback controls (play, pause, skip, seek, shuffle, repeat).
- Queue management and upcoming track visibility.
- Background playback and lock-screen/system media controls.
- Volume, audio quality settings, and clean progress indicators.

**3.3 Personal Music Library**
- Saving favorite tracks, albums, and artists.
- Organization of saved music into custom collections.
- Recently played history and frequently listened items.
- Offline library caching where technically supported.

**3.4 Playlist Management**
- Creating, naming, and customizing personal playlists.
- Drag-and-drop or simple reordering of playlist tracks.
- Quick addition of discovered songs to existing playlists.
- Exporting and sharing playlist tracklists.

### 4. User Experience Direction

The design of IBYNO follows a listener-first philosophy:

- **Minimal Visual Clutter:** Prioritizing album artwork, typography, and playback controls over unnecessary UI elements.
- **Fluid Navigation:** Transitioning smoothly between discovery feeds, search, library views, and the active player.
- **Fast Interactions:** Enabling one-tap playback, instant queue adjustments, and rapid playlist curation.
- **Persistent Player Bar:** Keeping currently playing music accessible across all screens without interrupting navigation.

### 5. Future Research & Exploration

These represent speculative research avenues for future exploration, not confirmed development commitments:

- **5.1 Personalized Recommendation Engine:** Investigating machine learning models and collaborative filtering based on listening habits, tempo preferences, and time of day.
- **5.2 Smart & Dynamic Playlists:** Researching auto-updating playlists based on listening frequency, mood tags, or decade/bpm parameters.
- **5.3 AI-Powered Music Discovery:** Exploring conversational or prompt-based discovery (e.g., "music for late-night focus with acoustic guitars").
- **5.4 Listening Analytics & Insights:** Evaluating user listening statistics, top artist recaps, and auditory preference profiles.
- **5.5 Local File Indexing:** Exploring support for playing locally stored audio files alongside online discovery.

### 6. Music Content & Licensing Considerations

Delivering music involves complex legal, technical, and commercial requirements:

- **No Assumed Commercial Catalogue:** The project does not claim or assume access to a proprietary commercial streaming catalogue or unlicensed copyrighted music.
- **Open & Royalty-Free Sources:** Prototype development should explore open-access, Creative Commons, independent artist feeds, or royalty-free audio APIs (e.g., Jamendo, Free Music Archive) for proof-of-concept testing.
- **Third-Party Streaming APIs:** Integration with established streaming services (e.g., Spotify Web Playback SDK, Apple Music API) remains subject to third-party developer terms, API restrictions, and premium account prerequisites.
- **Local Audio Fallback:** Personal audio files provided by the user can serve as an independent, copyright-safe testing mechanism for playback and library management.

### 7. Technical Architecture

The architecture and technology stack remain open for evaluation:

- **Frontend / Client:** Evaluating modern cross-platform frameworks (Flutter, React Native) or web technologies (React / TypeScript) for responsive playback and smooth audio state handling.
- **Audio Engine:** Leveraging platform-native audio players or robust web audio APIs to ensure gapless playback, background audio lifecycle management, and buffering control.
- **Metadata & Catalog Service:** Structuring lightweight metadata storage (PostgreSQL / SQLite) for track details, artist profiles, and user playlists.
- **State & Queue Management:** Maintaining reliable local client-side state for active playback queues, shuffle sequences, and offline caching.

No single technology stack is finalized at this conceptual stage.

### 8. Development Approach

Development should proceed through a structured, staged approach:

1. Establish core UI layouts for the player, library, and discovery views.
2. Implement audio playback mechanics on a small set of open-license test tracks.
3. Build playlist and personal library storage using local persistence.
4. Integrate search and metadata browsing.
5. Refine playback reliability, audio focus, and background lifecycle handling.
6. Explore content providers or streaming API integrations within licensing rules.
7. Investigate advanced recommendation and discovery research separately.

### 9. Roadmap

**Phase 1 — Core Player & Library Prototype**
- Basic audio playback controls and queue management.
- Local playlist creation and favorites management using test audio.
- Responsive now-playing screen and persistent mini-player.

**Phase 2 — Catalog Browsing & Search**
- Metadata indexing for tracks, albums, and artists.
- Search functionality and category browsing.
- Polished user interface and audio playback performance tuning.

**Phase 3 — Content Integration & Streaming Evaluation**
- Integration with legal audio sources (Creative Commons APIs or third-party SDKs).
- Audio caching and offline playback support.

**Phase 4 — Advanced Discovery Research**
- Smart playlists, personalized recommendations, and listening habit analytics.

These phases describe an intended progression, not completed deliverables or committed release schedules.

### 10. Project Principles

- **Simplicity Over Clutter:** Focus on listening and discovering rather than visual excess.
- **Music-First Experience:** Prioritize audio quality, instant responsiveness, and seamless playback.
- **Listener Respect:** Transparent privacy, no intrusive analytics, and user control over library data.
- **Legal & Architectural Integrity:** Clear boundaries regarding music licensing without premature assumptions about third-party catalogue availability.
- **Modular Growth:** Build a solid audio player foundation before pursuing complex AI or recommendation layers.

---

## IBYNO in One Sentence

**IBYNO is a music application focused on discovering, listening to, and organizing music through a simple and personalized experience.**

## IBYNO in Three Words

**Discover. Listen. Curate.**

## Starting Point

Build the player first.

Ensure playback is rock-solid, responsive, and delightful with local or royalty-free audio.

Add playlists and library organization next.

Explore advanced streaming integrations and discovery intelligence only after the core listening experience is proven.

---

[← Back to the master project list](../README.md)
