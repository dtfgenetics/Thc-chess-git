"use client";

import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import { useContext, useState } from "react";

import { SessionContext } from "@/context/session";
import { fetchActiveGame } from "@/lib/game";
import { parseRoomInvite } from "@/lib/roomCode";

export default function JoinGame() {
  const session = useContext(SessionContext);
  const [buttonLoading, setButtonLoading] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const router = useRouter();

  function showJoinError() {
    setNotFound(true);
    setTimeout(() => setNotFound(false), 5000);
  }

  async function submitJoinGame(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!session?.user?.id) return;

    const target = e.target as HTMLFormElement;
    const codeEl = target.elements.namedItem("joinGameCode") as HTMLInputElement;
    const code = parseRoomInvite(codeEl.value);

    if (!code) {
      showJoinError();
      return;
    }

    setButtonLoading(true);
    const game = await fetchActiveGame(code);

    if (game && game.code) {
      router.push(`/${game.code}`);
    } else {
      setButtonLoading(false);
      showJoinError();
      codeEl.value = "";
    }
  }

  return (
    <div className="flex w-full flex-col gap-2">
      <form
        className={
          "flex w-full flex-col gap-2 sm:flex-row" +
          (notFound ? " tooltip tooltip-error tooltip-open" : "")
        }
        data-tip="Invalid invite or session not found"
        onSubmit={submitJoinGame}
      >
        <input
          type="text"
          placeholder="Invite link or 6-char code"
          aria-label="Invite link or session code"
          className="input input-bordered min-w-0 flex-1 bg-base-100 text-base-content"
          name="joinGameCode"
          id="joinGameCode"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
        />
        <button
          className={
            "btn btn-secondary shrink-0 whitespace-nowrap font-bold normal-case kush-action-btn" +
            (buttonLoading ? " loading" : "") +
            (!session?.user?.id ? " kush-btn-muted" : "")
          }
          type="submit"
          disabled={buttonLoading || !session?.user?.id}
        >
          Join Session
        </button>
      </form>
      {!session?.user?.id && (
        <label htmlFor="auth-modal" className="btn btn-outline btn-xs self-start normal-case">
          Sign in or play as guest to join
        </label>
      )}
    </div>
  );
}
