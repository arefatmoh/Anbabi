"use client";

import { useEffect, useState } from "react";

import { AppIcon } from "@/components/app/app-icons";

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

/**
 * Shows "Install app" only when the browser offers installation
 * (Chrome, Edge, Android). iOS users install from Safari's Share menu.
 */
export function InstallAppButton({
  className,
  labelClassName,
}: {
  className?: string;
  labelClassName?: string;
}) {
  const [promptEvent, setPromptEvent] = useState<InstallPromptEvent | null>(null);

  useEffect(() => {
    function capture(event: Event) {
      event.preventDefault();
      setPromptEvent(event as InstallPromptEvent);
    }
    function clear() {
      setPromptEvent(null);
    }
    window.addEventListener("beforeinstallprompt", capture);
    window.addEventListener("appinstalled", clear);
    return () => {
      window.removeEventListener("beforeinstallprompt", capture);
      window.removeEventListener("appinstalled", clear);
    };
  }, []);

  if (!promptEvent) return null;

  return (
    <button
      type="button"
      className={className}
      title="Install app"
      onClick={async () => {
        await promptEvent.prompt();
        await promptEvent.userChoice;
        setPromptEvent(null);
      }}
    >
      <AppIcon name="install" className="size-[1.35rem] shrink-0" />
      <span className={labelClassName}>Install app</span>
    </button>
  );
}
