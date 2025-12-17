Daily Assignment Recommendations — automated behavior

Purpose
- Provide an automated, minimal-render recommendations system integrated into Customers view.

Key features implemented
- Background generation: recommendations are computed in the background when core datasets change (customers, visits, CRM, forms).
- Debounced updates: a small debounce avoids recomputations during batch updates.
- Minimal re-rendering: heavy computation results are cached in refs; only a small summary (todaysTargetCustomerIds) is pushed to state when summary changes, preventing repeated full re-renders.
- Auto-apply: when enabled, generated recommendations are automatically saved to Google Sheets using the existing method `saveTodaysTargetToSheets`. The setting is controlled via `autoApplyRecommendations`.
- Manual trigger: you can still open the Recommendations modal and click "Generate" to force a synchronous update and view the detailed result.

Configuration (UI)
- There are two toggles in the recommendations modal:
  - Auto-generate in background (default: false — cached weekly)
  - Auto-apply to targets (save) (default: false)

Implementation notes
- `backgroundGenerateRecommendations(...)` runs off the main render path with a setTimeout(0) to avoid blocking and uses a 7-day cache TTL to limit frequency.
- Results are cached in `recommendationsRef` and `recommendationSummaryRef`.
- `todaysTargetCustomerIds` is updated only when the summary changes, reducing UI updates.
- Auto-saving respects a last-applied hash to avoid duped writes.

If you want stricter "zero human action":
- Keep both toggles on, and the system will save daily targets automatically whenever the data changes meaningfully.

If you'd like, I can:
- Expand the background generator to use a Web Worker for heavy datasets.
- Add server-side scheduling (CRON) to run recommendations centrally and broadcast results to clients.
- Implement a per-assignee automatic email or Slack notification when a new assignment list is generated.
