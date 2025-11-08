import React from "react"
import { Player, Round } from "./types.js"

export function Voting({ id, players, round, onVote }: { id: string, players: Player[], round: Round, onVote: (player: string) => void }) {
    const isDrawer = id === round.drawer;
    return (<>
        <section>
            <div>
                Categorie: {round.category}
            </div>
            <div>
                Content: {round.content}
            </div>
        </section>
        <section>
            {(isDrawer) ?
                <div>You are the drawer for this round and cannot vote.</div> :
                round.indices?.map((index) => {
                    const player = Object.keys(round.guesses)[index];
                    const guess = round.guesses[player];
                    const myVote = round.votes[id] == player;
                    return (
                        <div key={player}
                            className={`${myVote ? "my-guess" : "guess"} mb-2 p-2 border border-neutral-300 rounded-md bg-neutral-100`}
                            onClick={
                                () => onVote(player)
                            }>
                            {guess}
                            <div className="text-sm text-red-600">
                                {Object.entries(round.votes)
                                    .filter(([voter, votedPlayer]) => votedPlayer === player)
                                    .length} votes from &nbsp;
                                {Object.entries(round.votes)
                                    .filter(([voter, votedPlayer]) => votedPlayer === player)
                                    .map(([voterId]) => players.find(p => p.id === voterId)?.name || voterId)
                                    .sort()
                                    .join(", ")}
                            </div>
                        </div>
                    )
                })}
        </section>
    </>)
}


