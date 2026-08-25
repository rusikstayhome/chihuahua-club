"use client";

import { useEffect, useState } from "react";
import { DesignConfig } from "@/game/engine/types";

/**
 * Fictional month used everywhere in the game: "September".
 * Day 1 falls on a Tuesday, so the 5th is a Saturday — the day Anna picked.
 */
export const MONTH_DAYS = 30;
export const FIRST_WEEKDAY = 1; // 0 = Monday column … day 1 renders under "Tu"
export const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
export const UNAVAILABLE_DAYS = [1, 2, 9, 16, 23];

export function weekdayOf(day: number): number {
  return (FIRST_WEEKDAY + day - 1) % 7; // 0 = Monday … 5 = Saturday, 6 = Sunday
}
export function isSaturday(day: number): boolean {
  return weekdayOf(day) === 5;
}
export function isSunday(day: number): boolean {
  return weekdayOf(day) === 6;
}
export function dayLabel(day: number): string {
  const names = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
  ];
  return `${names[weekdayOf(day)]}, September ${day}`;
}

export type BookingValue = {
  dog: string | null;
  service: string | null;
  day: number | null;
  time: string | null;
};

export const emptyBooking: BookingValue = {
  dog: null,
  service: null,
  day: null,
  time: null,
};

export type BookOutcome = "confirmed" | "nothing" | "incomplete";

export type BookingEvent =
  /** value === null means the player cleared that choice */
  | {
      type: "select";
      field: "dog" | "service" | "day" | "time";
      value: string | null;
    }
  | { type: "clear" }
  | { type: "book"; outcome: BookOutcome; value: BookingValue };

const DOGS = ["Lola"];
const SERVICES = ["Full Grooming", "Bath & Brush", "Nail Trim"];
const TIMES = ["10:00 AM", "11:00 AM", "2:00 PM", "4:30 PM"];

/** The design used everywhere outside the design chapter: realistic but mediocre. */
export const mediocreDesign: DesignConfig = {
  buttonSize: "small",
  buttonVariant: "secondary",
  buttonPosition: "bottom",
  distinguishDateStates: false,
  secondaryProminent: true,
};

/** The design the player ships in chapter 3; used after the design chapter. */
export const improvedDesign: DesignConfig = {
  buttonSize: "large",
  buttonVariant: "primary",
  buttonPosition: "bottom",
  distinguishDateStates: true,
  secondaryProminent: false,
};

function bookButtonClasses(design: DesignConfig): string {
  const size =
    design.buttonSize === "small"
      ? "px-3 py-1.5 text-xs"
      : design.buttonSize === "medium"
        ? "px-5 py-2.5 text-sm"
        : "w-full px-6 py-3.5 text-base";
  const variant =
    design.buttonVariant === "primary"
      ? "bg-[#4C9A5F] text-white font-semibold shadow-sm hover:bg-[#3F8450]"
      : design.buttonVariant === "secondary"
        ? "border border-[#B9C4BB] bg-white text-[#3B4A3E] hover:border-[#4C9A5F]"
        : "bg-transparent text-[#4C9A5F] underline underline-offset-2";
  return `${size} ${variant} rounded-xl transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4C9A5F]`;
}

export function BookingApp({
  device,
  design = mediocreDesign,
  bugActive,
  value,
  confirmed,
  highlight,
  onEvent,
  compact = false,
}: {
  device: "desktop" | "mobile";
  design?: DesignConfig;
  /** when true: on mobile + Saturday, pressing Book silently does nothing */
  bugActive: boolean;
  /** controlled mode (automation playback): render this state, ignore clicks */
  value?: BookingValue;
  confirmed?: boolean;
  /** field currently being driven by the automation runner */
  highlight?: "dog" | "service" | "day" | "time" | "book" | null;
  onEvent?: (event: BookingEvent) => void;
  /** tighter paddings for small embeds */
  compact?: boolean;
}) {
  const controlled = value !== undefined;
  const [inner, setInner] = useState<BookingValue>(emptyBooking);
  const [innerConfirmed, setInnerConfirmed] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  // A device or bug-state switch resets any visible confirmation, not the form.
  useEffect(() => {
    setInnerConfirmed(false);
    setNotice(null);
  }, [device, bugActive]);

  const v = controlled ? value! : inner;
  const isConfirmed = controlled ? !!confirmed : innerConfirmed;

  /** Tapping the current choice again clears it — every choice is undoable. */
  function select(field: "dog" | "service" | "day" | "time", val: string) {
    if (controlled) return;
    const parsed = field === "day" ? Number(val) : val;
    const cleared = v[field] === parsed;
    setInner((s) => ({ ...s, [field]: cleared ? null : parsed }));
    setInnerConfirmed(false);
    setNotice(null);
    onEvent?.({ type: "select", field, value: cleared ? null : val });
  }

  function clearAll() {
    if (controlled) return;
    setInner(emptyBooking);
    setInnerConfirmed(false);
    setNotice(null);
    onEvent?.({ type: "clear" });
  }

  const hasSelection =
    !!v.dog || !!v.service || v.day !== null || !!v.time || isConfirmed;

  function book() {
    if (controlled) return;
    let outcome: BookOutcome;
    if (!v.dog || !v.service || v.day === null || !v.time) {
      outcome = "incomplete";
      setNotice("Please fill in every field before booking.");
    } else if (bugActive && device === "mobile" && isSaturday(v.day)) {
      // The bug: the button stays active but the click silently does nothing.
      outcome = "nothing";
    } else {
      outcome = "confirmed";
      setInnerConfirmed(true);
      setNotice(null);
    }
    onEvent?.({ type: "book", outcome, value: v });
  }

  const pad = compact ? "p-3" : "p-4";
  const ring = (on: boolean) =>
    on ? "ring-2 ring-role-automation ring-offset-2" : "";

  const bookButton = (
    <div className={`${design.buttonPosition === "top" ? "mb-3" : "mt-3"} flex flex-col items-stretch gap-2`}>
      <div className={design.buttonVariant === "primary" && design.buttonSize === "large" ? "" : "self-start"}>
        <button
          type="button"
          onClick={book}
          className={`${bookButtonClasses(design)} ${ring(highlight === "book")}`}
        >
          Book appointment
        </button>
      </div>
      <button
        type="button"
        className={
          design.secondaryProminent
            ? "self-start rounded-xl border border-[#B9C4BB] bg-white px-5 py-2.5 text-sm font-semibold text-[#3B4A3E]"
            : "self-start text-xs text-[#7d8a80] underline underline-offset-2"
        }
        onClick={() => setNotice("Pricing: Full Grooming $49 · Bath & Brush $29 · Nail Trim $15")}
      >
        View pricing details
      </button>
    </div>
  );

  return (
    <div
      className={`mx-auto ${device === "mobile" ? "w-full max-w-[320px] rounded-[2rem] border-[6px] border-[#2A2A2A] bg-white shadow-pop" : "w-full max-w-xl rounded-2xl border border-[#E3E0D6] bg-white shadow-card"}`}
    >
      {device === "mobile" && (
        <div className="mx-auto mt-1.5 h-1.5 w-16 rounded-full bg-[#2A2A2A]" />
      )}
      <div className={pad}>
        <header className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span aria-hidden className="text-lg">🐾</span>
            <span className="text-sm font-bold tracking-tight text-[#2F3B32]">
              Chihuahua Club
            </span>
          </div>
          <span className="text-[11px] text-[#8a948c]">Book Grooming</span>
        </header>

        {/* Undo bar: always reserved so nothing jumps when it appears. */}
        {!controlled && (
          <div
            className={`-mt-2 mb-2 flex justify-end ${hasSelection ? "" : "invisible"}`}
          >
            <button
              type="button"
              tabIndex={hasSelection ? undefined : -1}
              onClick={clearAll}
              className="rounded-md px-1.5 py-0.5 text-[11px] font-medium text-[#4C9A5F] transition-colors hover:bg-[#EDF6EF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#4C9A5F]"
            >
              ↺ Clear form
            </button>
          </div>
        )}

        {design.buttonPosition === "top" && bookButton}

        {/* Dog */}
        <fieldset className={`mb-3 ${ring(highlight === "dog")} rounded-lg`}>
          <legend className="mb-1 text-xs font-semibold text-[#5c675f]">Dog</legend>
          <div className="flex gap-2">
            {DOGS.map((d) => (
              <button
                key={d}
                type="button"
                aria-pressed={v.dog === d}
                title={v.dog === d ? "Tap again to unselect" : undefined}
                onClick={() => select("dog", d)}
                className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm ${v.dog === d ? "border-[#4C9A5F] bg-[#EDF6EF] font-semibold text-[#2F3B32]" : "border-[#DDE2DD] text-[#5c675f]"}`}
              >
                <span aria-hidden>🐶</span> {d}
              </button>
            ))}
          </div>
        </fieldset>

        {/* Service */}
        <fieldset className={`mb-3 ${ring(highlight === "service")} rounded-lg`}>
          <legend className="mb-1 text-xs font-semibold text-[#5c675f]">Service</legend>
          <div className="flex flex-wrap gap-2">
            {SERVICES.map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={v.service === s}
                title={v.service === s ? "Tap again to unselect" : undefined}
                onClick={() => select("service", s)}
                className={`rounded-lg border px-3 py-1.5 text-xs ${v.service === s ? "border-[#4C9A5F] bg-[#EDF6EF] font-semibold text-[#2F3B32]" : "border-[#DDE2DD] text-[#5c675f]"}`}
              >
                {s}
              </button>
            ))}
          </div>
        </fieldset>

        {/* Date */}
        <fieldset className={`mb-3 ${ring(highlight === "day")} rounded-lg`}>
          <legend className="mb-1 text-xs font-semibold text-[#5c675f]">
            Date · September
          </legend>
          <div className="grid grid-cols-7 gap-1 text-center">
            {WEEKDAYS.map((w) => (
              <span key={w} className="text-[10px] font-semibold text-[#8a948c]">
                {w}
              </span>
            ))}
            {Array.from({ length: FIRST_WEEKDAY }, (_, i) => (
              <span key={`pad-${i}`} />
            ))}
            {Array.from({ length: MONTH_DAYS }, (_, i) => i + 1).map((day) => {
              const unavailable = UNAVAILABLE_DAYS.includes(day);
              const selected = v.day === day;
              const base =
                "aspect-square rounded-md text-[11px] leading-none flex items-center justify-center";
              let look: string;
              if (selected) {
                look = design.distinguishDateStates
                  ? "bg-[#4C9A5F] font-bold text-white"
                  : "bg-[#E4EAE5] text-[#3B4A3E]";
              } else if (unavailable) {
                look = design.distinguishDateStates
                  ? "text-[#c6ccc7] line-through cursor-not-allowed"
                  : "text-[#5c675f]";
              } else {
                look = "text-[#3B4A3E] hover:bg-[#EDF6EF]";
              }
              return (
                <button
                  key={day}
                  type="button"
                  disabled={unavailable && design.distinguishDateStates}
                  aria-pressed={selected}
                  aria-label={`${dayLabel(day)}${unavailable ? " (unavailable)" : ""}`}
                  title={selected ? "Tap again to unselect" : undefined}
                  onClick={() => {
                    if (unavailable) {
                      setNotice("That day is fully booked.");
                      return;
                    }
                    select("day", String(day));
                  }}
                  className={`${base} ${look}`}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* Time */}
        <fieldset className={`mb-1 ${ring(highlight === "time")} rounded-lg`}>
          <legend className="mb-1 text-xs font-semibold text-[#5c675f]">Time</legend>
          <div className="flex flex-wrap gap-2">
            {TIMES.map((t) => (
              <button
                key={t}
                type="button"
                aria-pressed={v.time === t}
                title={v.time === t ? "Tap again to unselect" : undefined}
                onClick={() => select("time", t)}
                className={`rounded-lg border px-2.5 py-1 text-xs ${v.time === t ? "border-[#4C9A5F] bg-[#EDF6EF] font-semibold text-[#2F3B32]" : "border-[#DDE2DD] text-[#5c675f]"}`}
              >
                {t}
              </button>
            ))}
          </div>
        </fieldset>

        {/* price line that competes with the CTA in the mediocre design */}
        <p
          className={
            design.secondaryProminent
              ? "my-2 text-base font-bold text-[#2F3B32]"
              : "my-2 text-xs text-[#7d8a80]"
          }
        >
          Total: $49.00
        </p>

        {design.buttonPosition === "bottom" && bookButton}

        <div aria-live="polite">
          {isConfirmed && (
            <div className="mt-3 rounded-xl bg-[#EDF6EF] p-3 text-sm text-[#2F3B32]">
              <p className="font-bold">Booking confirmed ✓</p>
              <p className="mt-0.5 text-xs">
                {v.dog ?? "Lola"} · {v.service ?? "Full Grooming"} ·{" "}
                {v.day !== null ? dayLabel(v.day) : "Saturday, September 5"} ·{" "}
                {v.time ?? "11:00 AM"}
              </p>
            </div>
          )}
          {!isConfirmed && notice && (
            <p className="mt-2 text-xs text-[#8a6a3a]">{notice}</p>
          )}
        </div>
      </div>
    </div>
  );
}
