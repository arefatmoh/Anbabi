"use client";

import { AppIcon } from "@/components/app/app-icons";
import { installActions, useInstall } from "@/lib/pwa/install";

/** Shows "Install app" wherever this device can still add it. */
export function InstallAppButton({
  className,
  labelClassName,
  onOpen,
}: {
  className?: string;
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
      onClick={() => {
        onOpen?.();
        void installActions.start();
      }}
    >
      <AppIcon name="install" className="size-[1.35rem] shrink-0" />
      <span className={labelClassName}>Install app</span>
    </button>
  );
}
