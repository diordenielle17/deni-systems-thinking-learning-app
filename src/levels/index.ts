import { ch1 } from './ch1'
import { ch3b } from './ch3b'
import { ch4 } from './ch4'
import type { AnyLevel } from './types'
/** Every place that is awake, in the order she should meet them. */
export const levels: AnyLevel[] = [ch3b, ch4, ch1]
export const levelOf = (id: string): AnyLevel | undefined => levels.find((l) => l.id === id)
