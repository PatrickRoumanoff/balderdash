import React from "react"
import { Player, Round } from "./types.js"

export function Voting({ id, players, round, onVote }: { id: string, players: Player[], round: Round, onVote: (player: string) => void }) {
    console.log("Voting component rendered for player:", id);
    const isDrawer = id === round.drawer;
    return (
        <div className="space-y-6">
            <div className="bg-white rounded-lg border border-gray-200 p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                        <div className="text-sm text-gray-500">Category</div>
                        <div className="font-medium">{round.category}</div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-sm text-gray-500">Content</div>
                        <div className="font-medium">{round.content}</div>
                    </div>
                </div>
            </div>

            <div className="space-y-4">
                {isDrawer ? (
                    <div className="space-y-4">
                        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-yellow-700">
                            You are the drawer for this round and cannot vote.
                        </div>
                        <div className="bg-white rounded-lg border border-gray-200 p-4">
                            <h3 className="text-sm font-medium text-gray-700 mb-3">Voting Progress</h3>
                            <div className="space-y-2">
                                {players.filter(p => p.id !== round.drawer).map(player => (
                                    <div key={player.id} className="flex items-center justify-between">
                                        <span className="text-sm text-gray-600">{player.name}</span>
                                        {round.votes[player.id] ? (
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                                Voted
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                                                Waiting
                                            </span>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="grid gap-4">
                        {round.indices?.map((index) => {
                            const player = Object.keys(round.guesses)[index];
                            const guess = round.guesses[player]?.answer;
                            const myVote = round.votes[id] === player;
                            const voteCount = Object.entries(round.votes)
                                .filter(([voter, votedPlayer]) => votedPlayer === player)
                                .length;
                            const voters = Object.entries(round.votes)
                                .filter(([voter, votedPlayer]) => votedPlayer === player)
                                .map(([voterId]) => players.find(p => p.id === voterId)?.name || voterId)
                                .sort()
                                .join(", ");

                            return (
                                <div 
                                    key={player}
                                    className={`
                                        ${myVote ? 'bg-blue-50 border-blue-200' : 'bg-white border-gray-200'} 
                                        p-4 rounded-lg border cursor-pointer transition-all duration-200 
                                        hover:shadow-md hover:border-blue-300
                                    `}
                                    onClick={() => onVote(player)}
                                >
                                    <p className="text-gray-900 mb-3">{guess}</p>
                                    <div className="flex items-center space-x-2">
                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                            {voteCount} {voteCount === 1 ? 'vote' : 'votes'}
                                        </span>
                                        {voters && (
                                            <span className="text-sm text-gray-500">
                                                from {voters}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    )
}


