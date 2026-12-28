"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

export default function JoinButton({ code }: { code: string }) {
  const router = useRouter();
  const [isLoading, startTransition] = useTransition();

  function handleJoin() {
    startTransition(() => {
      router.push(`/${code}`);
    });
  }

  return (
    <button
      className={
        "btn btn-secondary btn-sm whitespace-nowrap font-bold normal-case" +
        (isLoading ? " btn-disabled" : "")
      }
      onClick={handleJoin}
    >
      Join
    </button>
  );
}
