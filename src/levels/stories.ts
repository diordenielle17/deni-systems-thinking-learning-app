import type { Story } from './types'
// Five places with the same idea: things go in, things go out.
// Never add a fish pond or a school canteen here. The before-and-after check uses them.
export const stories: Record<string, Story> = {
  cookies: { id: 'cookies', line: 'Now cookies! They go in and out too.', things: 'cookies', start: 5 },
  jeepney: { id: 'jeepney', line: 'Now a jeepney! Ducks get on and off.', things: 'ducks', start: 5 },
  shells: { id: 'shells', line: 'Now shells! We find some and give some.', things: 'shells', start: 5 },
  eggs: { id: 'eggs', line: 'Now eggs! The hen lays, we take.', things: 'eggs', start: 5 },
  toys: { id: 'toys', line: 'Now toys! They go in and out too.', things: 'toys', start: 5 },
}
