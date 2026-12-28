import { IconBrandGithub } from "@tabler/icons-react";

export default function Footer() {
  return (
    <footer className="border-base-300 dark:border-neutral text-base-content mx-auto mt-6 flex w-full max-w-[1360px] flex-col items-center justify-between gap-3 border-t-2 px-4 py-5 text-center sm:flex-row sm:text-left md:px-6">
      <div className="text-sm opacity-85">
        <p>
          &copy; 2026{" "}
          <a
            href="https://dtfseeds.com"
            target="_blank"
            rel="noopener noreferrer"
            className="link-hover font-semibold"
          >
            DTF Seeds
          </a>{" "}
          / THC - Teaching Healthy Cultivation
        </p>
      </div>
      <div className="shrink-0">
        <a
          href="https://github.com/dtfgenetics/Thc-chess-git"
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-ghost btn-sm gap-1.5 normal-case"
        >
          <IconBrandGithub className="inline-block" size={16} />
          Project Repo
        </a>
      </div>
    </footer>
  );
}
