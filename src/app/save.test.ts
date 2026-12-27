import { describe, expect, it } from 'vitest'
import { empty, KEY, newPlayer, read, Store, VERSION } from './save'
const box = (init: Record<string, string> = {}) => { const m = new Map(Object.entries(init)); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k), m } }
describe('saving', () => {
  it('keeps players apart', () => {
    const b = box(), s = new Store(b)
    s.write((d) => { d.players.duck = { ...newPlayer(1), plays: 3 }; d.players.bangka = { ...newPlayer(2), plays: 1 } })
    const t = new Store(b)
    expect(t.data.players.duck?.plays).toBe(3); expect(t.data.players.bangka?.plays).toBe(1); expect(t.data.players.carabao).toBeUndefined()
  })
  it('opens a save from an older version without losing anything', () => {
    const old = { v: 1, players: { duck: { lastSeen: 5, plays: 2, done: ['3B'], ways: ['1-1-0', '0-0-0'], results: [{ level: '3B', grade: 'alone' }] } } }
    const { save, trouble } = read(JSON.stringify(old))
    expect(trouble).toBe(false); expect(save.v).toBe(VERSION)
    expect(save.players.duck).toMatchObject({ plays: 2, done: ['3B'], reminders: [], ideas: [{ key: '1-1-0' }, { key: '0-0-0' }] })
  })
  it('survives a damaged save and keeps a copy of it', () => {
    const b = box({ [KEY]: '{"players": {"du' }), s = new Store(b)
    expect(s.trouble).toBe('damaged'); expect(s.data.players).toEqual({}); expect(b.m.get(`${KEY}.damaged`)).toContain('du')
  })
  it('goes on when storage is blocked or full', () => {
    const none = new Store(null); none.write((d) => { d.sound = false }); expect(none.trouble).toBe('blocked'); expect(none.data.sound).toBe(false)
    const full = new Store({ getItem: () => null, setItem: () => { throw new Error('full') }, removeItem: () => undefined }); full.write((d) => { d.sound = false }); expect(full.trouble).toBe('full'); expect(full.data.sound).toBe(false)
  })
  it('refuses a face that is not a small picture', () => {
    const d = empty(); d.players.duck = { ...newPlayer(1), face: '"><script>' }
    expect(read(JSON.stringify(d)).save.players.duck?.face).toBeUndefined()
  })
  it('keeps the sound of her name, and refuses anything that is not a short sound', () => {
    const get = (hello: unknown) => read(JSON.stringify({ ...empty(), players: { duck: { ...newPlayer(1), hello } } })).save.players.duck!.hello
    expect(get({ audio: 'QUJD', ms: 900 })).toEqual({ audio: 'QUJD', ms: 900 })
    for (const bad of [null, 'x', { audio: 'QUJD' }, { audio: '<b>', ms: 900 }, { audio: 'QUJD', ms: 60_000 }, { audio: 'A'.repeat(500_000), ms: 900 }]) expect(get(bad)).toBeUndefined()
  })
  it('drops a half-finished game it does not understand, and keeps the rest', () => {
    const p = { ...newPlayer(1), done: ['3B'], run: { level: '3B', seed: 1, step: 'dance' } }
    const q = read(JSON.stringify({ ...empty(), players: { duck: p } })).save.players.duck!; expect(q.run).toBeUndefined(); expect(q.done).toEqual(['3B'])
  })
  it('erases everything, also the kept copies', () => {
    const b = box({ [KEY]: '{"broken' }), s = new Store(b); s.write((d) => { d.players.duck = newPlayer(1) }); s.erase()
    expect([...b.m.keys()]).toEqual([]); expect(s.data.players).toEqual({}); expect(s.trouble).toBe('none')
  })
  it('keeps a copy when the save comes from a newer version', () => {
    const b = box({ [KEY]: JSON.stringify({ ...empty(), v: 99 }) }); new Store(b); expect(b.m.has(`${KEY}.newer`)).toBe(true)
  })
})
