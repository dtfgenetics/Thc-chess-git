"use client";

import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { useContext, useState } from "react";

import { SessionContext } from "@/context/session";
import { createGame } from "@/lib/game";

export default function CreateGame() {
  const session = useContext(SessionContext);
  const [buttonLoading, setButtonLoading] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const router = useRouter();

  async function submitCreateGame(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!session?.user?.id || buttonLoading) return;

    if (createError) {
      setCreateError(null);
    }
    setButtonLoading(true);

    const target = e.target as HTMLFormElement;
    const unlisted = target.elements.namedItem("createUnlisted") as HTMLInputElement;
    const startingSide = (target.elements.namedItem("createStartingSide") as HTMLSelectElement)
      .value;

    const result = await createGame(startingSide, unlisted.checked);

    if (typeof result === "string") {
      setCreateError(result);
      setButtonLoading(false);
    } else if (result?.code) {
      router.push(`/${result.code}`);
    } else {
      setCreateError("Unable to start a Kush Kings match.");
      setButtonLoading(false);
    }
  }

  return (
    <form className="form-control w-full gap-2.5" onSubmit={submitCreateGame}>
      <label className="label cursor-pointer gap-4 rounded-xl border border-base-content/10 bg-base-300/80 px-4 py-2.5">
        <span className="label-text font-medium">Private grower invite only</span>
        <input
          type="checkbox"
          className="checkbox checkbox-primary"
          name="createUnlisted"
          id="createUnlisted"
          disabled={buttonLoading}
        />
      </label>
      <label className="label py-0.5" htmlFor="createStartingSide">
        <span className="label-text font-medium">Choose your side</span>
      </label>
      <div className="flex w-full flex-col gap-2 sm:flex-row">
        <select
          className="select select-bordered min-w-0 flex-1 bg-base-100 text-base-content"
          name="createStartingSide"
          id="createStartingSide"
          disabled={buttonLoading}
        >
          <option value="random">Random side</option>
          <option value="white">Light side</option>
          <option value="black">Dark side</option>
        </select>
        <button
          className={
            "btn btn-primary shrink-0 whitespace-nowrap font-bold normal-case kush-action-btn" +
            (buttonLoading ? " loading" : "") +
            (!session?.user?.id ? " kush-btn-muted" : "")
          }
          type="submit"
          disabled={buttonLoading || !session?.user?.id}
        >
          Start Match
        </button>
      </div>
      {!session?.user?.id && (
        <label htmlFor="auth-modal" className="btn btn-outline btn-xs self-start normal-case">
          Sign in or play as guest to host
        </label>
      )}
      {createError && (
        <div className="text-error text-sm" role="alert" aria-live="polite">
          {createError}
        </div>
      )}
    </form>
  );
}
