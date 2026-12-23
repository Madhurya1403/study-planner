# Study Planner — Project Requirements

This document defines the functional, validation, persistence, and feature requirements for the **Study Planner** React.js application.
- `REQ-CORE-*` requirements are implemented in the baseline `main` release (`v1.0-clean-baseline`).
- `REQ-FEAT-*` requirements define upcoming features to be implemented in feature pull requests and reviewed against this specification.

---

## 1. Core MVP Requirements (Baseline)

### `REQ-CORE-01`: Create Study Session & Input Validation
Users must be able to create a new study session with the following fields and validation rules:
- **`subject`**: Required string. Leading/trailing whitespace must be trimmed; must be non-empty (`1–100` characters after trimming).
- **`topic`**: Required string. Leading/trailing whitespace must be trimmed; must be non-empty (`1–200` characters after trimming).
- **`date`**: Required string in strict `YYYY-MM-DD` format representing a valid calendar date (e.g., `2026-02-30` must be rejected).
- **`duration`**: Required integer between `1` and `480` minutes (inclusive). Non-numeric values, decimals (e.g., `30.5`), `0`, negative numbers, and values above `480` must be rejected.
- **`priority`**: Must be one of `LOW`, `MEDIUM`, or `HIGH` (defaults to `MEDIUM`).
- **`status`**: New sessions are created with `status = "PENDING"` and a unique `id` and `createdAt` ISO timestamp.
- Submitting invalid input must display clear validation feedback and must **not** add a session to state or storage.

### `REQ-CORE-02`: Session List, Ordering, Status Toggle, and Deletion
- Sessions must be displayed sorted chronologically by `date` ascending, breaking ties by `createdAt` ascending.
- Users must be able to toggle any session's `status` between `"PENDING"` and `"COMPLETED"`.
- Users must be able to delete any session, removing it from both React state and `localStorage`.

### `REQ-CORE-03`: Filtering with `AND` Semantics
- Users must be able to filter the displayed session list by:
  - **Subject**: `"ALL"` or any specific subject present in the sessions list.
  - **Status**: `"ALL"`, `"PENDING"`, or `"COMPLETED"`.
- When both filters are active simultaneously (e.g., `subject = "Math"` and `status = "PENDING"`), only sessions matching **both** criteria (`AND` semantics) must be shown.

### `REQ-CORE-04`: Persistence & Corruption Recovery
- Study sessions must persist in `localStorage` under a dedicated versioned key (`study_planner_sessions_v1`).
- If `localStorage` is empty or contains malformed/corrupted JSON or invalid non-array data, the application must recover gracefully by initializing an empty session list without crashing.

### `REQ-CORE-05`: Progress Summary
- The Progress Summary panel must accurately compute and render from **all** saved sessions (unaffected by active list filters):
  - Total sessions count
  - Completed sessions count
  - Pending sessions count
  - Total completed study minutes (sum of `duration` for sessions with `status === "COMPLETED"`), never rendering `NaN`.

---

## 2. Planned Feature Requirements (Upcoming PRs)

### `REQ-FEAT-01`: Pomodoro Focus Timer
- **`REQ-FEAT-01.1` (Session Selection & Status Guard):** The UI must include a Pomodoro Focus Timer panel where the user can select any `PENDING` study session as the active focus target. Sessions with `status === "COMPLETED"` must not be selectable or startable in the focus timer.
- **`REQ-FEAT-01.2` (Timer Modes & Display):** The timer must support two modes—`Focus` (`25` minutes = `1500` seconds) and `Short Break` (`5` minutes = `300` seconds)—and display the remaining time formatted as `MM:SS`.
- **`REQ-FEAT-01.3` (Controls & Mode Switching):** Users must be able to `Start`, `Pause`, and `Reset` the countdown, and switch between `Focus` and `Short Break`. Switching modes must stop any running countdown and reset the remaining time to the selected mode's default duration.
- **`REQ-FEAT-01.4` (Start Guard for Focus Mode):** Starting `Focus` mode requires an active `PENDING` session to be selected (disabled or prompting the user if none is selected). `Short Break` mode may run with or without a selected session.
- **`REQ-FEAT-01.5` (Focus Completion & Persistence):** When a `Focus` countdown reaches `00:00`, it must stop at `00:00` (never go negative), indicate completion, and increment the linked session's `pomodorosCompleted` count by `1` (defaulting missing/undefined counts to `0`), persisting the update to `localStorage`. Completing a `Short Break` must **not** increment `pomodorosCompleted`.
- **`REQ-FEAT-01.6` (Reactive Cleanup on Session Deletion or Completion):** If the currently selected session is deleted or toggled to `COMPLETED` while selected or running, the timer must immediately pause/stop, clear the active selection, and reset to the mode's default duration without throwing errors.
- **`REQ-FEAT-01.7` (Interval Lifecycle Safety):** Any active `setInterval` / timer resource must be cleaned up on pause, reset, session change, and component unmount to avoid memory leaks or stale state updates.

### `REQ-FEAT-02`: Inline Study Session Editing
- **`REQ-FEAT-02.1` (Edit Trigger & Validation Parity):** Each session card must provide an `Edit` action that opens an inline edit form pre-populated with the session's current `subject`, `topic`, `date`, `duration`, and `priority`, alongside `Save` and `Cancel` buttons. Saving must enforce the exact same validation rules defined in `REQ-CORE-01` (trimmed non-empty `subject` `1–100` chars, trimmed non-empty `topic` `1–200` chars, valid calendar `YYYY-MM-DD` `date`, integer `duration` `1–480`, valid `priority`). Invalid edits must display inline error messages and must **not** modify state or `localStorage`.
- **`REQ-FEAT-02.2` (Record Integrity & Field Preservation):** Saving a valid edit must update **only** the targeted session matched by its unique `id`, preserving its `id`, `status` (`"PENDING"` or `"COMPLETED"`), and `createdAt`. All other sessions must remain unmodified.
- **`REQ-FEAT-02.3` (Non-Destructive Cancel):** Editing fields in the inline form must use isolated draft state rather than mutating the existing session object. Clicking `Cancel` must discard all unsaved changes and restore the original session values without writing to state or `localStorage`.
- **`REQ-FEAT-02.4` (Safety Under Active Filters):** Editing and saving a session while subject or status filters are active must update the targeted session inside the complete sessions array and preserve all filtered-out sessions in both state and `localStorage`.

### `REQ-FEAT-03`: Study Streak Tracker
- **`REQ-FEAT-03.1` (Streak Metrics & Date Basis):** The application must display a Study Streak widget showing the user's **Current Streak** and **Longest Streak** measured in **consecutive calendar days**, determined strictly from each session's `date` field (`YYYY-MM-DD`), **not** `createdAt`.
- **`REQ-FEAT-03.2` (Daily Qualification Threshold & Same-Day Aggregation):** A calendar day qualifies as a study day if and only if the **sum of `duration` across all `COMPLETED` sessions** with that `date` is **at least `30` minutes** (`>= 30`). Multiple completed sessions on the same `date` must be summed together toward the `30`-minute threshold (e.g., two `15`-minute completed sessions on the same day qualify that day), and a qualifying calendar day always counts as **exactly `1` streak day** regardless of how many sessions were completed on that date.
- **`REQ-FEAT-03.3` (Completed-Only Rule):** Planned (`PENDING`) sessions must **never** count toward daily qualification, Current Streak, or Longest Streak.
- **`REQ-FEAT-03.4` (Current Streak & Today Grace Rule):** Current Streak counts consecutive qualifying calendar days ending on **today** (local `YYYY-MM-DD`), **with a today grace rule**: if today does not yet have `>= 30` completed minutes, Current Streak must instead count the consecutive qualifying days ending on **yesterday** so an active multi-day streak is not reset to `0` mid-day before the user finishes studying today. If neither today nor yesterday qualifies, Current Streak must be `0`.
- **`REQ-FEAT-03.5` (Longest Streak Calculation):** Longest Streak must compute the maximum length of any unbroken run of consecutive qualifying calendar days across the entire session history (or `0` if no calendar day reaches `30` completed minutes).
