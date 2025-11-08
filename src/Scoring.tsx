import React from "react"
import { Player, Round } from "./types.js"

function voteSummary(who: string[]) {
    const count = who.length;
    if (count === 0) {
        return "no votes";
    }
    if (count === 1) {
        return `1 vote from ${who[0]}`;
    }
    return `${count} votes from ${who.join(", ")}`;
}


export function Scoring({ id, round, players, gameScore, onScore }: { id: string, round: Round, players: Player[], gameScore: { [player: string]: number }, onScore: () => void }) {
    const scores = Object.entries(round?.scores ?? {}).sort(([, a], [, b]) => b - a).map(([id, score]) => {
        const isDrawer = id === round.drawer;
        const name = players.find(p => p.id === id)?.name || id;
        return (
            <div key={id} className="mb-2 p-2 border border-neutral-300 rounded-md bg-neutral-100">
                <div>
                    {name} {isDrawer ? "(Drawer)" : ""} : Round: {score} / Game: {gameScore[id] || 0}
                </div>
            </div>
        )
    })
    return (<>
        {scores}
        <section>
            <div>
                Categorie: {round.category} / Content: {round.content}
            </div>
        </section>

        <section>
            {
                round.indices?.map((index) => {
                    const [player, guess] = Object.entries(round.guesses)[index];
                    const myVote = round.votes[id] == player;
                    const isCorrect = player === round.drawer;
                    return (
                        <div key={player}
                            className={`${myVote ? "my-guess" : "guess"} ${isCorrect ? "correct" : "incorrect"} mb-2 p-2 border border-neutral-300 rounded-md bg-neutral-100`}
                        >{players.find(p => p.id === player)?.name} said {guess}
                            <div className="text-sm text-red-600">
                                {voteSummary(Object.entries(round.votes)
                                    .filter(([, votedPlayer]) => votedPlayer === player)
                                    .map(([voterId]) => players.find(p => p.id === voterId)?.name ?? voterId)
                                    .sort())}
                            </div>
                        </div>
                    )
                })
            }
        </section>
    </>)
}


