import React, { useEffect, useState } from "react"
import { useDocument, useRepo, AutomergeUrl } from "@automerge/react"

import { Game, Round, StateEnum } from "./types.js"
import { Lobby } from "./Lobby.js";
import { Guess } from "./Guess.js";
import { Voting } from "./Voting.js";
import { Scoring } from "./Scoring.js";

function newRound(drawer: string) {
  return {
    drawer,
    category: "",
    content: "",
    guesses: {},
    indices: [],
    votes: {},
    scores: {},
    completed: false
  };
}

export function App({ url }: { url: AutomergeUrl }) {
  const [game, changeDoc] = useDocument<Game>(url)
  const [round , setRound] = useState<Round | null>(null);
  const repo = useRepo()

  useEffect(() => {
    if (game) {
      console.log("setting round effect")
      console.log(JSON.stringify(game.rounds.at(-1)!!))
      setRound(game.rounds.at(-1)!!);
    }
  }, [game?.rounds]);

  const startRound = () => {
    changeDoc((game: Game) => {
      game.state = StateEnum.GUESSING;
      const lastRound = game.rounds.at(-1);
      lastRound!!.completed = true;
      const drawerMap = game.players.map(({ id }) => id).reduce((acc, id) => {
        acc[id] = game.rounds.filter(r => r.drawer === id).length;
        return acc
      }, {} as Record<string, number>);
      const nextDrawerId = Object.entries(drawerMap).sort(([, a], [, b]) => a - b)[0][0];
      game.rounds.push(newRound(nextDrawerId));
    })
  }

  const startVoting = () => {
    changeDoc((game: Game) => {
      game.state = StateEnum.VOTING;
      const round = game.rounds.at(-1)!!;
      changeShuffle(round);
    })
  }

  const startScoring = () => {
    changeDoc((game: Game) => {
      game.state = StateEnum.SCORING;
      const round = game.rounds.at(-1)!!;
      round.scores = Object.fromEntries(new Map(game.players.map(({ id }) => {
        const isDrawer = id === round.drawer;
        const vote = Object.values(round.votes).filter(votedPlayer => votedPlayer == id).length
        return [id, isDrawer ? (vote == 0 ? 2 : 0) : vote];
      })))

      game.players.forEach(({ id }) =>
        game.scores[id] = game.rounds.reduce((acc, round) => acc + (round.scores[id] ?? 0), 0));
    });
  }

  const changeCategory = function (category: string) {
    changeDoc((game: Game) => {
      const round = game.rounds.at(-1)!!;
      console.log(`${round.category} -> ${category}`)
      round.category = category;
    });
  }

  const changeContent = function (content: string) {
    changeDoc((game: Game) => {
      const round = game.rounds.at(-1)!!;
      if (!round.indices || round.indices.length === 0) {
        changeShuffle(round);
      }
      round.content = content;
    });
  }

  const changeGuess = function (guess: string) {
    changeDoc((game: Game) => {
      const round = game.rounds.at(-1)!!;
      console.log(round)
      if (!round.indices || round.indices.length === 0) {
        changeShuffle(round);
      }
      round.guesses[repo.peerId] = guess;
    });
  }

    const onVote = (voter: string) => {
    return (player: string) => {
      changeDoc((game: Game) => {
        const round = game.rounds.at(-1)!!;
        round.votes[voter] = player;
      });
    }
  }

  const changeShuffle = (round: Round) => {
    round.indices = Array
      .from({ length: Object.values(round.guesses).length }, (_, i) => i)
      .sort(() => Math.random() - 0.5);
  }

  if (!game) return (
    <div>Loading...</div>
  )

  return (
    <>
      <div className="flex h-screen pt-2 pb-96 bg-primary-50">
        <div className="m-auto w-4/5 max-w-xl border border-neutral-300 shadow-md rounded-md bg-white">
          <header className="p-4 border-b border-neutral-300 rounded-t-md text-center text-2xl font-bold bg-neutral-200">
            The Dictionnary Game
          </header>
          <section className="p-4">

            {(game.state === StateEnum.LOBBY) && (<>
              <Lobby peerId={repo.peerId} game={game} changeDoc={changeDoc} />
              <br />
              <button onClick={startRound}>➡️ Start Game</button>
            </>)}

            {(round && game.state === StateEnum.GUESSING) && (<>
              <Guess id={repo.peerId} players={game.players} round={round} changeGuess={changeGuess} changeCategory={changeCategory} changeContent={changeContent} />
            </>)}

            {(round && game.state === StateEnum.VOTING) && (<>
              <Voting id={repo.peerId} players={game.players} round={round} onVote={onVote(repo.peerId)} />
            </>)}

            {(round && game.state === StateEnum.SCORING) && (<>
              <Scoring id={repo.peerId} players={game.players} gameScore={game.scores} round={round} onScore={startScoring} />
              <button onClick={startRound}>➡️Next Round</button>
            </>)}

          </section>

          <section className="flex p-4 bg-neutral-200 rounded-b-md">
            <div className="flex-1 text-left">
              {Object.entries(StateEnum).map(([key, value]) => (
                <button
                  key={key}
                  className="px-2 py-1 border rounded bg-neutral-100 hover:bg-neutral-200 text-xs"
                  style={{ color: game.state === value ? "red" : "black" }}
                  onClick={() => {
                    switch (value) {
                      case StateEnum.LOBBY:
                        changeDoc((game: Game) => {
                          game.state = StateEnum.LOBBY;
                        }); break;
                      case StateEnum.GUESSING:
                        startRound(); break;
                      case StateEnum.VOTING:
                        startVoting(); break;
                      case StateEnum.SCORING:
                        startScoring(); break;
                    }
                  }}
                >{key[0]}</button>
              ))}
            </div>
            <div className="flex-1 text-center">
              {game.rounds.length} Rounds
            </div>
            <div className="flex-1 text-right">
              Gloucester Studio
            </div>
          </section>
        </div>
      </div>
    </>
  )
}
