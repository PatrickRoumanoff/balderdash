import React from "react"
import { Player, Round } from "./types.js"

export function Guess({ id, round, players, changeCategory, changeContent, changeGuess }: {
    id: string, round: Round,
    players: Player[],
    changeContent: (content: string) => void,
    changeCategory: (category: string) => void,
    changeGuess: (guess: string) => void,
}) {
    return (<>
        {
            (id === round.drawer) ? (
                <section>
                    Categorie: <input type="text" value={round.category} 
                    onChange={(e) => changeCategory(e.target.value)} />
                    <br/>
                    Content: <input type="text" value={round.content} 
                    onChange={(e) => changeContent(e.target.value)} />
                    <br />
                    <br />
                    You are the drawer for this round. <br />
                </section>
            ) : (
                (round.category && round.content) ?
                    <section>
                        Categorie: {round.category} / Content: {round.content} / Drawer: {players.find(p => p.id === round.drawer)?.name ?? "Unknown"}
                        <br />
                        <br />
                        Please submit your guess!
                    </section> : <>Waiting for clue</>
            )
        }
        <br />
        {(round.category && round.content) && (
            <section>
                My Definition:
                <textarea
                    value={round?.guesses[id]}
                    placeholder="Enter your guess here..."
                    onChange={(event) => {
                        const newGuess = event.target.value;
                        console.log(event.target.value);
                        changeGuess(newGuess);
                    }}
                ></textarea>
            </section>
        )}
    </>)
}


