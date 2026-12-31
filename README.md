# GitHub Explorer — React Native (Bare CLI)

A cross-platform mobile application built with **Bare React Native** and **TypeScript (strict mode)** for searching and exploring GitHub repositories. Engineered with a strong focus on 60 FPS list rendering, clean modular architecture, runtime data validation, and offline-first caching.

<img width="448" height="997" alt="android" src="https://github.com/user-attachments/assets/5ea02bfb-bb69-4528-a9c0-ba01c91d5b4e" />


https://github.com/user-attachments/assets/3e48da33-96a9-4069-9195-6debfc8d4fa0


---

## 📦 Demo

* **Android Release APK:** [Download app-release.apk](https://github.com/nord2ost/repo-watch/releases/tag/1.0)

---

## 🚀 Setup & Running Instructions

### Prerequisites
* **Node.js:** >= 20.x
* **Ruby & CocoaPods:** (for iOS dependencies)
* **Xcode:** >= 16.x (iOS Simulator / Device)
* **JDK 17 & Android Studio / SDK** (Android Emulator / Device)

> **Note on iOS Setup:** The project uses classic **CocoaPods** (SPM deinitialized) to ensure 100% deterministic native linking for JSI/C++ modules (`react-native-mmkv`, `react-native-fast-image`).

### Installation

```bash
# 1. Install JavaScript dependencies
yarn install

# 2. Install iOS native pods
cd ios && pod install && cd ..
```

### Running the App

```bash
# Start Metro Bundler
yarn start

# Run on iOS
yarn ios

# Run on Android
yarn android
```

### Quality Checks & Testing

```bash
# Run TypeScript strict type-checking
npx tsc --noEmit

# Run Unit Tests (Jest)
yarn test

# Build standalone Android Release APK
cd android && ./gradlew assembleRelease && cd ..
# Output: android/app/build/outputs/apk/release/app-release.apk
```

---

## 🏗 Architecture & Code Structure

The project follows a **Feature-Sliced / Modular** structure to ensure strict separation of concerns and scalability:

```text
src/
├── features/
│   └── repoSearch/
│       ├── api/          # TanStack Query infinite hook, Zod schemas, endpoint builders
│       ├── components/   # Memoized feature UI (RepoCard, SearchHeader, RepoSkeleton)
│       ├── screens/      # SearchScreen, RepoDetailsScreen
│       └── store/        # Feature-specific Zustand store (recent search history)
├── navigation/           # Strongly-typed Native Stack Navigator
└── shared/
    ├── components/       # Reusable dumb UI (ErrorState, EmptyState, FeatureFlagsModal)
    ├── constants/        # Centralized localization-ready strings dictionary
    ├── storage/          # MMKV v3 (Nitro Modules) instance & TanStack Query persister
    ├── store/            # Global app state (theme mode, local feature flags)
    ├── theme/            # Light/Dark color palettes, spacing/radii tokens, useAppTheme
    └── utils/            # Pure formatting helpers & unit tests
```

---


## 🧠 Key Technical Decisions & Performance Optimizations

* **Server vs. Client State Separation:**  
  * **TanStack Query (`useInfiniteQuery`)** handles API fetching (`per_page=100`), request cancellation (`AbortSignal`), pagination, and rate-limit error recovery (`403/429`).
  * **Zustand** manages lightweight synchronous UI state (`themeMode`, `recentSearches`, `featureFlags`) with selector-based subscriptions to prevent unnecessary re-renders.
* **Offline-First Persistence (`MMKV`):**  
  * Replaced async `AsyncStorage` with synchronous JSI-based **`react-native-mmkv`** connected to `PersistQueryClientProvider`. Previously fetched queries and search history load instantaneously in Airplane Mode.
* **60 FPS List & Main-Thread Optimization:**  
  * **`@shopify/flash-list` (v2):** Leverages New Architecture synchronous view recycling with `getItemType` bucketing (`compact`, `with-description`, `no-description`) for optimal cell reuse.
  * **Zero-Computation Render Path:** All data formatting (star/fork compact numbers, UTC-safe relative dates, and avatar URL resizing) runs **once** during Zod DTO mapping rather than inside list item renders.
  * **Theme-Cached Styles & Memoization:** Cards (`RepoCard`) and headers (`SearchHeader`) are wrapped in `React.memo`. Item stylesheets are cached per theme instance via `WeakMap` to avoid repeated `StyleSheet.create` calls.
  * **`react-native-fast-image`:** Native disk/memory image caching combined with dynamic GitHub avatar resizing (`&s=96` / `&s=160`) and graceful initial-letter fallbacks.
* **Network & Edge-Case Resilience:**  
  * **500ms Input Debounce & Operator Preservation:** Protects against GitHub's unauthenticated search rate limit (10 req/min) while preserving uppercase boolean operators (`AND`, `OR`, `NOT`).
  * **Pagination Deduplication & Graceful Degradation:** Deduplicates repository IDs across pages via `Map` (handling live search index shifts) and preserves loaded items with an inline footer retry if subsequent pages fail.
  * **Resilient Schema Parsing (Zod):** Item-level `safeParse` drops individual malformed entries without failing the entire page, while surfacing a clear error if the payload schema breaks completely.
  * **8s Request Timeout (`AbortController`):** Gracefully handles packet loss and cancels stale in-flight requests on rapid input changes.
* **Testing & DX:**  
  * **Integration Test Suite:** Covered core user flows, pagination deduplication, and error recovery using Jest and React Native Testing Library.
  * **System Theme Support (`Auto / Light / Dark`):** Respects device color scheme via `useColorScheme()` with manual MMKV overrides.
  * **Local Feature Flags Dev Menu (`🚩 Flags`):** Built-in runtime toggles (`enableInfiniteScroll`, `showRepoTopics`, `useCompactCardLayout`) demonstrating readiness for A/B experimentation.


---

## 📊 Performance Metrics & Profiling

Measurements were conducted using **Hermes** (`JSC: 0.00 MB`) across iOS and Android:

| Metric | Result | Notes |
| :--- | :--- | :--- |
| **UI & JS Frame Rate** | **60 FPS** (56–60 FPS under screen recording) | Smooth scrolling across 100+ items via FlashList v2 |
| **Memory Footprint (Xcode)** | **~56.3 MB** | Physical memory footprint with loaded feed & cached avatars |
| **RSS Memory (Perf Monitor)** | **~189 MB** | Includes shared iOS Simulator system frameworks |
| **Android Live Telemetry** | **~230–245 MB** (0% idle CPU) | Flat memory plateau across 40s scroll session with active GC |
| **Initial Mount Commit** | **~30.3 ms** (`0.2 ms` layout) | Followed by sub-millisecond updates on input/scroll |

### Profiling Evidence

* **Xcode Debug Navigator (Memory & CPU):**  
 
<img width="672" height="730" alt="xcode_vitals" src="https://github.com/user-attachments/assets/53b666bf-788f-441f-a3fb-fd279016f405" />

* **React Native Perf Monitor (60 FPS UI / JS):**  
  
<img width="603" height="1311" alt="simulator_perfmonitor" src="https://github.com/user-attachments/assets/4c5a484b-7470-420d-aaef-1a6bab13cd49" />

* **React DevTools Profiler (Flamegraph):**  

<img width="512" height="408" alt="xcode_profiler" src="https://github.com/user-attachments/assets/fc78a3e3-a3b8-465b-aa53-8966cde16d6d" />

* **Android Studio Live Telemetry (CPU & Memory):**  

<img width="1271" height="580" alt="android_telemetry" src="https://github.com/user-attachments/assets/2408df03-4031-4f3d-a361-c282a10761bb" />


---

## 🔮 What Would I Improve With More Time?

1. **Expanded Test Coverage:** Add component integration tests with `@testing-library/react-native` (mocking JSI modules) and automated E2E user flows using **Maestro**.
2. **Production Observability:** Integrate **Sentry** (with automated Hermes source maps, dSYM, and R8 mapping uploads in CI) for crash-free tracking, plus **Segment / Mixpanel** for search funnel analytics.
3. **CI/CD & Delivery:** Automate Android/iOS builds, signing, and staged rollouts using **Fastlane** and **GitHub Actions**, along with OTA updates for rapid JS hotfixes.
4. **Full Localization (`i18next`):** Connect the existing centralized `Strings` dictionary to `i18next` and `react-native-localize` for multi-language support.
