import type { AutomergeUrl, PeerId } from "@automerge/react"

export interface Games {
  list: AutomergeUrl[]
}

export interface Round {
  category: string
  content: string
  drawer: string
  guesses: { [player: string]: { answer: string, submitted: boolean } }
  indices: number[]
  votes: { [player: string]: string }
  scores: { [player: string]: number }
  completed: boolean
  countdown?: number
}

export interface Game {
  players: Player[]
  state: StateEnum
  name: string
  rounds: Round[]
  scores: { [player: string]: number }
}

export interface Player {
  id: string
  name: string
}

export enum StateEnum {
  LOBBY = "lobby",
  GUESSING = "guessing",
  VOTING = "voting",
  SCORING = "scoring",
  COMPLETED = "completed"
}
