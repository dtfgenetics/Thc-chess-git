"use client";

import { SITE_URL } from "@/config";
import CapturedPieces from "@/components/game/CapturedPieces";
import ThreeChessBoard from "@/components/game/ThreeChessBoard";
import { KUSH_BOARD_THEME, KUSH_PIECE_ASSETS } from "@/kushTheme";
import type { CustomSquares } from "@/types";
import { Game } from "@chessu/types";
import {
  IconChevronLeft,
  IconChevronRight,
  IconCopy,
  IconPlayerSkipBack,
  IconPlayerSkipForward,
  IconRotateClockwise2
} from "@tabler/icons-react";
import type { Square } from "chess.js";
import { Chess } from "chess.js";
import { useEffect, useReducer, useRef, useState } from "react";
import { Chessboard } from "react-chessboard";

export default function ArchivedGame({ game }: { game: Game }) {
  const [boardWidth, setBoardWidth] = useState(480);
  const [boardMode, setBoardMode] = useState<"3d" | "2d">("3d");
  const moveListRef = useRef<HTMLDivElement>(null);
  const [navFen, setNavFen] = useState<string | null>(null);
  const [navIndex, setNavIndex] = useState<number | null>(null);
  const [flipBoard, setFlipBoard] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [showPgn, setShowPgn] = useState(true);
  const actualGame = new Chess();
  actualGame.loadPgn(game.pgn as string);
  const archiveUrl = `${SITE_URL.replace(/\/$/, "")}/archive/${game.id}`;
  const displayArchiveUrl = archiveUrl.replace(/^https?:\/\//, "");

  const customPieces = Object.fromEntries(
    Object.entries(KUSH_PIECE_ASSETS).map(([piece, imageUrl]) => [
      piece,
      ({ squareWidth }: { squareWidth: number }) => (
        <div
          aria-label={piece}
          className="kush-piece"
          role="img"
          style={{
            width: squareWidth,
            height: squareWidth,
            backgroundImage: `url(${imageUrl})`,
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
            backgroundSize: "contain"
          }}
        />
      )
    ])
  );

  const [customSquares, updateCustomSquares] = useReducer(
    (squares: CustomSquares, action: Partial<CustomSquares>) => {
      return { ...squares, ...action };
    },
    {
      options: {},
      lastMove: {},
      rightClicked: {},
      check: {}
    }
  );

  function handleResize() {
    if (window.innerWidth >= 1920) {
      setBoardWidth(580);
    } else if (window.innerWidth >= 1536) {
      setBoardWidth(540);
    } else if (window.innerWidth >= 768) {
      setBoardWidth(480);
    } else {
      setBoardWidth(Math.min(350, Math.max(240, window.innerWidth - 24)));
    }
  }

  // auto scroll for moves
  useEffect(() => {
    const activeMoveEl = document.getElementById("activeNavMove");
    const moveList = moveListRef.current;
    if (!activeMoveEl || !moveList) return;
    moveList.scrollTop = activeMoveEl.offsetTop;
  });

  useEffect(() => {
    handleResize();
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  function copyLink() {
    const text = archiveUrl;
    if ("clipboard" in navigator) {
      navigator.clipboard.writeText(text);
    } else {
      document.execCommand("copy", true, text);
    }
    setCopiedLink(true);
    setTimeout(() => {
      setCopiedLink(false);
    }, 5000);
  }

  function onSquareRightClick(square: Square) {
    const colour = KUSH_BOARD_THEME.rightClickMarker;
    updateCustomSquares({
      rightClicked: {
        ...customSquares.rightClicked,
        [square]:
          customSquares.rightClicked[square] &&
          customSquares.rightClicked[square]?.backgroundColor === colour
            ? undefined
            : { backgroundColor: colour }
      }
    });
  }

  function getMoveListHtml() {
    const history = actualGame.history({ verbose: true });
    const movePairs = history
      .slice(history.length / 2)
      .map((_, i) => history.slice((i *= 2), i + 2));

    return movePairs.map((moves, i) => {
      return (
        <tr className="flex w-full items-center gap-1" key={i + 1}>
          <td className="">{i + 1}.</td>
          <td
            className={
              "btn btn-ghost btn-xs h-full w-2/5 font-normal normal-case" +
              ((history.indexOf(moves[0]) === history.length - 1 && navIndex === null) ||
              navIndex === history.indexOf(moves[0])
                ? " btn-active pointer-events-none rounded-none"
                : "")
            }
            id={
              (history.indexOf(moves[0]) === history.length - 1 && navIndex === null) ||
              navIndex === history.indexOf(moves[0])
                ? "activeNavMove"
                : ""
            }
            onClick={() => navigateMove(history.indexOf(moves[0]))}
          >
            {moves[0].san}
          </td>
          {moves[1] && (
            <td
              className={
                "btn btn-ghost btn-xs h-full w-2/5 font-normal normal-case" +
                ((history.indexOf(moves[1]) === history.length - 1 && navIndex === null) ||
                navIndex === history.indexOf(moves[1])
                  ? " btn-active pointer-events-none rounded-none"
                  : "")
              }
              id={
                (history.indexOf(moves[1]) === history.length - 1 && navIndex === null) ||
                navIndex === history.indexOf(moves[1])
                  ? "activeNavMove"
                  : ""
              }
              onClick={() => navigateMove(history.indexOf(moves[1]))}
            >
              {moves[1].san}
            </td>
          )}
        </tr>
      );
    });
  }

  function navigateMove(index: number | null | "prev") {
    const history = actualGame.history({ verbose: true });

    if (index === null || (index !== "prev" && index >= history.length - 1) || !history.length) {
      // last move
      setNavIndex(null);
      setNavFen(null);
      return;
    }

    if (index === "prev") {
      index = history.length - 2;
    } else if (index < 0) {
      index = 0;
    }

    setNavIndex(index);
    setNavFen(history[index].after);
  }

  function getNavMoveSquares() {
    const history = actualGame.history({ verbose: true });

    if (!history.length) return;
    const index = navIndex ?? history.length - 1;

    return {
      [history[index].from]: { background: KUSH_BOARD_THEME.moveHighlight },
      [history[index].to]: { background: KUSH_BOARD_THEME.moveHighlight }
    };
  }

  function getPlayerHtml(side: "top" | "bottom") {
    const blackHtml = (
      <div className="flex w-full flex-col justify-center">
        <a
          className={
            "font-bold" +
            (typeof game.black?.id === "number" ? " text-primary link-hover" : " cursor-default")
          }
          href={typeof game.black?.id === "number" ? `/user/${game.black?.name}` : undefined}
          target="_blank"
          rel="noopener noreferrer"
        >
          {game.black?.name}
        </a>
        <span className="flex items-center gap-1 text-xs">dark side</span>
      </div>
    );
    const whiteHtml = (
      <div className="flex w-full flex-col justify-center">
        <a
          className={
            "font-bold" +
            (typeof game.white?.id === "number" ? " text-primary link-hover" : " cursor-default")
          }
          href={typeof game.white?.id === "number" ? `/user/${game.white?.name}` : undefined}
          target="_blank"
          rel="noopener noreferrer"
        >
          {game.white?.name}
        </a>
        <span className="flex items-center gap-1 text-xs">light side</span>
      </div>
    );
    if (flipBoard) {
      return side === "top" ? whiteHtml : blackHtml;
    } else {
      return side === "top" ? blackHtml : whiteHtml;
    }
  }

  return (
    <div className="flex w-full flex-wrap justify-center gap-6 px-4 py-4 lg:gap-10 2xl:gap-16">
      <div className="h-min">
        <div className="mb-2 flex items-center justify-between gap-2" style={{ width: boardWidth }}>
          <span className="text-xs opacity-70">Archived 3D replay</span>
          <div className="join">
            <button
              type="button"
              className={`btn join-item btn-xs ${boardMode === "3d" ? "btn-primary" : "btn-ghost"}`}
              aria-pressed={boardMode === "3d"}
              onClick={() => setBoardMode("3d")}
            >
              3D
            </button>
            <button
              type="button"
              className={`btn join-item btn-xs ${boardMode === "2d" ? "btn-primary" : "btn-ghost"}`}
              aria-pressed={boardMode === "2d"}
              onClick={() => setBoardMode("2d")}
            >
              2D
            </button>
          </div>
        </div>

        <div style={{ width: boardWidth, height: boardWidth }}>
          {boardMode === "3d" ? (
            <ThreeChessBoard
              fen={navFen || actualGame.fen()}
              orientation={flipBoard ? "black" : "white"}
              disabled
              lastMoveSquares={Object.keys(getNavMoveSquares() || {})}
              markerSquares={Object.keys(customSquares.rightClicked)}
              onSquareClick={() => undefined}
              onSquareRightClick={onSquareRightClick}
            />
          ) : (
            <Chessboard
              boardWidth={boardWidth}
              customDarkSquareStyle={{ backgroundColor: KUSH_BOARD_THEME.darkSquare }}
              customLightSquareStyle={{ backgroundColor: KUSH_BOARD_THEME.lightSquare }}
              customPieces={customPieces}
              position={navFen || actualGame.fen()}
              boardOrientation={flipBoard ? "black" : "white"}
              isDraggablePiece={() => false}
              onSquareClick={() => updateCustomSquares({ rightClicked: {} })}
              onSquareRightClick={onSquareRightClick}
              customSquareStyles={{
                ...getNavMoveSquares(),
                ...customSquares.rightClicked
              }}
            />
          )}
        </div>

        <CapturedPieces
          history={
            navIndex === null
              ? actualGame.history({ verbose: true })
              : actualGame.history({ verbose: true }).slice(0, navIndex + 1)
          }
        />
      </div>

      <div className="flex max-w-lg flex-1 flex-col items-center justify-center gap-4">
        <div className="mb-auto flex w-full p-2">
          <div className="flex flex-1 flex-col items-center justify-between">
            {getPlayerHtml("top")}
            <div className="my-auto flex w-full items-center">
              <button className="btn btn-sm gap-1" onClick={() => setFlipBoard(!flipBoard)}>
                <IconRotateClockwise2 size={18} />
                Flip board
              </button>
            </div>
            {getPlayerHtml("bottom")}
          </div>

          <div className="flex flex-1 flex-col gap-1">
            <div className="mb-2 flex w-full flex-col items-end gap-1">
              Archived match link:
              <div
                className={
                  "dropdown dropdown-top dropdown-end" + (copiedLink ? " dropdown-open" : "")
                }
              >
                <label
                  tabIndex={0}
                  aria-label="Copy archived match link"
                  className="badge badge-md bg-base-300 text-base-content h-8 cursor-pointer gap-1.5 px-3 font-mono text-xs hover:bg-base-200"
                  onClick={copyLink}
                >
                  <IconCopy size={16} />
                  {displayArchiveUrl}
                </label>
                <div tabIndex={0} className="dropdown-content badge badge-neutral text-xs shadow">
                  copied to clipboard
                </div>
              </div>
            </div>
            <div className="h-32 w-full overflow-y-scroll" ref={moveListRef}>
              <table className="table-compact table w-full">
                <tbody>{getMoveListHtml()}</tbody>
              </table>
            </div>
            <div className="flex w-full gap-1 pt-1">
              <button
                type="button"
                aria-label="First move"
                className={
                  "btn btn-sm flex-grow" +
                  (navIndex === 0 || actualGame.history().length <= 1 ? " btn-disabled" : "")
                }
                onClick={() => navigateMove(0)}
              >
                <IconPlayerSkipBack size={18} />
              </button>
              <button
                type="button"
                aria-label="Previous move"
                className={
                  "btn btn-sm flex-grow" +
                  (navIndex === 0 || actualGame.history().length <= 1 ? " btn-disabled" : "")
                }
                onClick={() => navigateMove(navIndex === null ? "prev" : navIndex - 1)}
              >
                <IconChevronLeft size={18} />
              </button>
              <button
                type="button"
                aria-label="Next move"
                className={
                  "btn btn-sm flex-grow" + (navIndex === null ? " btn-disabled" : "")
                }
                onClick={() => navigateMove(navIndex === null ? null : navIndex + 1)}
              >
                <IconChevronRight size={18} />
              </button>
              <button
                type="button"
                aria-label="Latest move"
                className={
                  "btn btn-sm flex-grow" + (navIndex === null ? " btn-disabled" : "")
                }
                onClick={() => navigateMove(null)}
              >
                <IconPlayerSkipForward size={18} />
              </button>
            </div>
          </div>
        </div>

        <div className="relative h-60 w-full min-w-0">
          <div className="bg-base-300 flex h-full w-full min-w-[64px] flex-col rounded-lg p-4 shadow-sm">
            {game.endReason === "resigned"
              ? `The match was won by ${game.winner} after resignation.`
              : game.endReason === "abandoned"
                ? game.winner === "draw"
                ? "The match ended in an even harvest due to abandonment."
                : `The match was won by ${game.winner} due to abandonment.`
              : game.winner === "draw"
                ? "The match ended in an even harvest."
                : `Harvest complete by checkmate (${game.winner}).`}

            <div className="mt-2 flex items-center justify-end">
              <button
                className={
                  "btn btn-sm rounded-b-none rounded-tr-none normal-case" +
                  (showPgn ? " btn-primary" : "")
                }
                onClick={() => setShowPgn(true)}
              >
                Final PGN
              </button>
              <div className="tooltip" data-tip="Current board position is shown.">
                <button
                  className={
                    "btn btn-sm rounded-b-none rounded-tl-none normal-case" +
                    (!showPgn ? " btn-primary" : "")
                  }
                  onClick={() => setShowPgn(false)}
                >
                  Final FEN
                </button>
              </div>
            </div>
            <div className="mb-2 flex justify-end">
              <a href="/" className="btn btn-primary btn-sm">
                Play Again / New Match
              </a>
            </div>
            <textarea
              className="textarea-bordered textarea h-full w-full resize-none rounded-tr-none font-mono text-xs leading-6"
              value={showPgn ? (game.pgn as string) : actualGame.fen()}
              readOnly
            ></textarea>
          </div>
        </div>
      </div>
    </div>
  );
}
