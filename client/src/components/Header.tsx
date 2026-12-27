import { IconUser } from "@tabler/icons-react";
import Image from "next/image";
import Link from "next/link";
import ThemeToggle from "./ThemeToggle";

export default function Header() {
  return (
    <header className="navbar border-base-300 dark:border-neutral mx-auto w-full max-w-[1360px] justify-between gap-2 border-b-2 px-2 sm:px-4 md:px-6">
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <Link
          href="/"
          className="btn btn-ghost no-animation flex min-w-0 flex-nowrap items-center gap-2 px-1 text-lg font-black normal-case hover:bg-transparent sm:text-xl md:text-2xl"
        >
          <Image
            src="/kush-kings-mark.svg"
            alt=""
            width={36}
            height={36}
            unoptimized
            className="h-9 w-9 shrink-0 rounded-lg shadow-sm"
          />
          <span className="truncate">Kush Kings Chess</span>
        </Link>
        <span className="badge badge-sm badge-secondary hidden shrink-0 whitespace-nowrap font-bold sm:inline-flex">
          THC Chess
        </span>
      </div>
      <div className="flex shrink-0 items-center gap-1">
        <ThemeToggle />
        <label
          tabIndex={0}
          htmlFor="auth-modal"
          aria-label="Open grower profile or sign in"
          className="btn btn-ghost btn-circle avatar"
        >
          <div className="w-10 rounded-full">
            <IconUser className="m-auto block h-full" />
          </div>
        </label>
      </div>
    </header>
  );
}
