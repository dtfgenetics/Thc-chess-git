"use client";

import { SessionContext } from "@/context/session";
import { login, logout, register, setGuestSession } from "@/lib/auth";
import Image from "next/image";
import Link from "next/link";
import type { FormEvent } from "react";
import { useContext, useEffect, useRef, useState } from "react";

import { IconSettings2, IconUserCircle } from "@tabler/icons-react";
import Guest from "./Guest";
import Login from "./Login";
import Register from "./Register";

export default function AuthModal() {
  const session = useContext(SessionContext);
  const [activeTab, setActiveTab] = useState<"guest" | "login" | "register">("guest");
  const [serverMessage, setServerMessage] = useState<string | null>(null);
  const [buttonLoading, setButtonLoading] = useState(false);
  const modalToggleRef = useRef<HTMLInputElement>(null);

  async function clickLogout() {
    if (serverMessage) {
      setServerMessage(null);
    }
    setActiveTab("login");
    await logout();
    session?.setUser(null);
  }

  async function submitAuth(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (serverMessage) {
      setServerMessage(null);
    }

    const target = e.target as HTMLFormElement;
    if (activeTab === "guest") {
      const guestName = target.elements.namedItem("guestName") as HTMLInputElement;
      if (!guestName || !guestName.value) return;

      setButtonLoading(true);
      const user = await setGuestSession(guestName.value);
      if (typeof user === "string") {
        setServerMessage(user);
      } else if (user?.id) {
        session?.setUser(user);
        guestName.value = "";
        if (modalToggleRef.current?.checked) {
          modalToggleRef.current.checked = false;
        }
      }
    } else if (activeTab === "login") {
      const loginName = target.elements.namedItem("loginName") as HTMLInputElement;
      const loginPassword = target.elements.namedItem("loginPassword") as HTMLInputElement;
      if (!loginName || !loginName.value || !loginPassword || !loginPassword.value) return;

      setButtonLoading(true);
      const user = await login(loginName.value, loginPassword.value);
      if (typeof user === "string") {
        setServerMessage(user);
      } else if (user?.id) {
        session?.setUser(user);
        if (modalToggleRef.current?.checked) {
          modalToggleRef.current.checked = false;
        }
      }
    } else if (activeTab === "register") {
      const registerName = target.elements.namedItem("registerName") as HTMLInputElement;
      const registerEmail = target.elements.namedItem("registerEmail") as HTMLInputElement;
      const registerPassword = target.elements.namedItem("registerPassword") as HTMLInputElement;
      if (!registerName || !registerName.value || !registerPassword || !registerPassword.value) {
        return;
      }

      setButtonLoading(true);
      const user = await register(
        registerName.value,
        registerPassword.value,
        registerEmail.value || undefined
      );

      if (typeof user === "string") {
        setServerMessage(user);
      } else if (user?.id) {
        session?.setUser(user);
        if (modalToggleRef.current?.checked) {
          modalToggleRef.current.checked = false;
        }
      }
    }
    setButtonLoading(false);
  }

  useEffect(() => {
    setServerMessage(null);
  }, [activeTab]);

  return (
    <>
      <input type="checkbox" id="auth-modal" className="modal-toggle" ref={modalToggleRef} />

      <label htmlFor="auth-modal" className="modal cursor-pointer">
        <label className="modal-box border-base-300 bg-base-200 relative flex max-w-md cursor-default flex-col gap-4 border p-5 shadow-2xl">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Image
                src="/kush-kings-mark.svg"
                alt=""
                width={32}
                height={32}
                unoptimized
                className="h-8 w-8 rounded-lg"
              />
              <span className="text-base font-black tracking-tight">Kush Kings Account</span>
            </div>
            <label
              htmlFor="auth-modal"
              aria-label="Close account modal"
              className="btn btn-ghost btn-sm btn-circle"
            >
              ✕
            </label>
          </div>

          {session?.user?.id && typeof session.user.id === "number" ? (
            <div className="flex flex-col gap-2">
              <div className="flex w-full items-center justify-between gap-2">
                <div>
                  Grower profile: <b>{session.user.name}</b>
                </div>
                <button type="button" className="link text-sm" onClick={clickLogout}>
                  Leave Room
                </button>
              </div>
              <div className="flex w-full flex-col gap-1">
                <Link
                  className="btn btn-ghost justify-start gap-2 normal-case"
                  href={`/user/${session.user.name}`}
                  onClick={() => {
                    if (modalToggleRef.current) modalToggleRef.current.checked = false;
                  }}
                >
                  <IconUserCircle /> View grower profile
                </Link>
                <Link
                  className="btn btn-ghost justify-start gap-2 normal-case"
                  href="/settings"
                  onClick={() => {
                    if (modalToggleRef.current) modalToggleRef.current.checked = false;
                  }}
                >
                  <IconSettings2 /> Grower settings
                </Link>
              </div>

              <div className="modal-action mt-2">
                <label htmlFor="auth-modal" className="btn btn-sm normal-case">
                  Close
                </label>
              </div>
            </div>
          ) : (
            <>
              <div
                role="tablist"
                aria-label="Account mode"
                className="bg-base-300 grid w-full grid-cols-3 flex-nowrap gap-1 rounded-xl p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "guest"}
                  onClick={() => setActiveTab("guest")}
                  className={
                    "btn btn-sm h-9 whitespace-nowrap rounded-lg border-0 text-xs font-bold normal-case" +
                    (activeTab === "guest"
                      ? " btn-primary shadow-sm"
                      : " btn-ghost text-base-content/75 hover:text-base-content")
                  }
                >
                  Guest
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "login"}
                  onClick={() => setActiveTab("login")}
                  className={
                    "btn btn-sm h-9 whitespace-nowrap rounded-lg border-0 text-xs font-bold normal-case" +
                    (activeTab === "login"
                      ? " btn-primary shadow-sm"
                      : " btn-ghost text-base-content/75 hover:text-base-content")
                  }
                >
                  Sign In
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "register"}
                  onClick={() => setActiveTab("register")}
                  className={
                    "btn btn-sm h-9 whitespace-nowrap rounded-lg border-0 text-xs font-bold normal-case" +
                    (activeTab === "register"
                      ? " btn-primary shadow-sm"
                      : " btn-ghost text-base-content/75 hover:text-base-content")
                  }
                >
                  New Grower
                </button>
              </div>

              <form className="flex flex-col gap-1 px-0.5" onSubmit={submitAuth}>
                {activeTab === "guest" && (
                  <Guest currentName={session?.user?.name || "unknown grower"} />
                )}
                {activeTab === "login" && <Login />}
                {activeTab === "register" && <Register />}

                {serverMessage && (
                  <div className="text-error mt-2 text-sm" role="alert">
                    {serverMessage}
                  </div>
                )}
                <div className="modal-action mt-4 items-center justify-end gap-2">
                  <label htmlFor="auth-modal" className="btn btn-ghost btn-sm normal-case">
                    Close
                  </label>
                  <button
                    className={
                      "btn btn-primary btn-sm px-5 font-bold normal-case" +
                      (buttonLoading ? " loading" : "")
                    }
                    type="submit"
                  >
                    {activeTab === "guest" && "Enter Grow Room"}
                    {activeTab === "login" && "Enter Match Hub"}
                    {activeTab === "register" && "Create Grower"}
                  </button>
                </div>
              </form>
            </>
          )}
        </label>
      </label>
    </>
  );
}
