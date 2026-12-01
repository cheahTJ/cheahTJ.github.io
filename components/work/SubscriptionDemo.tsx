'use client';

import { useState } from 'react';
import { ArrowRight, ChevronDown, Clock3 } from 'lucide-react';
import {
  advanceSubscriptionClock,
  createSubscriptionClock,
  DAY,
  MONTHLY_PRICE,
} from '@/lib/subscription-clock';
import './subscription-demo.css';

const calendar = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
});
const fullDate = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});
const statusNames = {
  trialing: 'Free trial',
  active: 'Active',
  past_due: 'Payment overdue',
};
const eventNames = {
  trial_ends: 'Trial ends',
  renewal: 'Renewal',
  retry: 'Payment retry',
};

export default function SubscriptionDemo() {
  const [clock, setClock] = useState(() => createSubscriptionClock());
  const [target, setTarget] = useState('next');
  const [historyOpen, setHistoryOpen] = useState(false);
  const [turning, setTurning] = useState(false);
  const finished = clock.now >= clock.end;
  const nextDate = Math.min(clock.nextAt, clock.end);
  const nextLabel =
    clock.nextAt > clock.end ? 'Simulation ends' : eventNames[clock.nextEvent];
  const destinations = [
    { value: 'next', label: nextLabel, at: nextDate },
    ...[1, 7]
      .map((days) => ({
        value: String(days),
        label: days === 1 ? 'In 1 day' : 'In 7 days',
        at: clock.now + days * DAY,
      }))
      .filter(({ at }) => at < clock.end && at !== nextDate),
  ];
  const destination =
    destinations.find(({ value }) => value === target) ?? destinations[0];
  const latestEvent = clock.events[clock.events.length - 1];
  const earlierEvents = clock.events.slice(0, -1).reverse();
  const paid = clock.paidInvoices * MONTHLY_PRICE;

  function advance() {
    setClock((current) => advanceSubscriptionClock(current, destination.at));
    setTarget('next');
    setTurning(
      window.matchMedia('(prefers-reduced-motion: no-preference)').matches,
    );
  }

  function reset(scenario = clock.scenario) {
    setClock(createSubscriptionClock(scenario));
    setTarget('next');
    setHistoryOpen(false);
    setTurning(false);
  }

  return (
    <details
      className="subscription-demo"
      onToggle={(event) => {
        if (event.target !== event.currentTarget) return;
        if (event.currentTarget.open) {
          event.currentTarget.scrollIntoView({
            block: 'start',
            behavior: 'instant',
          });
        } else {
          setTurning(false);
        }
      }}
    >
      <summary>
        <Clock3 size={20} aria-hidden="true" />
        <strong>Try the subscription clock</strong>
        <ChevronDown
          className="subscription-demo-chevron"
          size={16}
          aria-hidden="true"
        />
      </summary>
      <section
        className="subscription-demo-body"
        aria-label="Subscription clock demo"
      >
        <p className="subscription-plan">
          Fictional plan · S${MONTHLY_PRICE}/month after a 7-day trial
        </p>
        <div className="subscription-clock-face">
          <span className="subscription-dial" aria-hidden="true">
            <span
              key={clock.now}
              className="subscription-dial-hands"
              data-turning={turning}
              onAnimationEnd={() => setTurning(false)}
            />
          </span>
          <div>
            <span className="subscription-caption">Simulated date</span>
            <time dateTime={new Date(clock.now).toISOString()}>
              {fullDate.format(clock.now)}
            </time>
          </div>
        </div>
        <div className="subscription-state">
          <span
            className={`subscription-status subscription-status-${clock.status}`}
          >
            {statusNames[clock.status]}
          </span>
          <span>S${paid} paid</span>
        </div>

        {finished ? (
          <p className="subscription-complete">
            Six-month simulation complete. Reset to run it again.
          </p>
        ) : (
          <div className="subscription-clock-actions">
            <label>
              <span className="subscription-caption">Advance to</span>
              <select
                value={destination.value}
                onChange={(event) => setTarget(event.currentTarget.value)}
              >
                {destinations.map(({ value, label, at }) => (
                  <option key={value} value={value}>
                    {label} · {calendar.format(at)}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              className="subscription-advance"
              onClick={advance}
            >
              Advance clock <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        )}
        <output className="sr-only" aria-live="polite" aria-atomic="true">
          {fullDate.format(clock.now)}. {statusNames[clock.status]}. S${paid}{' '}
          paid. Latest event: {latestEvent.title}.
          {finished && ' Simulation complete.'}
        </output>

        <div className="subscription-activity">
          <h5 className="subscription-caption">Latest activity</h5>
          <div className="subscription-event" data-tone={latestEvent.tone}>
            <strong>{latestEvent.title}</strong>
            <time dateTime={new Date(latestEvent.at).toISOString()}>
              {calendar.format(latestEvent.at)}
            </time>
            <p>{latestEvent.detail}</p>
          </div>
          {earlierEvents.length > 0 && (
            <details
              className="subscription-history"
              open={historyOpen}
              onToggle={(event) => setHistoryOpen(event.currentTarget.open)}
            >
              <summary>Earlier events ({earlierEvents.length})</summary>
              <ol aria-label="Earlier subscription events">
                {earlierEvents.map((event) => (
                  <li
                    key={event.id}
                    className="subscription-event"
                    data-tone={event.tone}
                  >
                    <strong>{event.title}</strong>
                    <time dateTime={new Date(event.at).toISOString()}>
                      {calendar.format(event.at)}
                    </time>
                    <p>{event.detail}</p>
                  </li>
                ))}
              </ol>
            </details>
          )}
        </div>
        <div className="subscription-options">
          <label>
            <span className="subscription-caption">Scenario</span>
            <select
              value={clock.scenario}
              aria-describedby="subscription-scenario-hint"
              onChange={(event) =>
                reset(
                  event.currentTarget.value === 'retry' ? 'retry' : 'success',
                )
              }
            >
              <option value="success">Successful payments</option>
              <option value="retry">Failed payment + retry</option>
            </select>
          </label>
          <span className="sr-only" id="subscription-scenario-hint">
            Changing the scenario resets the clock.
          </span>
          <button
            type="button"
            className="subscription-reset"
            onClick={() => reset()}
          >
            Reset clock
          </button>
        </div>
      </section>
    </details>
  );
}
