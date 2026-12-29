// Edit the identity, biography, and projects here. Empty links stay hidden.
export const profile = {
  name: 'Gid',
  role: 'Creative developer\n& visual designer',
  japanese: 'クリエイティブデベロッパー',
  tagline: '3D, motion & interactive design',
  bio: [
    'I’m Gid. I like building places you can walk around in, even if they only exist in a browser.',
    'This city is my portfolio. Each screen shows a different experiment in light, motion, and sound. You can walk up to a screen or jump straight to Works.',
    'I’m interested in the moment a still image starts to feel like a place. A reflection, a light changing color or a shift in perspective can do it.',
  ],
  translation: [
    'Gidです。ブラウザの中で、自由に歩き回れる場所を作るのが好きです。',
    'この街は私のポートフォリオです。街のスクリーンには、光、動き、音をテーマにした作品が映っています。',
  ],
  email: '',
  socials: [
    { label: 'Instagram', url: '' },
    { label: 'LinkedIn', url: '' },
  ],
}

export const projects = [
  {
    title: 'Pulse',
    image: '/art/pulse.webp',
    category: 'Concept 01 / Art direction',
    description:
      'A poster for a late-night electronic set. A thin red visor cuts through the black helmet like the first note in a dark room.',
    alt: 'A blue-black racing helmet with a luminous red visor against a crimson background.',
    url: '',
  },
  {
    title: 'Echo',
    image: '/art/echo.webp',
    category: 'Concept 02 / Illustration',
    description:
      'A study of speed at dusk. The car stays sharp while the highway and its neon signs stretch into long streaks of color.',
    alt: 'A white coupe speeds along an elevated road under a pink and violet sky.',
    url: '',
  },
  {
    title: 'Flux',
    image: '/art/flux.webp',
    category: 'Concept 03 / Material study',
    description:
      'A liquid metal sculpture suspended in darkness. Its folds pick up cyan and acid green light, tracing a circle that almost closes.',
    alt: 'A fluid chrome ring with electric blue and green highlights.',
    url: '',
  },
]

// Motion studies fill the rest of the 25-position reel. Replace entries with
// personal work by giving them an image, description, and optional live URL.
const studies = [
  ['Orbit', 'Circular rails fold in and out of a single knot.', '#060710', '#8454ff'],
  ['Signal', 'A wave of mirrored blocks responds to a moving point of light.', '#171018', '#ff425a'],
  ['Halo', 'Concentric loops rotate at slightly different rates.', '#041427', '#6cffff'],
  ['Prism', 'A crystalline cloud opens into a blue spiral.', '#0c1130', '#448dff'],
  ['Bloom', 'Pink ribbons curl around a bright center.', '#21102b', '#ff96de'],
  ['Tidal', 'Thin metallic fins trace the edge of a moving wave.', '#072727', '#54ffe9'],
  ['Vector', 'White wirework turns against a dark background.', '#101011', '#d4d7e3'],
  ['Arc', 'Slender bands form a changing silhouette in warm light.', '#200a0c', '#ff601d'],
  ['Chroma', 'Small crystals trace a spiral in lime and violet.', '#191130', '#b9ff34'],
  ['Phase', 'A column of rings tilts through the light.', '#150d2d', '#9789ff'],
  ['Helix', 'A double spiral seen from inside a rotating cage.', '#0e0716', '#cc4079'],
  ['Mirage', 'Amber ripples travel over a field of glass tiles.', '#361413', '#ffc278'],
  ['Vertex', 'Nested outlines of a geometric knot intersect in space.', '#140926', '#eb9dff'],
  ['Nova', 'Blue particles spread from a center of gravity.', '#020f22', '#328cff'],
  ['Relay', 'A luminous spring winds across a black field.', '#110909', '#ff282d'],
  ['Fold', 'Silvery folds catch a pale strip of violet light.', '#2d1f45', '#cde9ff'],
  ['Axis', 'A metallic structure turns slowly on two axes.', '#14132b', '#5073ff'],
  ['Trace', 'A thin line splits into a stack of intersecting rings.', '#171813', '#ffe935'],
  ['Frost', 'A loose sphere of angular shards under an ice-blue light.', '#09212f', '#b4f1ff'],
  ['Ribbon', 'A soft copper curve winds back on itself.', '#2c1012', '#ff997d'],
  ['Ripple', 'A moving pulse travels over a grid of small columns.', '#02141b', '#2dffb9'],
  ['Afterglow', 'A winding red filament closes the loop.', '#220413', '#ff3f60'],
]
export const palettes = [
  ['#180813', '#fe2334'],
  ['#260c2a', '#ff91d8'],
  ['#081426', '#3fbfff'],
]
for (const [title, description, bg, accent] of studies) {
  palettes.push([bg, accent])
  projects.push({
    title,
    description,
    alt: description,
    image: '/art/studies/' + title.toLowerCase() + '.webp',
    category: 'Realtime 3D / Motion study',
    study: true,
    url: '',
  })
}
