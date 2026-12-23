# Study Planner — User Stories

Each user story maps to one or more requirements in [REQUIREMENTS.md](./REQUIREMENTS.md).

---

## Core MVP Stories (Baseline)

### `US-01`: Create a Study Session (`REQ-CORE-01`)
**As a** student,
**I want to** add a study session with a subject, topic, target date, planned duration, and priority,
**So that** I can organize my study plan in advance.

**Acceptance Criteria:**
- Blank or whitespace-only `subject` or `topic` is rejected with a clear error message.
- `duration` only accepts whole integers from `1` to `480` minutes.
- Invalid calendar dates (such as `2026-02-30`) are rejected.
- Newly added sessions start in `PENDING` status.

### `US-02`: Track and Manage Sessions (`REQ-CORE-02`)
**As a** student,
**I want to** see my sessions ordered chronologically, mark them completed or pending, and delete sessions I no longer need,
**So that** my study schedule stays up to date.

**Acceptance Criteria:**
- Sessions appear ordered by `date` ascending.
- Clicking the status toggle switches `PENDING` ↔ `COMPLETED`.
- Clicking Delete removes the session permanently.

### `US-03`: Filter Study Sessions (`REQ-CORE-03`)
**As a** student,
**I want to** filter my sessions by subject and completion status at the same time,
**So that** I can focus on specific pending topics for one subject.

**Acceptance Criteria:**
- Selecting both a subject and a status displays only sessions matching **both** filters (`AND`).

### `US-04`: Persistent Local Storage (`REQ-CORE-04`)
**As a** student,
**I want** my study sessions saved automatically in the browser and the app to recover safely if storage is corrupted,
**So that** refreshing the page never loses valid data or crashes the app.

### `US-05`: Monitor Overall Progress (`REQ-CORE-05`)
**As a** student,
**I want to** view my total sessions, completed sessions, pending sessions, and total completed minutes,
**So that** I can see my overall progress at a glance.

**Acceptance Criteria:**
- Filtering the list does not change the Progress Summary totals.

---

## Feature Stories (Upcoming PRs)

### `US-06`: Pomodoro Focus Timer (`REQ-FEAT-01`)
**As a** student,
**I want to** run a 25-minute Focus / 5-minute Short Break Pomodoro timer linked to one of my pending study sessions,
**So that** I can stay focused during study blocks and track how many focus sessions I complete per topic.

**Acceptance Criteria:**
- Only `PENDING` sessions can be selected and started in `Focus` mode; `COMPLETED` sessions cannot be started.
- The timer displays `MM:SS` and supports `Start`, `Pause`, `Reset`, and switching between `Focus (25:00)` and `Short Break (05:00)`.
- Completing a `Focus` interval stops at `00:00` and increments `pomodorosCompleted` by `1` on that session (persisted in `localStorage`); completing a `Short Break` does not increment `pomodorosCompleted`.
- If the active session is deleted or marked `COMPLETED`, the timer stops and resets cleanly.

### `US-07`: Edit an Existing Study Session (`REQ-FEAT-02`)
**As a** student,
**I want to** edit the subject, topic, date, duration, or priority of an existing study session without losing my progress or other sessions,
**So that** I can reschedule or fix typos easily.

**Acceptance Criteria:**
- Clicking `Edit` opens an inline edit form pre-filled with the session's current values, plus `Save` and `Cancel`.
- Saving invalid inputs (blank subject/topic, invalid date, non-integer or out-of-range duration) shows an error and leaves the session unchanged.
- Saving valid edits updates only that session, preserves its `status` (`PENDING` or `COMPLETED`) and `createdAt`, and never drops sessions hidden by active filters.
- Clicking `Cancel` discards all draft edits without modifying the original session.

### `US-08`: Track Daily Study Streaks (`REQ-FEAT-03`)
**As a** student,
**I want to** see my current and longest consecutive-day study streaks based on completing at least 30 minutes of study per calendar day,
**So that** I stay motivated to maintain a daily study habit without losing my streak mid-day before I finish today's session.

**Acceptance Criteria:**
- Only `COMPLETED` sessions count; `PENDING` sessions never count toward streaks.
- Multiple completed sessions on the same `date` sum together toward the `30`-minute daily minimum and count as at most `1` streak day.
- Streaks use the session's `date` (`YYYY-MM-DD`), not `createdAt`.
- If yesterday had `>= 30` completed minutes and today is not yet finished (`< 30` completed minutes so far), Current Streak preserves the streak ending yesterday rather than resetting to `0` mid-day.
- Longest Streak displays the longest historical sequence of consecutive qualifying calendar days.
