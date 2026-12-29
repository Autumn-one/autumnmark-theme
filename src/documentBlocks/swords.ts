import { accent, at, dot, fill, line, paper } from './drawing'

const grip =
  line('M-26 0H-14', 'currentColor', 3.6) +
  line('M-24 -1.4L-22 1.4L-20 -1.4L-18 1.4L-16 -1.4', accent, 1) +
  dot(-26, 0, 2.2) + dot(-26.4, -.4, .8, paper)

const collar = fill('M-17 0L-14 -3L-8 0L-14 3Z', accent) + dot(-14, 0, 1.6, 'currentColor') + dot(-14.4, -.45, .76, paper)

export const jian = grip +
  fill('M-14 -2.7L19 -1.9L29 0L19 1.9L-14 2.7Z') +
  fill('M-13 -2L18 -1.4L26 0H-13Z', paper, .8) +
  fill('M-10 0L-6 -1.2L13 0L-6 1.2Z', accent) +
  line('M-11 1.7L19 1.2L27 0', paper, .6) +
  fill('M-16 0Q-17 -5 -9 -7L-12 -3L-7 0L-12 3L-9 7Q-17 5 -16 0Z', accent) +
  line('M-11 -5L-14 0L-11 5', 'currentColor', 1) + collar

export const katana = grip +
  fill('M-15 -2Q11 0 29 -5Q25 2 -15 2.5Z') +
  fill('M-14 0Q15 1 27 -4Q16 1 -14 1.8Z', paper) +
  line('M-13 -1Q9 .4 22 -2', accent, .55) +
  line('M-14 -5Q-12 0 -14 5', accent, 2.6) +
  line('M-14 -3V3', 'currentColor', .85) + dot(-11, 0, 1.4)

export const broadsword = grip +
  fill('M-15 -4H17L28 0L17 4H-15Z') +
  fill('M-13 -3H16L25 0H-13Z', paper, .68) +
  fill('M-12 -3L-3 -3L-7 0H-12ZM5 -3H9L6 0H2Z', paper, .73) +
  line('M-13 3H16L25 0', accent, .95) +
  line('M-12 -6L-15 0L-12 6', accent, 2.6) + collar

export const scoutBlade = grip +
  fill('M-15 -2.7H29L20 2.7H-15Z') +
  fill('M-13 0H23L20 2H-13Z', paper, .86) +
  line('M-8 -2L-11 2M0 -2L-3 2M8 -2L5 2M16 -2L13 2', accent, .9) +
  line('M-26 1Q-20 11 -14 2V-4', accent, 1.8)

export const swordSeal = at(jian, 0, 0, .44, -90)
