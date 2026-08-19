# Frontend System Design

## Designing a Netflix-Style Streaming Application

> Interview-ready notes on discovery, carousels, previews, video delivery,
> caching, responsive images, and performance.

## How to Use This Guide

Practice each design decision as:

1. **Requirement**
2. **Choice**
3. **Trade-off**
4. **Failure behavior**
5. **Measurement**

> [!IMPORTANT]
> **High-frequency topics:** Image loading, horizontal carousel performance,
> video streaming, caching, responsive design, accessibility,
> experimentation, and the boundary between frontend and CDN/backend services.

---

## 1. Scope and Interview Approach

The frontend is a media-discovery and playback client. It must render a
personalized home page quickly, remain responsive while large images and video
are loading, support multiple devices, and recover gracefully from weak
networks.

Start by clarifying product scope before naming frameworks or protocols.

### Questions to clarify

- **User journeys:** Sign in, choose a profile, browse categories, preview a
  title, open details, search, start playback, resume, and manage My List.
- **Supported surfaces:** Responsive web on mobile and desktop, with keyboard,
  remote-like navigation, touch, and pointer input as applicable.
- **Performance targets:** Quick first meaningful content, stable layout,
  smooth carousel interaction, fast playback start, and low rebuffering.
- **Failure modes:** Unavailable recommendations, failed artwork, slow preview,
  offline state, expired playback authorization, and unsupported codecs.
- **Measurement:** Core Web Vitals for browsing plus video startup time,
  rebuffer rate, playback failures, and completion behavior.

### Discovery and playback boundaries

```mermaid
flowchart TD
    App[Streaming Application]

    App --> Discovery[Discovery Experience]
    App --> Playback[Playback Experience]

    Discovery --> Images[Images]
    Discovery --> Metadata[Metadata]
    Discovery --> Search[Search]
    Discovery --> Scrolling[Carousels and Scrolling]

    Playback --> Manifests[Manifests]
    Playback --> Segments[Media Segments]
    Playback --> DRM[DRM]
    Playback --> Captions[Captions]
    Playback --> Telemetry[Telemetry]
```

Browsing pages optimize images, metadata, and scrolling. The player optimizes
manifests, segments, DRM, captions, and telemetry.

---

## 2. Requirements

### 2.1 Functional Requirements

| Area | Capability | Frontend implications |
|---|---|---|
| Hero section | Featured title with artwork or muted background preview | Fast poster first, delayed preview, readable text overlay, reduced-motion fallback |
| Categories | Personalized rows such as Trending, Continue Watching, and genres | Independent loading states, stable row order, cursor pagination |
| Carousels | Horizontal browsing with arrows, touch, keyboard, and snapping | Windowing, focus management, scroll restoration, prefetch near viewport |
| Preview | Hover/focus/tap preview card | Intent delay, cancellation, single active preview, image fallback |
| Details page | Synopsis, cast, maturity rating, episodes, actions | Route-based loading, deep links, cached title metadata |
| Search | Debounced query, suggestions, filters, empty states | Abort stale requests, accessible results, incremental rendering |
| Playback | Start/resume, seek, quality adaptation, captions, audio tracks | Media Source/EME integration or player SDK, state machine, telemetry |
| Profiles/My List | Profile selection, preferences, saved titles, progress | Authenticated state, optimistic mutations, multi-device reconciliation |

### 2.2 Non-functional Requirements

- **Performance:** Responsive input and scrolling, bounded DOM and memory,
  stable layout, efficient asset delivery, and low playback startup delay.
- **Responsive devices:** Mobile, tablet, laptop, desktop, large displays,
  pointer, touch, keyboard, and reduced-motion environments.
- **Configurable UI:** Server-driven row composition, feature flags, regional
  availability, profile maturity rules, and controlled experiments.
- **Localization:** Translated metadata, locale-aware dates and ratings,
  subtitles/audio languages, RTL layouts, and variable text lengths.
- **Accessibility:** Semantic controls, visible focus, logical tab order,
  accessible carousel labels, captions, audio descriptions, and no hover-only
  actions.
- **Reliability:** Partial rendering when one row fails, retryable media errors,
  graceful codec/DRM fallback, and explicit offline/connection states.
- **Security and privacy:** Secure sessions, CSP/XSS controls, signed playback
  authorization, DRM where required, and privacy-aware analytics.
- **Experimentation:** Deterministic assignment, exposure logging, guardrail
  metrics, and a design that does not cause layout shifts between variants.

---

## 3. High-Level Frontend Architecture

```mermaid
flowchart TB
    Shell[App Shell and Router]
    Data[Discovery Data Client]
    UI[Rendering Layer]
    Image[Image Service Client]
    Preview[Preview Controller]
    Player[Playback Client]
    Storage[Persistence]
    SW[Service Worker]
    Metrics[Observability]

    Shell --> Data
    Shell --> UI
    Data --> UI
    UI --> Image
    UI --> Preview
    UI --> Player
    Data <--> Storage
    Shell <--> SW
    UI --> Metrics
    Preview --> Metrics
    Player --> Metrics
```

| Layer/module | Responsibility |
|---|---|
| App shell and router | Authentication, profile selection, navigation, route-level code splitting, error boundaries |
| Discovery data client | Home rows, title metadata, search, My List, progress; normalized caching and request deduplication |
| Rendering layer | Hero, row/carousel, card, preview overlay, details page, skeleton and error states |
| Image service client | Responsive image URL construction, DPR/width selection, placeholders, cache policy |
| Preview controller | Intent detection, delayed activation, cancellation, muted playback, concurrency limit |
| Playback client | Playback authorization, manifest loading, adaptive bitrate, DRM, tracks, player state and telemetry |
| Persistence | Small preferences in `localStorage`; structured metadata/progress/cache entries in IndexedDB when justified |
| Service worker | App-shell/static caching, navigation fallback, controlled updates; not a substitute for streaming CDN logic |
| Observability | Web vitals, carousel responsiveness, resource errors, startup time, rebuffers, device and network context |

> **State boundary:** Keep local interaction state close to components, URL
> state in the router, remote catalogue data in a server-state cache, and
> durable structured data in IndexedDB. Avoid placing every hover, scroll, and
> player event in one global store.

---

## 4. Discovery-Page Data Flow

```mermaid
sequenceDiagram
    participant User
    participant UI as App Shell
    participant API as Discovery API
    participant Cache as Client Cache

    User->>UI: Open home page
    UI->>API: Request initial page model
    API-->>UI: Row IDs, order, layout and first cards
    UI->>UI: Render hero, headings and stable placeholders
    UI->>Cache: Store title metadata by ID
    User->>UI: Scroll near another row
    UI->>API: Request row using its cursor
    API-->>UI: Next card batch and cursor
    UI->>Cache: Deduplicate titles by ID
    UI-->>User: Render additional cards
```

1. Return an initial page model containing row IDs, row titles, ordering, layout
   type, and the first small batch of cards for above-the-fold rows.
2. Render the shell, hero poster, row headings, and placeholders with stable
   dimensions before all artwork arrives.
3. Fetch below-the-fold rows as they approach the viewport using
   `IntersectionObserver` or route-aware prefetching.
4. Paginate each carousel independently with a cursor; do not download an
   entire catalogue for one page.
5. Deduplicate title metadata by ID so the same title appearing in multiple
   rows does not create many inconsistent copies.
6. Cancel requests for rows or previews that are no longer relevant, but keep
   reusable completed data in the cache.
7. Preserve row scroll offsets and the focused card when the user opens details
   and returns.

A server-driven page model makes row order and experiments configurable without
a client release. The client still owns safe rendering: it validates supported
widget types, supplies defaults, and ignores unknown fields rather than
executing arbitrary server-provided UI code.

---

## 5. Carousel and Card Rendering

### 5.1 Carousel Behavior

- Use native scrolling when practical and add CSS scroll snap for predictable
  card alignment.
- Expose the row as a named region and controls as real buttons.
- Keep keyboard focus visible and do not trap focus inside the carousel.
- Load more cards as the user approaches the end, while preventing duplicate
  requests.
- Preserve the focused card and horizontal offset across route changes.
- Bound the rendered card count for very large rows.
- Reserve card dimensions using `aspect-ratio` so delayed artwork does not
  shift the page.

### 5.2 Hover/Focus Preview

- Detect intent with a short delay, such as **300–500 ms**, instead of starting
  media on every pointer crossing.
- Prefetch lightweight preview metadata on likely intent.
- Allow only one active preview and cancel the previous request/player
  immediately.
- Position the expanded card in an overlay layer so it does not reflow the
  carousel.
- Use a poster and metadata fallback when autoplay is blocked, data saving is
  enabled, the connection is poor, or reduced motion is requested.
- Never make critical information or actions hover-only.

> [!TIP]
> The preview should optimize for user intent, not merely “hover.” Discuss
> delay, cancellation, concurrency, autoplay restrictions, reduced motion,
> touch behavior, and cleanup of media resources.

---

## Interview Summary

> “I will support personalized discovery, carousels, preview, details, search,
> playback, profiles, progress, responsive accessibility, and graceful
> weak-network behavior. The client has a routed shell, server-state cache,
> configurable page model, carousel/card renderer, image service, preview
> controller, playback client, persistence layer, service worker, and
> telemetry.”

