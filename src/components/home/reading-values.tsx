type ValueKind = "reading" | "sharing" | "connecting";

// Details use the same white as the outlines on the orange band.
const INK = "currentColor";

/**
 * Hand-drawn value icons traced from the brand doodles (open book, two speech
 * bubbles, two friends), drawn entirely in white on the orange band.
 */
function ValueDoodle({ kind }: { kind: ValueKind }) {
  const common = {
    fill: "none",
    "aria-hidden": true,
    className: "pointer-events-none mx-auto h-16 w-auto text-white",
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  if (kind === "reading") {
    return (
      <svg viewBox="735 680 465 340" {...common}>
        <path
          d="M757 745C820 762 890 772 940 775C985 773 1010 755 1045 738C1090 717 1130 707 1173 700L1176 983C1060 960 940 960 810 996C812 900 790 820 757 745Z"
          stroke="currentColor"
          strokeWidth="17"
        />
        <path d="M962 778C972 840 978 900 978 940" stroke="currentColor" strokeWidth="17" />
        <path d="M860 820l45 6M848 906l89-14M1017 814l43-8M1050 865h72M1027 927h30" stroke={INK} strokeWidth="19" />
      </svg>
    );
  }

  if (kind === "sharing") {
    return (
      <svg viewBox="640 690 290 345" {...common}>
        <path
          d="M712 728L850 710C872 707 880 712 880 730L883 815C886 835 875 848 858 849C820 852 795 853 775 857C735 865 712 890 688 908C675 918 662 920 665 905C668 880 667 840 662 785C660 765 680 732 712 728Z"
          stroke="currentColor"
          strokeWidth="17"
        />
        <path
          d="M800 885L875 900C895 904 905 920 904 932C900 955 898 980 895 1008C893 1015 887 1015 882 1009C870 994 855 977 835 970C820 965 805 965 790 962C780 960 778 952 780 945C782 930 784 910 786 893C788 884 792 883 800 885Z"
          stroke={INK}
          strokeWidth="17"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="525 660 515 415" {...common}>
      <g stroke="currentColor" strokeWidth="19">
        <path d="M600 683C680 700 745 730 765 760C785 795 790 830 775 860C755 897 715 920 670 920C620 918 575 905 555 870C540 840 545 790 572 748" />
        <path d="M897 846C850 864 810 905 805 960C800 1010 845 1052 905 1055C960 1057 1005 1025 1015 985C1025 940 1000 905 965 877" />
      </g>
      <g fill={INK}>
        <circle cx="620" cy="777" r="10" />
        <circle cx="699" cy="795" r="10" />
        <circle cx="867" cy="951" r="10" />
        <circle cx="898" cy="938" r="10" />
      </g>
      <path d="M599 845C612 875 645 880 665 862M897 996C920 1008 948 1000 958 968" stroke={INK} strokeWidth="19" />
    </svg>
  );
}

const values: readonly { kind: ValueKind; description: string }[] = [
  {
    kind: "reading",
    description: "Read to discover yourself, challenge your thinking, and open new worlds.",
  },
  {
    kind: "sharing",
    description: "Bring your questions and ideas into conversations that help everyone grow.",
  },
  {
    kind: "connecting",
    description: "Find your circle through books, shared curiosity, and a love of learning.",
  },
];

export function ReadingValues() {
  return (
    <ul className="reading-values bg-brand-orange grid gap-9 rounded-2xl px-6 py-9 text-white shadow-[0_10px_30px_rgb(249_115_22/25%)] md:grid-cols-3 md:gap-10 md:px-8 md:py-10" aria-label="Reading, sharing, and connecting">
      {values.map(({ kind, description }) => (
        <li key={kind} className="text-center">
          <ValueDoodle kind={kind} />
          <h2 className="font-display mt-2 text-xl font-semibold tracking-[0.08em] lg:text-2xl">{kind}</h2>
          <p className="mx-auto mt-3 max-w-xs text-sm leading-7 text-white/92 lg:text-base">
            {description}
          </p>
        </li>
      ))}
    </ul>
  );
}
