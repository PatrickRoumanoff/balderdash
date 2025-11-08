import React, { useState } from "react"

import { Game, Player } from "./types.js"
import { QRCodeSVG } from "qrcode.react";

export function Lobby({ peerId, game, changeDoc }: { peerId: string, game: Game, changeDoc: (updater: (game: Game) => void) => void }) {

    const [player, setPlayer] = useState<Player>(
        game.players.find(p => p.id === peerId) || { id: peerId, name: "Me" }
    )

    interface NameChangeEvent {
        target: {
            value: string;
        };
    }

    interface SetPlayerArg {
        id: string;
    }

    const onNameChange = function (event: NameChangeEvent) {
        setPlayer(({ id }: SetPlayerArg) => ({ id, name: event.target.value }));
        changeDoc((game: Game) => {
            const index = game.players.findIndex((p: Player) => p.id === peerId);
            if (index == -1) {
                game.players.push({ id: peerId, name: event.target.value });
            } else {
                game.players[index].name = event.target.value;
            }
        });
    }

    const onGameNameChange = function (event: NameChangeEvent) {
        changeDoc((game: Game) => {
            game.name = event.target.value
        })
    }

    return (
        <>

            <div className="flex justify-center">
                <div className="p-4 bg-white rounded-lg">
                    Join the game
                    <QRCodeSVG value={document.location.href} size={150} />
                </div>
            </div>
            <br />
            Game Name: <input type="text" value={game.name} style={{ border: "solid 1px black" }} onChange={onGameNameChange} />
            <br />
            Your Name: <input type="text" value={player.name} style={{ border: "solid 1px black" }} onChange={onNameChange} />
            <br />
            Players: {game.players.map((p: Player) => (<div key={p.id}>{p.name}
                {(p.id == peerId) && <span>(me)</span>}
                {(p.id !== peerId) && (<a href="" onClick={(event) => {
                    console.log(`onclick`);
                    event.preventDefault();
                    changeDoc((game: Game) => {
                        console.log(`removing player ${p.id}`);
                        const index = game.players.findIndex((pl: Player) => pl.id === p.id);
                        if (index !== -1) {
                            game.players.splice(index, 1);
                        }
                    })
                }}>❌</a>)}
            </div>))}

        </>
    )
}
