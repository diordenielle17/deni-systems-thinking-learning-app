// Where the menu can take her. The app fills this in, so no screen between them has to pass it on.
import { createContext } from 'react'

export type Trip = 'book' | 'clothes' | 'face' | 'name'
export interface Ways { sound: boolean; onSound: () => void; /** Opens a screen. Back brings her to where she was. */ go: (to: Trip) => void; /** To the pictures where she logs in. */ players: () => void }
export const Go = createContext<Ways>({ sound: true, onSound: () => undefined, go: () => undefined, players: () => undefined })
