import React, { useState, useEffect } from "react"
import { Player, Round } from "./types.js"
import { Timer } from "./Timer.js"

export function Guess({ id, round, players, changeCategory, changeContent, changeGuess, onStartVoting, updateCountdown, savePartialGuess, autoSubmitAndVote, endRound, startNewRound }: {
    id: string, round: Round,
    players: Player[],
    changeContent: (content: string) => void,
    changeCategory: (category: string) => void,
    changeGuess: (guess: { answer: string, submitted: boolean }) => void,
    onStartVoting?: () => void,
    updateCountdown?: (countdown: number) => void,
    savePartialGuess: (playerId: string, answer: string) => void,
    autoSubmitAndVote?: () => void,
    endRound?: () => void,
    startNewRound?: () => void,
}) {
    const allPlayersSubmitted = round.category && round.content &&
        players.every(p => round.guesses[p.id]?.submitted);
    const defDisabled = !!(round.category && round.content);

    // Timer countdown effect (drawer only)
    useEffect(() => {
        if (id !== round.drawer || !round.category || !round.content || !updateCountdown || !autoSubmitAndVote) {
            return;
        }

        if (allPlayersSubmitted || (round.countdown !== undefined && round.countdown <= 0)) {
            return;
        }

        const timer = setInterval(() => {
            if (round.countdown !== undefined && round.countdown > 0) {
                const newCountdown = round.countdown - 1;
                updateCountdown(newCountdown);
                
                if (newCountdown === 0) {
                    autoSubmitAndVote();
                }
            }
        }, 1000);

        return () => clearInterval(timer);
    }, [id, round.drawer, round.category, round.content, round.countdown, allPlayersSubmitted, updateCountdown, autoSubmitAndVote]);

    // Visibility change effect (drawer only)
    useEffect(() => {
        if (id !== round.drawer || !endRound || !startNewRound) {
            return;
        }

        const handleVisibilityChange = () => {
            if (document.hidden) {
                if (round.category && round.content) {
                    endRound();
                } else {
                    startNewRound();
                }
            }
        };

        const handleBeforeUnload = () => {
            if (round.category && round.content) {
                endRound();
            } else {
                startNewRound();
            }
        };

        document.addEventListener('visibilitychange', handleVisibilityChange);
        window.addEventListener('beforeunload', handleBeforeUnload);

        return () => {
            document.removeEventListener('visibilitychange', handleVisibilityChange);
            window.removeEventListener('beforeunload', handleBeforeUnload);
        };
    }, [id, round.drawer, round.category, round.content, endRound, startNewRound]);

    return (
        <div className="space-y-6">
            {(id === round.drawer && !defDisabled) && (
                <div className="space-y-6">
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-blue-700">
                        You are the drawer for this round
                    </div>

                    <div className="space-y-4">
                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700">Category</label>
                            <input
                                type="text"
                                defaultValue={round.category}
                                id="category"
                                placeholder="Enter category..."
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                disabled={defDisabled}
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700">Content</label>
                            <input
                                type="text"
                                id="content"
                                defaultValue={round.content}
                                placeholder="Enter content..."
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                disabled={defDisabled}
                            />
                        </div>

                        <button
                            onClick={() => {
                                const localCategory = (document.getElementById('category') as HTMLInputElement).value;
                                const localContent = (document.getElementById('content') as HTMLInputElement).value;
                                changeCategory(localCategory);
                                changeContent(localContent);
                            }}
                            className="w-full flex items-center justify-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            disabled={defDisabled}
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                            </svg>
                            <span>Start guessing</span>
                        </button>
                    </div>
                </div>
            )}
            {(
                (round.category && round.content) ? (
                    <div className="bg-white rounded-lg border border-gray-200 p-6">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="space-y-1">
                                <div className="text-sm text-gray-500">Category</div>
                                <div className="font-medium">{round.category}</div>
                            </div>
                            <div className="space-y-1">
                                <div className="text-sm text-gray-500">Content</div>
                                <div className="font-medium">{round.content}</div>
                            </div>
                            <div className="space-y-1">
                                <div className="text-sm text-gray-500">Drawer</div>
                                <div className="font-medium">{players.find(p => p.id === round.drawer)?.name ?? "Unknown"}</div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="flex items-center justify-center h-32 bg-gray-50 rounded-lg">
                        <div className="text-center">
                            <div className="text-gray-500">Waiting for clue from</div>
                            <div className="text-gray-700 font-medium mt-1">
                                {players.find(p => p.id === round.drawer)?.name ?? "Unknown"}
                            </div>
                        </div>
                    </div>
                )
            )}

            {/* Timer Display */}
            {(round.category && round.content && round.countdown !== undefined) && (
                <Timer countdown={round.countdown} maxTime={120} messages={!round.guesses[id]?.submitted} />
            )}

            {( round.category && round.content) && (
                <div className="space-y-4">
                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700">My Definition</label>
                        <textarea
                            id="definition"
                            defaultValue={round?.guesses[id]?.answer || ""}
                            placeholder="Enter your definition here..."
                            disabled={!!round.guesses[id]?.submitted}
                            onChange={(e)=> savePartialGuess(id, e.target.value)}
                            className="w-full h-32 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none disabled:bg-gray-50 disabled:text-gray-500"
                        ></textarea>
                    </div>

                    {!round.guesses[id]?.submitted && (
                        <button
                            onClick={() => {
                                const definition = (document.getElementById('definition') as HTMLTextAreaElement).value;
                                if (definition.trim()) {
                                    changeGuess({ answer: definition, submitted: true });
                                }
                            }}
                            className="w-full flex items-center justify-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            disabled={!!round.guesses[id]?.submitted}
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                            </svg>
                            <span>Submit Definition</span>
                        </button>
                    )}

                    {round.guesses[id]?.submitted && (
                        <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                            <div className="flex items-center text-green-800">
                                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                Your definition has been submitted!
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Progress indicator for drawer */}
            {(id === round.drawer && round.category && round.content) && (
                <div className="mt-8 space-y-4">
                    <div className="border-t border-gray-200 pt-4">
                        <h3 className="text-lg font-medium text-gray-900">Definitions Progress</h3>
                        <div className="mt-4 grid gap-3">
                            {players.map(player => (
                                <div
                                    key={player.id}
                                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                                >
                                    <span className="font-medium text-gray-700">{player.name}</span>
                                    {round.guesses[player.id]?.submitted ? (
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                                            </svg>
                                            Submitted
                                        </span>
                                    ) : (
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                                            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                            </svg>
                                            Waiting
                                        </span>
                                    )}
                                </div>
                            ))}
                        </div>
                        {allPlayersSubmitted && (
                            <div className="mt-4 space-y-4">
                                <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                                    <div className="flex items-center text-green-800">
                                        <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                        All players have submitted their definitions!
                                    </div>
                                </div>

                                {onStartVoting && (
                                    <button
                                        onClick={onStartVoting}
                                        className="w-full flex items-center justify-center space-x-2 bg-green-600 text-white px-4 py-3 rounded-lg hover:bg-green-700 transition-colors"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                        <span className="text-lg font-medium">Start Voting</span>
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}
