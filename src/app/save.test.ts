import { readFileSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'
import { bare, STARS, type Star } from '../engine/show'
import { cleanName, empty, KEY, keep, LONGEST_NAME, newPlayer, read, Store, VERSION } from './save'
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
  it('keeps the clothes of the music show, and takes off only what it does not know', () => {
    const d = empty(); d.players.duck = { ...newPlayer(1), closet: { ...bare(), duck: { head: 'crown', hand: 'mic', c: 2 } } }
    expect(read(JSON.stringify(d)).save.players.duck!.closet).toEqual(d.players.duck.closet)
    const odd = { ...bare(), duck: { head: 'boots', body: '<svg>', hand: 'mic', c: 99.7 }, cara: 7, frog: undefined, extra: { c: 1 } }
    expect(read(JSON.stringify({ ...d, players: { duck: { ...d.players.duck, closet: odd } } })).save.players.duck!.closet).toEqual({ ...bare(), duck: { hand: 'mic', c: 3 } })
    expect(read(JSON.stringify({ ...d, players: { duck: { ...newPlayer(1), closet: 'no' } } })).save.players.duck!.closet, 'she has not seen the show yet').toBeUndefined()
  })
  it('keeps her stage as she left it, and repairs what is odd', () => {
    const d = empty(), stage = { here: [...STARS], on: ['duck' as const, 'goat' as const], poles: 2, spots: ['goat', 'kid', 'cara', 'frog', 'duck'] as Star[] }; d.players.duck = { ...newPlayer(1), stage }
    expect(read(JSON.stringify(d)).save.players.duck!.stage).toEqual(stage)
    const fix = (x: unknown) => read(JSON.stringify({ ...d, players: { duck: { ...newPlayer(1), stage: x } } })).save.players.duck!.stage
    expect(fix({ here: 5, on: ['goat', 'duck', 'x'], poles: 99, spots: ['duck', 'duck', 'cara', 'frog', 'goat'] })).toEqual({ here: ['kid', 'duck', 'cara'], on: ['duck'], poles: 3, spots: STARS }); expect(fix('no')).toBeUndefined()
  })
  it('keeps a name, tidies it, and knows a player who was never asked', () => {
    const d = empty(); d.players.duck = { ...newPlayer(1), name: '  Ana \n  Maria\u200b ' }; d.players.bangka = { ...newPlayer(1), name: 7 as unknown as string }; d.players.carabao = newPlayer(1); d.players.gumamela = { ...newPlayer(1), name: '' }
    const { save } = read(JSON.stringify(d)); expect(save.players.duck?.name).toBe('Ana Maria'); expect(save.players.bangka?.name).toBeUndefined(); expect(save.players.carabao?.name).toBeUndefined(); expect(save.players.gumamela?.name, 'skipped is not the same as never asked').toBe('')
    expect([...cleanName('ñ'.repeat(40))]).toHaveLength(LONGEST_NAME); expect(cleanName('Niña-Joy')).toBe('Niña-Joy')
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
  it('leaves out damaged lines, keeps everything else, and keeps a copy without her photo', () => {
    const good = { level: '3B', key: '1-1-0', own: true }, face = `data:image/jpeg;base64,${'A'.repeat(40)}`
    const p = { ...newPlayer(1), plays: 4, face, hello: { audio: 'QUJD', ms: 900 }, ideas: [null, good, { level: 3 }], results: [null, { level: '3B', at: 5, grade: 'alone', story: 'eggs', seed: 4 }, 7], reminders: [null], done: ['3B', null], stories: [{}, 'eggs'], stickers: [null, { k: 'frog', x: 1, y: 2, c: 0 }, { k: 'frog', x: null, y: 2 }] }
    const b = box({ [KEY]: JSON.stringify({ ...empty(), reports: [null, 3], players: { duck: p } }) }), s = new Store(b), q = s.data.players.duck!
    expect(q.ideas).toEqual([good]); expect(q.results).toHaveLength(1); expect(q.results[0]!.first).toEqual({}); expect(q.reminders).toEqual([]); expect(q.done).toEqual(['3B']); expect(q.stories).toEqual(['eggs']); expect(q.stickers).toHaveLength(1)
    expect(q.plays).toBe(4); expect(q.face).toBe(face); expect(s.data.reports.map((r) => [r.step, r.fixed]), 'only the note about it, without the damaged ones').toEqual([['save', true]]); expect(s.trouble).toBe('none')
    const copy = b.m.get(`${KEY}.damaged`)!; expect(copy).toContain('1-1-0'); expect(copy).not.toContain('AAAA'); expect(copy).not.toContain('QUJD')
  })
  it('leaves out damaged parts of a half-finished game, so the question can still be asked', () => {
    const run = (r: object) => read(JSON.stringify({ ...empty(), players: { duck: { ...newPlayer(1), run: { level: '3B', seed: 1, step: 'see', ...r } } } })).save.players.duck!.run!
    expect(run({ did: 'x', trace: [0.5, null], open: [[1]], misses: 7, ways: [1, '1-1-0'], tried: ['a', 2] })).toEqual({ level: '3B', seed: 1, step: 'see', used: [], tried: [2], misses: {}, ways: ['1-1-0'] })
    expect(run({ did: { in: 1, out: 2 }, trace: [0.5, 0.4], open: [[1, 0], [1, 1]] })).toMatchObject({ did: { in: 1, out: 2 }, trace: [0.5, 0.4], open: [[1, 0], [1, 1]] })
  })
  it('keeps the newest ten problems and the newest ten repairs apart', () => {
    const one = (at: number, fixed?: boolean) => ({ at, version: 'x', level: '3B', step: 'try', actions: [], message: `${at}`, ...(fixed ? { fixed } : {}) })
    const kept = keep([one(1), ...Array.from({ length: 30 }, (_, i) => one(10 + i, true))]); expect(kept.filter((r) => !r.fixed)).toHaveLength(1); expect(kept.filter((r) => r.fixed)).toHaveLength(10); expect(kept.at(-1)!.at).toBe(39)
  })
  it('erases everything, also the kept copies', () => {
    const b = box({ [KEY]: '{"broken' }), s = new Store(b); s.write((d) => { d.players.duck = newPlayer(1) }); s.erase()
    expect([...b.m.keys()]).toEqual([]); expect(s.data.players).toEqual({}); expect(s.trouble).toBe('none')
  })
  it('keeps a copy when the save comes from a newer version', () => {
    const b = box({ [KEY]: JSON.stringify({ ...empty(), v: 99 }) }); new Store(b); expect(b.m.has(`${KEY}.newer`)).toBe(true)
  })
})
  it('remembers what she answered before she went back, and leaves out what is damaged', () => {
    const get = (before: unknown) => read(JSON.stringify({ v: 2, players: { duck: { ...newPlayer(1), run: { level: '3B', seed: 3, step: 'guess0', used: [], tried: [], misses: {}, ways: [], before } } } })).save.players.duck!.run!.before
    const good = { misses: { happen: 2 }, missed: ['happen'], story: 'eggs', seed: 9 }; expect(get(good)).toEqual(good); expect(get({ misses: { guess0: 0 }, missed: [] })).toEqual({ misses: { guess0: 0 }, missed: [] })
    for (const bad of [undefined, 7, 'x', [], { misses: 4 }]) expect(get(bad)).toBeUndefined()
    expect(get({ misses: { happen: 'x', dance: 1, change: 0 }, missed: ['dance', 7, 'guess1'], story: 5, seed: 'y' })).toEqual({ misses: { change: 0 }, missed: ['guess1'] })
  })
it('remembers the furthest level, and repairs a number that makes no sense', () => {
  const at = (far: unknown) => read(JSON.stringify({ v: 2, players: { duck: { ...newPlayer(1), run: { level: '3B', seed: 3, step: 'guess0', used: [], tried: [], misses: {}, ways: [], far } } } })).save.players.duck!.run!.far
  expect(at(3)).toBe(3); expect(at(99)).toBe(4); for (const x of ['3', null, -2, NaN, undefined]) expect(at(x)).toBeUndefined()
})

describe('erasing and repair copies', () => {
  const FACE = 'data:image/png;base64,AAAA', two = (v = VERSION) => JSON.stringify({ v, sound: true, reports: [], players: { duck: { ...newPlayer(1), costume: 'frog', face: FACE, hello: { audio: 'AAAA', ms: 900 }, stories: ['cookies', 7] }, bangka: { ...newPlayer(2), costume: 'frog', stories: ['eggs', 7] } } })
  it('erasing one player also takes them out of the copies kept for repair', () => {
    const b = box({ [KEY]: two() }), s = new Store(b); expect(b.m.get(`${KEY}.damaged`)).toContain('cookies')
    s.forget('duck'); expect([...b.m.values()].join(), 'nothing about the duck is left').not.toContain('cookies'); expect(b.m.get(`${KEY}.damaged`), 'the other player keeps theirs').toContain('eggs')
    s.forget('bangka'); expect(b.m.has(`${KEY}.damaged`)).toBe(false)
  })
  it('a copy that cannot be read goes away with the player', () => { const b = box({ [KEY]: two(), [`${KEY}.damaged`]: '{"duck' }), s = new Store(b); b.m.set(`${KEY}.damaged`, '{"duck'); s.forget('duck'); expect(b.m.has(`${KEY}.damaged`)).toBe(false) })
  it('the copy of a newer save holds no photo and no name', () => { const b = box({ [KEY]: two(VERSION + 1) }); new Store(b); const c = b.m.get(`${KEY}.newer`)!; expect(c).toContain('cookies'); expect(c).not.toContain('data:image'); expect(c).not.toContain('"AAAA"') })
  it('tells the grown-up that damaged lines were left out', () => { const s = new Store(box({ [KEY]: two() })); expect(s.data.reports.map((r) => [r.fixed, r.message])).toEqual([[true, '2 damaged lines in the save left out']]) })
  it('says nothing when nothing was damaged', () => expect(new Store(box({ [KEY]: JSON.stringify({ v: VERSION, players: { duck: newPlayer(1) } }) })).data.reports).toEqual([]))
  it('erases what is on the device, also when the page plays without the save', () => { const b = box({ [KEY]: two() }); vi.stubGlobal('window', { localStorage: b }); new Store(null).erase(); vi.unstubAllGlobals(); expect([...b.m.keys()]).toEqual([]) })
  it('an old page takes over what a newer page has saved', () => {
    const b = box({ [KEY]: two() }), old = new Store(b), now = new Store(b); now.write((d) => { d.players.bangka!.plays = 9; delete d.players.duck })
    old.write((d) => { d.sound = false }); const r = read(b.m.get(KEY)!).save; expect(r.players.bangka!.plays).toBe(9); expect(r.players.duck).toBeUndefined(); expect(r.sound).toBe(false)
  })
})
it('the installed app may be turned upright and on its side', () => expect(JSON.parse(readFileSync('public/manifest.webmanifest', 'utf8')).orientation).toBe('any'))
