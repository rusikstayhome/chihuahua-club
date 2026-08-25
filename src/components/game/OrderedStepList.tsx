"use client";

import { ReactNode, useState } from "react";

export type OrderedStep = {
  id: string;
  label: string;
  /** colour classes for the row (used by the automation block palette) */
  className?: string;
  /** optional trailing status marker (✓ / ✗ / running dot) */
  status?: ReactNode;
};

/**
 * A list where the *order* is part of the answer: steps can be dragged,
 * nudged with the arrow buttons, or removed. Drag & drop is a bonus —
 * the buttons keep it usable with a keyboard and on touch screens.
 */
export function OrderedStepList({
  steps,
  onReorder,
  onRemove,
  disabled = false,
  numberClass = "text-role-qa",
  rowClass = "bg-surface hover:bg-surface-deep/60",
}: {
  steps: OrderedStep[];
  onReorder: (from: number, to: number) => void;
  onRemove: (index: number) => void;
  disabled?: boolean;
  numberClass?: string;
  rowClass?: string;
}) {
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);

  function move(from: number, to: number) {
    if (disabled) return;
    if (to < 0 || to >= steps.length || from === to) return;
    onReorder(from, to);
  }

  return (
    <ol className="flex flex-col gap-1.5">
      {steps.map((step, i) => {
        const isDragging = dragIndex === i;
        const isOver = overIndex === i && dragIndex !== null && dragIndex !== i;
        return (
          <li
            key={`${step.id}-${i}`}
            draggable={!disabled}
            onDragStart={(e) => {
              if (disabled) return;
              setDragIndex(i);
              e.dataTransfer.effectAllowed = "move";
              // Firefox needs data on the transfer to start a drag at all.
              e.dataTransfer.setData("text/plain", String(i));
            }}
            onDragOver={(e) => {
              if (disabled || dragIndex === null) return;
              e.preventDefault();
              e.dataTransfer.dropEffect = "move";
              setOverIndex(i);
            }}
            onDrop={(e) => {
              if (disabled || dragIndex === null) return;
              e.preventDefault();
              move(dragIndex, i);
              setDragIndex(null);
              setOverIndex(null);
            }}
            onDragEnd={() => {
              setDragIndex(null);
              setOverIndex(null);
            }}
            className={`flex items-center gap-1 rounded-lg border-2 px-2 py-1.5 text-sm transition-all ${
              step.className ?? "border-transparent text-ink"
            } ${rowClass} ${isDragging ? "opacity-40" : ""} ${
              isOver ? "border-caramel" : ""
            } ${disabled ? "" : "cursor-grab active:cursor-grabbing"}`}
          >
            <span
              aria-hidden
              className="select-none px-1 text-xs leading-none text-ink-soft"
              title="Drag to reorder"
            >
              ⠿
            </span>
            <span className={`w-5 shrink-0 text-xs font-bold ${numberClass}`}>
              {i + 1}.
            </span>
            <span className="flex-1 text-left">{step.label}</span>
            {step.status !== undefined && (
              <span className="w-5 shrink-0 text-center" aria-hidden>
                {step.status}
              </span>
            )}
            <span className="flex shrink-0 items-center">
              <IconButton
                label={`Move step up: ${step.label}`}
                disabled={disabled || i === 0}
                onClick={() => move(i, i - 1)}
              >
                ↑
              </IconButton>
              <IconButton
                label={`Move step down: ${step.label}`}
                disabled={disabled || i === steps.length - 1}
                onClick={() => move(i, i + 1)}
              >
                ↓
              </IconButton>
              <IconButton
                label={`Remove step: ${step.label}`}
                disabled={disabled}
                onClick={() => onRemove(i)}
              >
                ✕
              </IconButton>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function IconButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className="rounded-md px-1.5 py-1 text-xs text-ink-soft transition-colors hover:bg-white hover:text-ink disabled:cursor-not-allowed disabled:opacity-25 disabled:hover:bg-transparent"
    >
      {children}
    </button>
  );
}
