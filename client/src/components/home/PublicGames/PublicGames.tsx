import Image from "next/image";
import { fetchPublicGames } from "@/lib/game";
import JoinButton from "./JoinButton";
import RefreshButton from "./RefreshButton";

export default async function PublicGames() {
  const games = await fetchPublicGames();

  return (
    <div className="flex h-full w-full flex-col gap-3">
      <div className="kush-section-heading">
        <div>
          <p>OPEN BOARDS</p>
          <h2>Public Matches</h2>
        </div>
        <div className="flex items-center gap-2">
          <span className="kush-live-pill">
            {games && games.length > 0 ? `${games.length} live` : "Live rooms"}
          </span>
          <RefreshButton />
        </div>
      </div>

      {games && games.length > 0 ? (
        <div className="bg-base-100/50 border border-base-content/10 max-h-96 w-full overflow-x-auto overflow-y-auto rounded-xl">
          <table className="table-compact lg:table-normal table-zebra table w-full rounded-none">
            <thead>
              <tr>
                <th>Grower</th>
                <th>Challenger</th>
                <th className="w-28 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {games.map((game) => (
                <tr key={game.code} className="group">
                  <td className={typeof game.host?.id === "number" ? "font-semibold text-primary" : ""}>
                    {game.host?.name}
                  </td>
                  <td
                    className={
                      typeof (game.host?.id === game.white?.id
                        ? game.black?.id
                        : game.white?.id) === "number"
                        ? "font-semibold text-primary"
                        : "opacity-75"
                    }
                  >
                    {(game.host?.id === game.white?.id ? game.black?.name : game.white?.name) ||
                      "Open seat"}
                  </td>
                  <td className="text-right">
                    <JoinButton code={game.code as string} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-base-content/20 bg-base-100/40 px-5 py-12 text-center">
          <Image
            src="/kush-pieces/light-king.svg"
            alt=""
            width={56}
            height={56}
            unoptimized
            className="h-14 w-14 opacity-90 drop-shadow-md"
          />
          <div>
            <p className="text-base font-bold">No public matches open right now</p>
            <p className="mt-1 max-w-sm text-sm opacity-75">
              Start a fresh board in Create Match to open a room, or enter an invite code to join a
              grower in progress.
            </p>
          </div>
          <div className="mt-1 flex flex-wrap items-center justify-center gap-2 text-xs opacity-70">
            <span className="badge badge-outline badge-sm">Light vs Dark</span>
            <span className="badge badge-outline badge-sm">Spectators welcome</span>
            <span className="badge badge-outline badge-sm">Instant replay</span>
          </div>
        </div>
      )}
    </div>
  );
}
