import React, { useEffect, useState } from "react"

import { Game, Player } from "./types.js"
import { QRCodeSVG } from "qrcode.react";

export function Lobby({ peerId, game, changeDoc }: { peerId: string, game: Game, changeDoc: (updater: (game: Game) => void) => void }) {
    console.log("Lobby component mounted with peerId:", peerId);
    // Custom hook to get the initial name
    const getInitialName = () => {
        const existingPlayer = game.players.find(p => p.id === peerId);
        if (existingPlayer) {
            return existingPlayer.name;
        }

        const savedName = localStorage.getItem('playerName');
        if (savedName) {
            return savedName;
        }

        return "Me";
    };

    const [playerName, setPlayerName] = useState(getInitialName);

    // Effect to initialize player in the game
    useEffect(() => {
        if (!game.players.some(p => p.id === peerId)) {
            changeDoc((game: Game) => {
                console.log("Adding new player:", peerId, playerName);
                if (!game.players.some(p => p.id === peerId)) {
                    game.players.push({ id: peerId, name: playerName });
                }
            });
        }
    }, []);

    interface NameChangeEvent {
        target: {
            value: string;
        };
    }

    const onNameChange = function (event: NameChangeEvent) {
        const newName = event.target.value;
        setPlayerName(newName);

        // Save to localStorage
        localStorage.setItem('playerName', newName);

        // Update in game
        changeDoc((game: Game) => {
            console.log("Updating player name:", peerId, "to", newName);
            const index = game.players.findIndex((p: Player) => p.id === peerId);
            if (index === -1) {
                game.players.push({ id: peerId, name: newName });
            } else {
                game.players[index].name = newName;
            }
        });
    }

    const onGameNameChange = function (event: NameChangeEvent) {
        changeDoc((game: Game) => {
            console.log("Updating game name to:", event.target.value);
            game.name = event.target.value
        })
    }

    return (
        <div className="space-y-8">
            <div className="flex flex-col sm:flex-row gap-8 items-center justify-center">
                <div className="w-full sm:w-1/2 space-y-4">
                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700">Game Name</label>
                        <input
                            type="text"
                            value={game.name}
                            onChange={onGameNameChange}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="Enter game name..."
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="block text-sm font-medium text-gray-700">Your Name</label>
                        <input
                            type="text"
                            value={playerName}
                            onChange={onNameChange}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="Enter your name..."
                        />
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-lg p-6 text-center space-y-4">
                    <h3 className="text-lg font-medium text-gray-900">Join the Game</h3>
                    <div className="flex justify-center items-center">
                        <QRCodeSVG value={document.location.href} size={150} />
                    </div>
                    <p className="text-sm text-gray-500">Scan to join on your phone</p>
                    <button
                        onClick={async () => {
                            const shareData = {
                                title: `Join ${game.name || 'Dictionary Game'}`,
                                text: 'Join my Dictionary Game!',
                                url: document.location.href
                            };

                            try {
                                if (navigator.share && /mobile|android|iphone/i.test(navigator.userAgent)) {
                                    await navigator.share(shareData);
                                } else {
                                    await navigator.clipboard.writeText(document.location.href);
                                    // You might want to add a toast notification here
                                    alert('Game link copied to clipboard!');
                                }
                            } catch (err) {
                                console.error('Error sharing:', err);
                            }
                        }}
                        className="w-full flex items-center justify-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M7.217 10.907a2.25 2.25 0 100 2.186m0-2.186c.18.324.283.696.283 1.093s-.103.77-.283 1.093m0-2.186l9.566-5.314m-9.566 7.5l9.566 5.314m0 0a2.25 2.25 0 103.935 2.186 2.25 2.25 0 00-3.935-2.186zm0-12.814a2.25 2.25 0 103.933-2.185 2.25 2.25 0 00-3.933 2.185z" />
                        </svg>
                        <span>Share Game Link</span>
                    </button>
                </div>
            </div>

            <div className="mt-8">
                <h3 className="text-lg font-medium text-gray-900 mb-4">Players</h3>
                <div className="grid gap-3">
                    {[...game.players]
                        .sort((a, b) => a.name.localeCompare(b.name))
                        .map((p: Player) => (
                        <div
                            key={p.id}
                            className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                        >
                            <div className="flex items-center space-x-2">
                                <span className="font-medium">{p.name}</span>
                                {(p.id == peerId) && (
                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                        me
                                    </span>
                                )}
                            </div>
                            {(p.id !== peerId) && (
                                <button
                                    onClick={(event) => {
                                        event.preventDefault();
                                        changeDoc((game: Game) => {
                                            const index = game.players.findIndex((pl: Player) => pl.id === p.id);
                                            if (index !== -1) {
                                                game.players.splice(index, 1);
                                            }
                                        })
                                    }}
                                    //small button
                                    className="bg-red-600 hover:bg-red-800 text-white font-bold transition-colors"
                                >
                                    ✕
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}
