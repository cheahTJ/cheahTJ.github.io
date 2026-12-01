# Subscription clock demo

The Ant Group entry contains an optional, inline demo. Visitors first read the
experience, then open **Try the subscription clock** to explore a fictional
subscription. It illustrates clock advancement without reproducing Antom's
implementation or connecting to any payment service.

## Behavior

- A fictional customer starts a 7-day trial on 15 January 2026 at 09:00 UTC.
- Studio costs S$12 per month after the trial.
- **Successful payments** pays each invoice when due.
- **Failed payment + retry** declines the first payment, then settles the same
  invoice two days later. Later payments succeed. The renewal date stays anchored
  to the original billing day.
- Choose the next scheduled event, one day or seven days in **Advance to**, then
  select **Advance clock**. Events crossed by a jump are processed in order.
- Each run is capped at six months. Changing scenario or resetting starts fresh.
- The latest event is shown first, with earlier activity available on demand.

## Structure and checks

`lib/subscription-clock.ts` holds the deterministic state transitions and calendar
rules. `components/work/SubscriptionDemo.tsx` presents the clock, state, controls
and event history; its styles are colocated. `app/page.tsx` mounts it only for Ant
Group. Tests cover trial boundaries, retries, event ordering, monthly date
clamping, long jumps, reset and duplicate-charge prevention.

The existing Base UI work dialog handles focus and Escape dismissal. The demo
uses a native disclosures and selects, visible focus indicators, text labels
for status, an accessible announcement after time changes, and a single clock-hand turn on
each advance when reduced motion is off. Opening the demo brings it into view; the work window’s close bar stays
visible while it is open. Its primary clock control becomes full-width on small
screens.

For UI changes, verify the demo within the actual work reader at desktop and
phone widths, including failed-payment, recovered, completed and reset states.
Keep the experience and résumé accessible without opening the demo.
