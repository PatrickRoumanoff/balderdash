import React from "react"
import { Round } from "./types.js"

export function Reading({ id, round, }: {
    id: string, round: Round,
}) {
    // Shuffle guesses
    const shuffledGuesses = [...Object.values(round.guesses)]
      .sort(() => Math.random() - 0.5);

    return (<>
        <section>
            <br />
            Categorie: {round.category}
            <br />
            Content: {round.content}
        </section>

        <section>
            {
                shuffledGuesses.map(guess => (
                    <div className="guess mb-2 p-2 border border-neutral-300 rounded-md bg-neutral-100">
                        {guess}
                    </div>
                ))
            }
        </section>
    </>)
}


