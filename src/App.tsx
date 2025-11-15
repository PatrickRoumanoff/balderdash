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
    completed: false,
    countdown: 120
  };
}

export function App({ url }: { url: AutomergeUrl }) {
  const [game, changeDoc] = useDocument<Game>(url)
  const repo = useRepo()

  const round = game?.rounds[game?.rounds.length - 1];
  const isDrawer = round?.drawer === repo.peerId;

  const startRound = () => {
    console.log("Starting round")
    changeDoc((game: Game) => {
      console.log("Starting new round - changing state to GUESSING");
      game.state = StateEnum.GUESSING;
      const lastRound = game.rounds[game.rounds.length - 1];
      if (lastRound) {
        lastRound.completed = true;
      }
      const drawerMap = game.players.map(({ id }) => id).reduce((acc, id) => {
        acc[id] = game.rounds.filter(r => r.drawer === id).length;
        return acc
      }, {} as Record<string, number>);
      const nextDrawerId = Object.entries(drawerMap).sort(([, a], [, b]) => a - b)[0][0];
      game.rounds.push(newRound(nextDrawerId));
    })
  }

  const backToRound = () => {
    console.log("Returning to round")
    changeDoc((game: Game) => {
      console.log("Returning to round - changing state to GUESSING");
      game.state = StateEnum.GUESSING;
    })
  }

  const startVoting = () => {
    console.log("Starting voting")
    changeDoc((game: Game) => {
      console.log("Starting voting phase - changing state to VOTING");
      game.state = StateEnum.VOTING;
      const round = game.rounds[game.rounds.length - 1];
      createShuffle(round);
    })
  }

  const startScoring = () => {
    console.log("Starting scoring")
    changeDoc((game: Game) => {
      console.log("Starting scoring phase - changing state to SCORING");
      game.state = StateEnum.SCORING;
      const round = game.rounds[game.rounds.length - 1];
      round.scores = Object.fromEntries(new Map(game.players.map(({ id }) => {
        const isDrawer = id === round.drawer;
        const votesReceived = Object.values(round.votes).filter(votedPlayer => votedPlayer == id).length;
        let score = 0;

        if (isDrawer) {
          // Drawer gets 3 points if no one finds their answer, 0 if someone does
          score = votesReceived === 0 ? 3 : 0;
        } else {
          // Non-drawers get:
          // +1 point for each vote they receive
          score = votesReceived;
          // +2 point if they correctly voted for the drawer's answer
          if (round.votes[id] === round.drawer) {
            score += 2;
          }
        }

        return [id, score];
      })))

      // Update total game scores
      game.players.forEach(({ id }) =>
        game.scores[id] = game.rounds.reduce((acc, round) => acc + (round.scores[id] ?? 0), 0));
    });
  }

  const changeCategory = function (category: string) {
    changeDoc((game: Game) => {
      console.log("Updating round category:", category);
      const round = game.rounds[game.rounds.length - 1];
      round.category = category;
    });
  }

  const changeContent = function (content: string) {
    changeDoc((game: Game) => {
      console.log("Updating round content:", content);
      const round = game.rounds[game.rounds.length - 1];
      round.content = content;
    });
  }

  const changeGuess = function (guess: { answer: string, submitted: boolean }) {
    changeDoc((game: Game) => {
      console.log("Player submitting guess:", repo.peerId, guess);
      const round = game.rounds[game.rounds.length - 1];
      round.guesses[repo.peerId] = guess;
    });
  }

  const onVote = (voter: string) => {
    return (player: string) => {
      changeDoc((game: Game) => {
        console.log("Player voting:", voter, "voted for", player);
        const round = game.rounds[game.rounds.length - 1];
        round.votes[voter] = player;
      });
    }
  }

  const updateCountdown = function (countdown: number) {
    changeDoc((game: Game) => {
      console.log("Updating countdown:", countdown);
      const round = game.rounds[game.rounds.length - 1];
      if (round) {
        round.countdown = countdown;
      }
    });
  }

  const savePartialGuess = function (playerId: string, answer: string) {
    changeDoc((game: Game) => {
      console.log("Saving partial guess for player:", playerId);
      const round = game.rounds[game.rounds.length - 1];
      if (round) {
        round.guesses[playerId] = { answer, submitted: false };
      }
    });
  }

  const autoSubmitAndVote = function () {
    changeDoc((game: Game) => {
      console.log("Auto-submitting answers and starting voting");
      const round = game.rounds[game.rounds.length - 1];
      if (round) {
        // Set submitted: true for all existing guesses
        Object.keys(round.guesses).forEach(playerId => {
          if (round.guesses[playerId]) {
            round.guesses[playerId].submitted = true;
          }
        });
        // Add empty answers for players who haven't started
        game.players.forEach(player => {
          if (!round.guesses[player.id]) {
            round.guesses[player.id] = { answer: "(No answer provided)", submitted: true };
          }
        });
      }
    });
    // Start voting after auto-submitting
    setTimeout(() => startVoting(), 100);
  }

  const endRound = function () {
    changeDoc((game: Game) => {
      console.log("Ending round and returning to lobby");
      const round = game.rounds[game.rounds.length - 1];
      if (round) {
        round.completed = true;
      }
      game.state = StateEnum.LOBBY;
    });
  }

  const startNewRound = function () {
    console.log("Starting new round after drawer left");
    startRound();
  }

  const createShuffle = (round: Round) => {
    round.indices = Array
      .from({ length: Object.values(round.guesses).length }, (_, i) => i)
      .sort(() => Math.random() - 0.5);
  }

  if (!game) return (
    <div>Loading...</div>
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
      <div className="min-h-screen sm:min-h-0 sm:py-8 sm:px-6 lg:px-8">
        <div className="h-full sm:max-w-4xl sm:mx-auto">
          <div className="min-h-screen sm:min-h-0 bg-white sm:rounded-2xl sm:shadow-xl overflow-hidden">
            <header className="p-6 bg-gradient-to-r from-blue-600 to-purple-600">
              <h1 className="text-3xl font-bold text-center text-white">
                Boulderdash
              </h1>
              <p className="mt-2 text-center text-blue-100">
                {game.name} - {game.players.length} Players - {game.rounds.filter(({ completed }) => completed).length} Rounds Played
              </p>
            </header>

            <main className="p-4 sm:p-6 space-y-6">
              {(game.state === StateEnum.LOBBY) && (
                <div className="space-y-4">
                  <Lobby peerId={repo.peerId} game={game} changeDoc={changeDoc} />
                  <div className="flex flex-row justify-evenly items-center">
                      <button
                        onClick={startRound}
                        className="w-full sm:w-auto px-6 py-3 text-lg"
                      >
                        New Round
                      </button>
                    {!game.rounds.at(-1)?.completed && (
                        <button
                          onClick={backToRound}
                          className="w-full sm:w-auto px-6 py-3 text-lg"
                        >
                          Back To Round
                        </button>
                    )}
                  </div>
                </div>
              )}
              {(round && game.state === StateEnum.GUESSING) && (
                <Guess
                  id={repo.peerId}
                  players={game.players}
                  round={round}
                  changeGuess={changeGuess}
                  changeCategory={changeCategory}
                  changeContent={changeContent}
                  onStartVoting={isDrawer ? startVoting : undefined}
                  updateCountdown={updateCountdown}
                  savePartialGuess={savePartialGuess}
                  autoSubmitAndVote={autoSubmitAndVote}
                  endRound={endRound}
                  startNewRound={startNewRound}
                />
              )}

              {(round && game.state === StateEnum.VOTING) && (
                <div className="space-y-4">
                  <Voting
                    id={repo.peerId}
                    players={game.players}
                    round={round}
                    onVote={onVote(repo.peerId)}
                  />
                  {isDrawer && (
                    <div className="flex flex-col items-center space-y-2">
                      {(() => {
                        const nonDrawers = game.players.filter(p => p.id !== round.drawer);
                        const allVoted = nonDrawers.every(p => round.votes[p.id]);
                        const remainingCount = nonDrawers.filter(p => !round.votes[p.id]).length;

                        return (
                          <>
                            <button
                              onClick={startScoring}
                              disabled={!allVoted}
                              className="disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              End Voting
                            </button>
                            {!allVoted && (
                              <span className="text-sm text-gray-500">
                                Waiting for {remainingCount} player{remainingCount !== 1 ? 's' : ''} to vote...
                              </span>
                            )}
                          </>
                        );
                      })()}
                    </div>
                  )}
                </div>
              )}

              {(round && game.state === StateEnum.SCORING) && (
                <div className="space-y-4">
                  <Scoring
                    id={repo.peerId}
                    players={game.players}
                    gameScore={game.scores}
                    round={round}
                    onScore={startScoring}
                  />
                  <div className="flex justify-center">
                    <button onClick={startRound}>Next Round</button>
                  </div>
                </div>
              )}
            </main>

            <footer className="p-4 sm:p-4 bg-gray-50 border-t border-gray-100">
              <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:justify-between">
                <div className="flex flex-wrap justify-center gap-2">
                  {game.state !== StateEnum.LOBBY && (<button
                    onClick={() => { changeDoc((game: Game) => { game.state = StateEnum.LOBBY }) }}
                  >Back to Lobby</button>)}
                </div>
                <div className="text-gray-500 text-sm">
                  Gloucester Studio
                </div>
              </div>
            </footer>
          </div>
        </div>
      </div>
    </div>
  );
}
