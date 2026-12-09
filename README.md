# TaskFlow

**Organize your day. Achieve more.**

TaskFlow is a cross-platform productivity and task management application built with **React Native**, **Expo (SDK 58)**, and **TypeScript (strict mode)**, supporting **Android**, **iOS**, and **Web** from a single shared codebase.

---

## Overview

TaskFlow pairs a clean, distraction-free productivity dashboard with predictable state management and resilient offline persistence. Designed with an 8-point spacing grid, Inter typography, and an indigo-violet light/dark design system, the app keeps task creation fast while supporting rich metadata (priorities, categories, due dates, tags, search, and sorting).

---

## Features

### Core Features
- **Quick & Detailed Task Creation**: Add tasks directly from the `"What needs to be done?"` quick-add bar (supporting button click and keyboard submit) or open the full creation modal for priorities, categories, due dates, descriptions, and tags.
- **Input Validation**: Trims leading/trailing whitespace, prevents empty or whitespace-only titles, enforces maximum lengths, and shows clear inline validation feedback.
- **Interactive Task List**: `FlatList`-powered list with reusable, memoized `TaskCard` components, stable keys, graceful long-text wrapping, and contextual empty states (`no-tasks`, `no-active`, `no-completed`, `no-results`).
- **Completion Toggling**: Accessible checkboxes (`checkbox` role & `checked` state) with strikethrough styling, immediate dashboard statistics updates, and persistence.
- **Safe Deletion**: Accessible delete action backed by a themed cross-platform `ConfirmDialog` supporting cancellation and deletion toast feedback.
- **Segmented Filtering**: `All`, `Active`, and `Completed` segmented tabs displaying live task counts alongside sorting, category filtering, and search.
- **Offline Persistence**: Platform-specific storage adapters (`AsyncStorage` on Android/iOS, `localStorage` on Web) with safe hydration, corrupted-JSON recovery, and serialized write queues.

### Bonus & Polish Features
- **Edit Tasks**: Reusable `TaskForm` modal for both creating and editing task titles, descriptions, priorities, categories, tags, and due dates.
- **Cross-Platform Due Dates**: Local-date-safe (`YYYY-MM-DD`) picker with quick presets (`Today`, `Tomorrow`, `Next Week`, `Clear`) and an interactive calendar month grid; displays `Today`, `Tomorrow`, and highlighted `Overdue` badges for active tasks.
- **Priority & Sorting**: `High`, `Medium`, and `Low` priorities (always paired with icon + text label, never color alone) and sorting by **Newest first**, **Oldest first**, **Due date** (consistent placement for tasks without due dates), and **Highest priority first**.
- **Categories & Tags**: Default categories (`Personal`, `Work`, `Study`, `Shopping`, `Other`) with category filter chips and optional deduplicated `#tag` chips.
- **Dark Mode**: Complete Light & Dark themes using `styled-components/native` `ThemeProvider`, initialized from OS appearance when no preference is stored and persisted across restarts.
- **Additional Enhancements**: Real-time search across title/description/tags/category, animated completion progress bar (`TaskProgress`) respecting reduced motion, floating `ToastBanner` notifications, and lightweight native haptic feedback (`expo-haptics`).

---

## Technology Stack

| Layer | Choice |
| --- | --- |
| Framework | React Native `0.88.1` + Expo SDK `~58.1.2` |
| Language | TypeScript `~6.0.3` (`strict: true`) |
| UI & Styling | `styled-components/native` (`^6.7.0`), `@expo/vector-icons` (`Ionicons`) |
| Typography | `@expo-google-fonts/inter` + `expo-font` with system font fallbacks |
| State Management | React Context API + `useReducer` |
| Persistence | `@react-native-async-storage/async-storage` (Native) / `window.localStorage` (Web) |
| Safe Areas & Haptics | `react-native-safe-area-context`, `expo-haptics` |
| Testing & Quality | Jest (`jest-expo`), `@testing-library/react-native`, ESLint (`eslint-config-expo`) |

---

## Folder Structure

```text
TaskFlow/
├── App.tsx
├── app.json
├── eslint.config.js
├── index.ts
├── jest.config.js
├── jest.setup.js
├── package.json
├── tsconfig.json
├── assets/
├── __tests__/
│   ├── AppIntegration.test.tsx
│   ├── TaskCard.test.tsx
│   ├── dateAndValidation.test.ts
│   ├── storage.test.ts
│   ├── taskReducer.test.ts
│   └── taskUtils.test.ts
└── src/
    ├── components/
    │   ├── common/
    │   │   ├── BrandLogo.tsx
    │   │   ├── Button.tsx
    │   │   ├── ConfirmDialog.tsx
    │   │   ├── DatePickerModal.tsx
    │   │   ├── EmptyState.tsx
    │   │   ├── Input.tsx
    │   │   ├── LoadingState.tsx
    │   │   └── ToastBanner.tsx
    │   └── tasks/
    │       ├── QuickAddBar.tsx
    │       ├── TaskCard.tsx
    │       ├── TaskFilters.tsx
    │       ├── TaskForm.tsx
    │       ├── TaskList.tsx
    │       ├── TaskProgress.tsx
    │       └── TaskStats.tsx
    ├── context/
    │   ├── TaskContext.tsx
    │   └── ThemeContext.tsx
    ├── hooks/
    │   ├── useReducedMotion.ts
    │   ├── useTasks.ts
    │   └── useTheme.ts
    ├── reducers/
    │   └── taskReducer.ts
    ├── screens/
    │   └── DashboardScreen.tsx
    ├── services/
    │   ├── storage.shared.ts
    │   ├── storage.ts
    │   └── storage.web.ts
    ├── theme/
    │   ├── colors.ts
    │   ├── shadows.ts
    │   ├── spacing.ts
    │   ├── themes.ts
    │   └── typography.ts
    ├── types/
    │   ├── styled.d.ts
    │   ├── task.types.ts
    │   └── theme.types.ts
    └── utils/
        ├── date.utils.ts
        ├── haptics.ts
        ├── task.utils.ts
        └── validation.ts
```

---

## Architecture & Design Decisions

### Why TypeScript (Strict Mode)?
Strict TypeScript (`"strict": true`, zero `any`) enforces exact contracts for `Task`, `TaskAction`, `AppTheme`, and `StorageResult<T>`, preventing missing-optional-field crashes and catching reducer or styling mismatches at compile time.

### Why Context API + `useReducer`?
TaskFlow's domain state is a single cohesive collection (`Task[]`) with five pure transitions (`HYDRATE_TASKS`, `ADD_TASK`, `UPDATE_TASK`, `DELETE_TASK`, `TOGGLE_TASK`). Pairing `useReducer` with `TaskContext` and a custom `useTasks` hook keeps state updates predictable, testable, and free of Redux boilerplate, while derived views (`filteredTasks`, `stats`, `filterCounts`) are computed via `useMemo` rather than duplicated in state.

### Data Persistence Strategy (Platform-Specific Adapters)
Metro and Expo automatically resolve platform-specific extensions:
- `src/services/storage.ts` uses `@react-native-async-storage/async-storage` on Android and iOS.
- `src/services/storage.web.ts` uses `window.localStorage` on Expo Web, with guards so `window` / `localStorage` are never accessed when unavailable or during native execution.
- `src/services/storage.shared.ts` provides shared validation/sanitization (`parseStoredTasks`, `parseStoredTheme`, `sanitizeTaskList`) and `createWriteQueue()`, which serializes writes sequentially so rapid task operations never overwrite newer state with stale snapshots.
- `TaskContext` defers persistence until hydration completes (`isHydratedRef` + `skipNextSaveRef`), ensuring the initial empty array never overwrites previously saved tasks.

---

## Installation & Running

### Prerequisites
- Node.js (v20+ recommended; tested on Node v24.19.0)
- npm
- Expo Go app (optional, for testing on a physical iOS or Android device)

### Install Dependencies
```bash
npm install
```

### Run on Web
```bash
npm run web
```

### Run on Android / iOS
```bash
npm run start
```
Then press `a` for Android emulator, `i` for iOS simulator (macOS), or scan the QR code with Expo Go. You can also run:
```bash
npm run android
npm run ios
```

---

## Testing & Verification

Run the automated checks:
```bash
npm run typecheck   # TypeScript strict check (tsc --noEmit)
npm run lint        # ESLint (eslint .)
npm test            # Jest unit & integration tests
npx expo-doctor     # Expo SDK compatibility diagnostics
```

To verify the production Web bundle compilation:
```bash
npx expo export --platform web
```

---

## Assessment Requirements Checklist

- [x] React Native + Expo managed workflow + TypeScript strict mode
- [x] Functional components, Hooks, Context API + `useReducer`
- [x] `styled-components/native` with complete Light & Dark themes
- [x] Platform-specific offline storage (`AsyncStorage` native, `localStorage` web)
- [x] Add Task (quick add, keyboard submit, trim, validation, unique IDs, `createdAt`, input clear)
- [x] Display Tasks (`FlatList`, reusable `TaskCard`, empty states, long title handling)
- [x] Mark Tasks as Completed (accessible checkbox, toggle both ways, immediate stats, persistence)
- [x] Delete Tasks (accessible button, confirmation dialog, cancel & confirm, persistence)
- [x] Filter Tasks (`All`, `Active`, `Completed` with live counts)
- [x] Bonus: Edit Tasks (`TaskForm` modal)
- [x] Bonus: Due Dates (cross-platform picker, `Today`, `Tomorrow`, `Overdue` highlights, local date safety)
- [x] Bonus: Priorities & Sorting (`High`, `Medium`, `Low`; `Newest`, `Oldest`, `Due date`, `Priority`)
- [x] Bonus: Categories & Tags (`Personal`, `Work`, `Study`, `Shopping`, `Other` + category filtering + `#tags`)
- [x] Bonus: Dark Mode (OS default fallback + persisted toggle)
- [x] Bonus: Search, animated progress bar, toast notifications, and native haptics
- [x] Unit & integration tests + TypeScript + ESLint + Expo Doctor

---

## Known Limitations

- Live interactive Chrome browser inspection (`chrome_devtools` MCP) and physical Android/iOS emulator runs were not executed in this environment because Chrome remote debugging (`DevToolsActivePort`) and native device emulators were not active. All web bundling (`npx expo export --platform web`), Metro startup, TypeScript, ESLint, Expo Doctor (`20/20`), and Jest unit/integration tests (`24/24`) passed cleanly.
