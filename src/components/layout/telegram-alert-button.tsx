import { siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";

export function TelegramAlertButton({ className }: { className?: string }) {
  return (
    <a
      href={siteConfig.telegramUrl}
      target="_blank"
      rel="noreferrer"
      aria-label="Join the Read & Revive Telegram community"
      title="Join us on Telegram"
      className={cn("telegram-alert", className)}
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" className="telegram-alert-icon">
        <path
          fill="currentColor"
          d="M21.4 4.3 18.3 19c-.2 1-.8 1.3-1.7.8l-4.6-3.4-2.2 2.1c-.3.3-.5.5-1 .5l.3-4.7 8.6-7.8c.4-.3-.1-.5-.6-.2L6.5 13 2 11.6c-1-.3-1-1 .2-1.5l17.6-6.8c.8-.3 1.5.2 1.6 1Z"
        />
      </svg>
    </a>
  );
}
