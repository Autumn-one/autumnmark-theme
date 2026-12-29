export const accent = 'var(--accent)'
export const paper = 'var(--paper)'

export function line(d: string, color = 'currentColor', width = 1.25) {
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}"/>`
}

export function fill(d: string, color = 'currentColor', opacity = 1) {
  return `<path d="${d}" fill="${color}" opacity="${opacity}"/>`
}

export function dot(x: number, y: number, r = 1.5, color = accent) {
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`
}

export function ring(r: number, x = 0, y = 0, color = 'currentColor', width = 1.3) {
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${color}" stroke-width="${width}"/>`
}

export function at(art: string, x: number, y: number, scale = 1, angle = 0) {
  return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">${art}</g>`
}

export const fade = (art: string, opacity = 0.5) => `<g opacity="${opacity}">${art}</g>`
export const mirror = (art: string) => art + `<g transform="scale(-1 1)">${art}</g>`
export const repeat = (count: number, draw: (index: number) => string) =>
  Array.from({ length: count }, (_, i) => draw(i)).join('')

export function radial(art: string, count: number) {
  return repeat(count, (i) => `<g transform="rotate(${(i * 360) / count})">${art}</g>`)
}

export function points(count: number, gap = 5, r = 1.3) {
  return repeat(count, (i) => dot((i - (count - 1) / 2) * gap, 0, r))
}

export function flower(petals = 5) {
  return radial(fill('M0 0Q-7 -7 -1 -10L0 -8 1 -10Q7 -7 0 0'), petals) + dot(0, 0, 2.5)
}

export const star = fill('M0 -10Q1 -1 8 0Q1 1 0 10Q-1 1 -8 0Q-1 -1 0 -10', accent)
export const moon = fill('M5 -10A10.6 10.6 0 1 0 11 4A10 10 0 0 1 5 -10', accent)
export const drop =
  fill('M0 -9C-1 -4 -6 0 -6 3A6 6 0 0 0 6 3C6 0 1 -4 0 -9') + line('M-3 3q0 2 2 3', paper)
export const leaf =
  fill('M-9 8Q-13 -6 10 -9Q8 12 -9 8') + line('M-8 7L5 -5M-3 2v-5M-1 0h6', paper, 0.9)
export const feather =
  fill('M-13 8Q-10 -2 -4 -4L-5 0L-1 -6Q3 -8 13 -9L6 1L2 2L4 3Q1 6 -13 8') +
  line('M-13 8L7 -5', paper, 0.9)
export const fire =
  fill('M-1 -12C1 -5 -7 -4 -5 2L-9 -2Q-10 10 0 11Q13 9 7 -5L5 -1Q5 -8 -1 -12') +
  fill('M0 10C-5 9 -4 5 1 -2Q0 3 4 5Q5 8 0 10', accent)
export const spiral = line(
  'M0 0c-3 3 -6 -3 -1 -4c9 -2 9 11 -1 11C-14 7 -10 -13 3 -10Q11 -9 11 0',
  'currentColor',
  2
)
export const wing =
  fill('M0 5Q6 -6 22 -9L16 -2 11 -1 15 0 9 4 5 4 8 6 1 8') + line('M1 6L16 -5', paper, 0.8)
export const shard =
  fill('M0 -10L6 -2 0 10 -6 -2Z') + fill('M0 -9L5 -2 0 8Z', accent) + line('M-4 -2H4', paper, 0.9)
export const flake = radial(line('M0 0V-10M-3 -8L0 -5 3 -8'), 6) + dot(0, 0, 2)
export const bow = mirror(line('M0 0C15 -15 16 -1 7 0Q15 7 4 7Z')) + dot(0, 0, 2)
export const butterfly =
  mirror(fill('M0 2Q2 -8 14 -9Q14 0 7 1Q12 6 5 9L0 4') + line('M2 1L10 -6M3 3L6 6', accent, 1)) +
  line('M0 6V-3L-3 -6M0 -3L3 -6')
export const blade =
  fill('M-14 -2L28 0 -14 2Z') + line('M-14 -5V5M-24 0H-14', accent, 2.4) + dot(-26, 0, 2)
export const arrow =
  line('M-23 0H21M-16 0L-20 -4M-16 0L-20 4M-12 0L-16 -4M-12 0L-16 4') +
  fill('M15 -4L25 0 15 4 17 0Z', accent)
export const bolt = fill('M-22 4L-2 -5 -4 0 22 -5 0 5 2 1Z', accent)
export const band =
  line('M-30 0Q-21 -6 -10 0T10 0T30 0') + line('M-24 4Q-20 0 -10 4T10 4T24 4', accent, 0.9)
export const ripple = line(
  'M-6 -2C-30 -2 -25 6 0 6S30 -2 6 -2M-26 4Q-24 7 -13 8M26 4Q24 7 13 8M-11 1Q0 5 11 1'
)
export const knot = line('M0 0C-23 -23 -23 23 0 0S23 23 0 0', 'currentColor', 2.2) + dot(0, 0, 2)
export const eye = mirror(line('M0 -7Q9 -7 17 0Q7 7 0 7')) + ring(6) + dot(0, 0, 3)
export const chain = repeat(5, (i) =>
  at(
    line('M-2 -3H2A3 3 0 0 1 2 3H-2A3 3 0 0 1 -2 -3Z', 'currentColor', 1.6),
    (i - 2) * 9,
    0,
    1,
    i % 2 ? 14 : -14
  )
)
export const seal = line('M-8 -9H8V9H-8ZM-4 -5V4H4V-5M0 -4V8') + dot(0, -5)
export const crown =
  fill('M-10 -6L-4 -2 0 -9 4 -2 10 -6 7 5H-7Z') + line('M-7 8H7', accent, 2) + dot(0, 0)
export const bird = fill('M-14 -4Q-7 -6 0 1Q6 -7 15 -5Q6 -3 2 3L0 6 -3 4Q-5 -1 -14 -4')
export const heart = fill('M0 9C-20 -5 -6 -13 0 -5C6 -13 20 -5 0 9')
export const petals =
  at(flower(), -16, -3, 0.58) + at(leaf, 0, 3, 0.66, 75) + at(leaf, 14, -4, 0.36)
export const light =
  line('M-6 -7H6M-6 7H6M0 -11V-8M0 7V11') + fill('M-5 -6H5Q10 0 5 6H-5Q-10 0 -5 -6') + dot(0, 0, 4)
export const page = line('M-7 -10H2L8 -4V10H-7ZM2 -10V-4H8M-3 1H4M-3 5H1') + dot(5, 6)
export const book =
  mirror(line('M0 -4Q-7 -9 -17 -7V5Q-7 4 0 9V-4M-20 -5V8L-4 9')) +
  fill('M5 -6V6L7 4 9 6V-7Z', accent)
export const target = ring(9) + ring(5) + dot(0, 0, 2)
export const compass = ring(9) + radial(fill('M0 -12L2 0H-2Z'), 4) + dot(0, 0, 2)
export const gate = line(
  'M-10 10V-6H10V10M-6 10V-2H6V10M-14 -6Q-5 -6 0 -11Q4 -6 14 -6M-12 -3H12',
  'currentColor',
  1.6
)
export const helm =
  line('M-8 -8L0 -4 8 -8 7 4 0 10 -7 4ZM0 -4V8') + line('M-7 -1L-3 1M7 -1L3 1', accent, 2)
export const lens = ring(9) + radial(line('M0 -9L5 1'), 6)
export const cross = fill('M-1 -10H1L2 -5 7 -6V-2H2L1 10H-1L-2 -2H-7V-6L-2 -5Z')
export const tree =
  fill('M-2 9L-1 -2 -6 -7 -1 -5 0 -10 2 -4 8 -8 2 -1 3 9 8 10H-8Z') +
  line('M-1 -2L-7 -2 -10 -6M1 1L7 -2 10 -5')
export const pine = fill('M0 -13L6 -5H3L9 2H5L11 8H1V12H-1V8H-11L-5 2H-9L-3 -5H-6Z')
export const hills =
  fill(
    'M-100 28L-72 11 -53 22 -36 8 -27 13 0 -9 15 3 23 0 49 14 75 -3 100 8V44H-100Z',
    'currentColor',
    0.19
  ) + fill('M-93 43L-4 24 9 28 41 12 64 18 100 4V44Z', 'currentColor', 0.32)
export const lake = fade(
  line('M-94 8H96M-69 13H-10M-41 18H50M3 23H69M40 29H94M-87 26H-22M-12 34H35'),
  0.55
)
export const peaks =
  fill(
    'M-100 42L-60 7 -44 12 -11 -16 -6 -9 4 -19 28 11 45 -7 59 2 73 -18 99 19V42Z',
    'currentColor',
    0.24
  ) + hills
export const clouds = fade(
  line(
    'M-91 2H-66a6 6 0 0 1 9 -5a9 9 0 0 1 17 0q8 -3 10 5H1M38 -14H59a8 8 0 0 1 16 0H99M-31 22H22M7 27H41'
  ),
  0.5
)
export const sky =
  at(star, -41, -10, 0.55) +
  at(star, 61, -25, 0.38) +
  at(star, 76, 9, 0.6) +
  repeat(21, (i) => dot(((i * 47) % 173) - 83, ((i * 17) % 67) - 33, ((i % 3) + 1) / 3))
export const rain = fade(
  repeat(21, (i) => line(`M${((i * 43) % 166) - 70} ${((i * 13) % 65) - 36}l-4 11`)),
  0.3
)
export const city =
  fill(
    'M-97 39V28H-62V17H-50V7H-35V19H-29V11H-9V22H-4V4H9V12H19V-12H35V1H42V-5H51V12H65V-18H83V-2H99V42Z',
    'currentColor',
    0.42
  ) + line('M23 -7h7M23 -2h7M69 -12h3m3 0h3M69 -6h3M46 2h2M-42 13h4M1 9h4', accent, 2)
export const arch = line(
  'M-74 12Q-14 -39 56 12M-77 8Q-14 -45 59 8M-74 5Q-14 -57 56 5M-53 -3V-11M-34 -10V-19M-14 -13V-26M6 -10V-20M27 -3V-13',
  'currentColor',
  2
)
export const windowFrame = fade(
  line(
    'M-24 -41V40M-18 -41V40M70 -41V40M76 -41V40M-90 18H100M-90 -16H100M25 -40V18',
    'currentColor',
    2
  ),
  0.5
)
export const boat =
  fill('M-20 7H23L14 15H-11ZM-2 -17L-14 4H-2ZM1 -14Q14 -9 14 4H1Z') +
  line('M0 -18V7M1 -17L8 -15 1 -13', accent)
export const house =
  fill('M-16 0L0 -12 16 0H12V11H-12V0Z') +
  line('M-18 1L0 -13 18 1') +
  fill('M-7 2H-2V7H-7ZM2 2H6V7H2Z', accent)
export const tower = repeat(3, (i) => at(gate, 0, i * 9 - 9, 0.69 + 0.17 * i)) + dot(0, -10, 2)
export const steps = repeat(7, (i) =>
  line(`M${-15 - 6 * i} ${i * 4}h${30 + 12 * i}`, 'currentColor', 1.8)
)
export const fan = radial(fill('M0 0Q-11 -5 -3 -11Q6 -12 0 0'), 3) + dot(0, 0, 2)
export const bell = fill('M-8 5L-6 0Q-6 -9 0 -8Q6 -9 6 0L8 5Z') + dot(0, 8, 2) + ring(1.5, 0, -9)
export const sun = dot(0, 0, 6) + radial(line('M0 -8V-11'), 12)
export const wall = fill(
  'M-66 32V-6H-56V0H-46V-6H-36V0H-26V-6H-16V0H-6V-6H6V0H16V-6H26V0H36V-6H46V0H56V-6H66V32Z'
)
export const falls =
  hills +
  mirror(
    fill('M4 41L14 -8 27 -16 44 -10 49 3 97 12V42Z', 'currentColor', 0.45) +
      line('M8 14L5 32M12 20V31', accent)
  )
export const cliffs =
  falls +
  mirror(fill('M16 12V-6L22 -13 19 -23 28 -32 38 -25 41 -16 50 -8 58 18Z', 'currentColor', 0.65))
export const rose = flower(7) + at(spiral, 0, 0, 0.62)
export const spiralWind = line(
  'M-32 -3H8Q18 -3 18 -8C18 -13 11 -11 12 -8M33 1H-12Q-21 1 -21 6T-14 7M-7 5H10'
)
export const slash = fill('M-30 5Q0 -6 30 -6Q12 -2 -30 5Z')
export const halo = ring(11) + ring(7, 0, 0, accent) + ring(3)
export const chainLink = line('M-3 -4H3A4 4 0 0 1 3 4H-3A4 4 0 0 1 -3 -4Z', 'currentColor', 2.5)
export const sword = at(blade, 0, 0, 0.44, -90)
export const hand = fill(
  'M-9 4L-13 -2Q-13 -5 -10 -4L-7 -1L-9 -9Q-8 -11 -6 -10L-3 -4L-4 -11Q-2 -13 -1 -11L1 -4L2 -10Q4 -12 5 -10V-3L8 -7Q11 -8 10 -5L7 6L4 10H-6Z'
)
export const beams = radial(line('M0 -8V-29'), 18)
export const snow = repeat(36, (i) =>
  dot(((i * 71) % 185) - 89, ((i * 19) % 76) - 38, (i % 3) * 0.52 + 0.45)
)
export const cloud = line(
  'M-9 6a5 5 0 0 1 0 -10A7 7 0 0 1 4 -5C18 -8 17 5 10 5H-9Q-4 3 1 2C6 1 5 -5 1 -3'
)
export const frame = line('M-13 -7H13V7H-13ZM-9 0H9') + mirror(dot(10, 0, 1.5))
export const fork = line('M0 11V-10M-7 -7V1H7V-7') + mirror(fill('M-10 -6L-7 -10 -4 -6Z', accent))
export const hat =
  fill('M-18 2Q-18 5 0 5T18 2L10 0Q9 -8 0 -8Q-9 -8 -10 0Z') + line('M-10 -1Q0 1 10 -1', accent, 2)
export const flag = line('M-6 10V-10') + fill('M-6 -10L11 -5 -6 1Z', accent)
export const paw = dot(0, 4, 5, 'currentColor') + points(1) + at(points(3, 6, 2), 0, -5)
export const vase =
  fill('M-5 -9H5L3 -3C10 2 8 7 5 10H-5C-8 7 -10 2 -3 -3Z') + line('M-5 -6H5M-5 4H5', accent, 2)
