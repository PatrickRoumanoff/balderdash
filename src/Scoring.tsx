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
    console.log("Scoring component rendered for player:", id);
    const scores = Object.entries(round?.scores ?? {})
        // First sort by total game score
        .sort(([idA, scoreA], [idB, scoreB]) => {
            const totalA = gameScore[idA] || 0;
            const totalB = gameScore[idB] || 0;
            return totalB - totalA; // Sort in descending order
        })
        .map(([id, score], index) => {
            const isDrawer = id === round.drawer;
            const name = players.find(p => p.id === id)?.name || id;
            const gameTotal = gameScore[id] || 0;
            
            return (
                <div key={id} 
                    className={`
                        ${isDrawer ? 'border-blue-200 bg-blue-50' : 'border-gray-200 bg-white'} 
                        p-4 rounded-lg border transition-all duration-200
                    `}
                >
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                            <span className="w-6 text-sm text-gray-500">#{index + 1}</span>
                            <span className="font-medium">{name}</span>
                            {isDrawer && (
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                    Drawer
                                </span>
                            )}
                        </div>
                        <div className="text-right">
                            <div className="text-sm text-gray-500">Round Score: {score}</div>
                            <div className="font-medium text-lg">Total: {gameTotal}</div>
                        </div>
                    </div>
                </div>
            )
    })

    return (
        <div className="space-y-8">
            <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Round Results</h3>
                <div className="grid gap-4">
                    {scores}
                </div>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                    <div className="space-y-1">
                        <div className="text-sm text-gray-500">Category</div>
                        <div className="font-medium">{round.category}</div>
                    </div>
                    <div className="space-y-1">
                        <div className="text-sm text-gray-500">Content</div>
                        <div className="font-medium">{round.content}</div>
                    </div>
                </div>

                <h4 className="text-lg font-medium text-gray-900 mb-4">Guesses</h4>
                <div className="grid gap-4">
                    {round.indices?.map((index) => {
                        const [player, guessData] = Object.entries(round.guesses)[index];
                        const guess =  guessData?.answer || "";
                        const myVote = round.votes[id] === player;
                        const isCorrect = player === round.drawer;
                        const playerName = players.find(p => p.id === player)?.name;
                        const votesSummary = voteSummary(
                            Object.entries(round.votes)
                                .filter(([, votedPlayer]) => votedPlayer === player)
                                .map(([voterId]) => players.find(p => p.id === voterId)?.name ?? voterId)
                                .sort()
                        );

                        return (
                            <div 
                                key={player}
                                className={`
                                    ${myVote ? 'border-blue-200' : 'border-gray-200'}
                                    ${isCorrect ? 'bg-green-50' : 'bg-white'}
                                    p-4 rounded-lg border
                                `}
                            >
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <span className="font-medium">{playerName}</span>
                                        {isCorrect && (
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                                Correct Answer
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-gray-700">{guess}</p>
                                    <div className="text-sm text-gray-500">
                                        {votesSummary}
                                    </div>
                                </div>
                            </div>
                        )
                    })}
                </div>
            </div>
        </div>
    )
}


