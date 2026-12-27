"use client";

import { AppIcon } from "@/components/app/app-icons";
import { installActions, useInstall } from "@/lib/pwa/install";

/** Shows "Install app" until the app is installed or already open. */
export function InstallAppButton({
  className,
  label = "Install app",
  labelClassName,
  onOpen,
}: {
  className?: string;
  label?: string;
  labelClassName?: string;
  onOpen?: () => void;
}) {
  const { way } = useInstall();
  if (!way) return null;

  return (
    <button
      type="button"
      className={className}
      title="Install app"
      aria-label="Install app"
      onClick={() => {
        onOpen?.();
        void installActions.start();
      }}
    >
      <AppIcon name="install" className="size-[1.35rem] shrink-0" />
      <span className={labelClassName}>{label}</span>
    </button>
  );
}
