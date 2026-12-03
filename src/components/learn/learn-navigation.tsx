import Link from "next/link";

import { Container } from "@/components/ui/container";

export const learnNav = [
  ["Discover", "/learn"],
  ["Courses", "/learn/courses"],
  ["Learning Paths", "/learn/paths"],
  ["Workshops", "/learn/workshops"],
  ["Resources", "/learn/resources"],
] as const;

export function LearnNavigation({ current }: { current: string }) {
  return (
    <nav aria-label="Learn" className="border-ink/10 bg-cream border-b">
      <Container>
        <ul className="flex flex-wrap gap-x-6 gap-y-1 py-2">
          {learnNav.map(([label, href]) => (
            <li key={href}>
              <Link
                href={href}
                aria-current={current === href ? "page" : undefined}
                className="hover:text-brand-orange-deep aria-[current=page]:text-brand-orange-deep inline-flex min-h-11 items-center text-sm font-bold aria-[current=page]:underline aria-[current=page]:underline-offset-8"
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </nav>
  );
}
