import Link from "next/link";
import Clock from "@/components/Clock";
import InstallButton from "@/components/InstallButton";
import Logo from "@/components/Logo";
import { site } from "@/data/site";

/** Top bar on every page: wordmark home link, optional back link, IST clock. */
export default function SiteHeader({ back }: { back?: { href: string; label: string } }) {
  return (
    <header className="relative z-20 flex items-center justify-between gap-3 px-4 pt-4 sm:px-6 sm:pt-5">
      <div className="flex min-w-0 items-center gap-2">
        <Link
          href="/"
          aria-label={`${site.name} home`}
          className="mr-2 inline-flex items-center rounded-lg px-1 py-1 transition-opacity duration-200 hover:opacity-80"
        >
          <Logo />
        </Link>
        {back && (
          <Link
            href={back.href}
            className="glass-chip inline-flex max-w-[9.5rem] items-center rounded-lg px-3 py-2 text-[14px] text-white/75 sm:max-w-none transition-colors hover:bg-white/10 hover:text-white"
          >
            <span className="truncate">{back.label}</span>
          </Link>
        )}
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <InstallButton />
        <Clock />
      </div>
    </header>
  );
}
