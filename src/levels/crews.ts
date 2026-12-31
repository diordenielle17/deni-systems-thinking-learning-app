import type { Crew } from './types'
/** Other places where things need each other. The first makes the second possible, and the second makes the third possible.
 *  The two `free` ones are there too, but need nobody of them. `help` is one more thing that the second needs. */
export const crews: Record<string, Crew> = {
  ride: {
    id: 'ride', line: 'This is a jeepney ride.',
    chain: [{ id: 'driver', line: 'Frog drives the jeepney.', name: 'The driver.' }, { id: 'jeepney', line: 'The jeepney goes.', name: 'The jeepney ride.' }, { id: 'beach', line: 'Friends come to the beach.', name: 'Friends at the beach.' }],
    free: [{ id: 'crab', line: 'Crab digs in the sand.', name: 'The crab.' }, { id: 'sun', line: 'The sun shines.', name: 'The sun.' }],
    away: 'The driver is away.', so: 'No driver, no ride, so no beach.', back: 'The driver is back. Still no ride!',
    help: 'wheel', odd: 'kite',
  },
  show: {
    id: 'show', line: 'This is a music show.',
    chain: [{ id: 'singer', line: 'Duck sings.', name: 'The singer.' }, { id: 'music', line: 'The music plays.', name: 'The music.' }, { id: 'dance', line: 'Everybody dances.', name: 'The dancers.' }],
    free: [{ id: 'moon', line: 'The moon shines.', name: 'The moon.' }, { id: 'snack', line: 'Carabao eats a mango.', name: 'The carabao.' }],
    away: 'The singer is away.', so: 'No singer, no music, so no dance.', back: 'The singer is back. Still no music!',
    help: 'mic', odd: 'bucket',
  },
  sail: {
    id: 'sail', line: 'This boat brings mangoes.',
    chain: [{ id: 'wind', line: 'The wind blows.', name: 'The wind.' }, { id: 'boat', line: 'The boat sails.', name: 'The boat ride.' }, { id: 'mangoes', line: 'Mangoes come to the island.', name: 'The mangoes.' }],
    free: [{ id: 'bloom', line: 'A flower opens.', name: 'The flower.' }, { id: 'nap', line: 'Frog takes a nap.', name: 'The frog.' }],
    away: 'The wind is gone.', so: 'No wind, no boat, so no mangoes.', back: 'The wind is back. Still no boat ride!',
    help: 'sail', odd: 'ball',
  },
  nest: {
    id: 'nest', line: 'Birds want to live here.',
    chain: [{ id: 'tree', line: 'Here is a big tree.', name: 'The tree.' }, { id: 'nest', line: 'Birds build a nest in it.', name: 'The nest.' }, { id: 'chicks', line: 'Chicks hatch in the nest.', name: 'The chicks.' }],
    free: [{ id: 'drive', line: 'Frog drives the jeepney.', name: 'The jeepney.' }, { id: 'cloud', line: 'A cloud floats by.', name: 'The cloud.' }],
    away: 'The tree is gone.', so: 'No tree, no nest, so no chicks.', back: 'The tree is back. Still no nest!',
    help: 'twigs', odd: 'toys',
  },
  gym: {
    id: 'gym', line: 'This is a gymnastics show.',
    chain: [{ id: 'mat', line: 'Here is the soft mat.', name: 'The mat.' }, { id: 'flips', line: 'Flips on the mat!', name: 'The flips.' }, { id: 'clap', line: 'Everybody claps.', name: 'The clapping.' }],
    free: [{ id: 'star', line: 'A star lamp glows.', name: 'The star lamp.' }, { id: 'sip', line: 'Duck drinks some water.', name: 'The duck.' }],
    away: 'The mat is gone.', so: 'No mat, no flips, so no clapping.', back: 'The mat is back. Still no flips!',
    help: 'gymnast', odd: 'wave',
  },
}
