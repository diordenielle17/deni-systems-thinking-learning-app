import type { Story } from './types'
// Five places with the same idea: things go in, things go out. Each one says who brings them and who takes them.
// Never add a fish pond or a school canteen here. The before-and-after check uses them.
export const stories: Record<string, Story> = {
  cookies: { id: 'cookies', line: 'Now a cookie jar!', goesIn: 'The oven bakes. Cookies go in.', goesOut: 'You eat some. Cookies go out.', things: 'cookies', start: 5 },
  jeepney: { id: 'jeepney', line: 'Now a jeepney!', goesIn: 'Ducks get on. They go in.', goesOut: 'Ducks get off. They go out.', things: 'ducks', start: 5 },
  shells: { id: 'shells', line: 'Now a shell basket!', goesIn: 'Crab finds shells. They go in.', goesOut: 'You take some. Shells go out.', things: 'shells', start: 5 },
  eggs: { id: 'eggs', line: 'Now an egg basket!', goesIn: 'The hen lays eggs. They go in.', goesOut: 'You take some. Eggs go out.', things: 'eggs', start: 5 },
  toys: { id: 'toys', line: 'Now a toy box!', goesIn: 'Frog brings toys. They go in.', goesOut: 'You take some. Toys go out.', things: 'toys', start: 5 },
}
