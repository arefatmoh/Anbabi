"use client";

import { useRef } from "react";
import type { ReactNode } from "react";

/** A button in the cycle card that opens its content in a pop-up window. */
export function CycleDialog({
  label,
  trigger,
  className,
  children,
}: {
  /** Names the window for screen readers. */
  label: string;
  trigger: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const close = () => dialogRef.current?.close();

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => dialogRef.current?.showModal()}
        className={className}
      >
        {trigger}
      </button>

      <dialog
        ref={dialogRef}
        aria-label={label}
        className="circle-dialog font-normal"
        onClick={(event) => {
          // Clicking outside the card closes it.
          if (
            event.target === dialogRef.current ||
            event.target === bodyRef.current
          )
            close();
        }}
      >
        <div ref={bodyRef} className="circle-dialog-body">
          <div className="circle-dialog-card overflow-hidden">
            <button
              type="button"
              aria-label="Close"
              onClick={close}
              className="bg-paper hover:bg-peach focus-visible:outline-brand-orange absolute top-3 right-3 z-10 inline-flex size-11 cursor-pointer items-center justify-center rounded-full focus-visible:outline-2"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                className="size-4"
              >
                <path
                  d="m6 6 12 12M18 6 6 18"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </svg>
            </button>
            {children}
          </div>
        </div>
      </dialog>
    </>
  );
}
