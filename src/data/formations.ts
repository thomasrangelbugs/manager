import type { FormationDefinition } from '../types/game'

export const FORMATIONS: FormationDefinition[] = [
  {
    key: '4-3-3',
    name: '4-3-3',
    slots: [
      { id: 'gk', label: 'GK', position: 'GK', x: 50, y: 92 },
      { id: 'rb', label: 'RB', position: 'RB', x: 82, y: 74 },
      { id: 'rcb', label: 'RCB', position: 'CB', x: 61, y: 77 },
      { id: 'lcb', label: 'LCB', position: 'CB', x: 39, y: 77 },
      { id: 'lb', label: 'LB', position: 'LB', x: 18, y: 74 },
      { id: 'cm-right', label: 'CM', position: 'CM', x: 67, y: 57 },
      { id: 'cm-left', label: 'CM', position: 'CM', x: 33, y: 57 },
      { id: 'am', label: 'AM', position: 'AM', x: 50, y: 49 },
      { id: 'rw', label: 'RW', position: 'RW', x: 80, y: 28 },
      { id: 'lw', label: 'LW', position: 'LW', x: 20, y: 28 },
      { id: 'st', label: 'ST', position: 'ST', x: 50, y: 18 },
    ],
  },
  {
    key: '4-4-2',
    name: '4-4-2',
    slots: [
      { id: 'gk', label: 'GK', position: 'GK', x: 50, y: 92 },
      { id: 'rb', label: 'RB', position: 'RB', x: 82, y: 75 },
      { id: 'rcb', label: 'RCB', position: 'CB', x: 61, y: 78 },
      { id: 'lcb', label: 'LCB', position: 'CB', x: 39, y: 78 },
      { id: 'lb', label: 'LB', position: 'LB', x: 18, y: 75 },
      { id: 'rm', label: 'RM', position: 'RM', x: 80, y: 52 },
      { id: 'cm-right', label: 'CM', position: 'CM', x: 60, y: 56 },
      { id: 'cm-left', label: 'CM', position: 'CM', x: 40, y: 56 },
      { id: 'lm', label: 'LM', position: 'LM', x: 20, y: 52 },
      { id: 'st-right', label: 'ST', position: 'ST', x: 58, y: 24 },
      { id: 'st-left', label: 'ST', position: 'ST', x: 42, y: 24 },
    ],
  },
  {
    key: '4-2-3-1',
    name: '4-2-3-1',
    slots: [
      { id: 'gk', label: 'GK', position: 'GK', x: 50, y: 92 },
      { id: 'rb', label: 'RB', position: 'RB', x: 82, y: 75 },
      { id: 'rcb', label: 'RCB', position: 'CB', x: 61, y: 78 },
      { id: 'lcb', label: 'LCB', position: 'CB', x: 39, y: 78 },
      { id: 'lb', label: 'LB', position: 'LB', x: 18, y: 75 },
      { id: 'dm-right', label: 'DM', position: 'DM', x: 61, y: 60 },
      { id: 'dm-left', label: 'DM', position: 'DM', x: 39, y: 60 },
      { id: 'rw', label: 'RW', position: 'RW', x: 80, y: 40 },
      { id: 'am', label: 'AM', position: 'AM', x: 50, y: 42 },
      { id: 'lw', label: 'LW', position: 'LW', x: 20, y: 40 },
      { id: 'st', label: 'ST', position: 'ST', x: 50, y: 20 },
    ],
  },
  {
    key: '3-5-2',
    name: '3-5-2',
    slots: [
      { id: 'gk', label: 'GK', position: 'GK', x: 50, y: 92 },
      { id: 'rcb', label: 'RCB', position: 'CB', x: 66, y: 78 },
      { id: 'cb', label: 'CB', position: 'CB', x: 50, y: 80 },
      { id: 'lcb', label: 'LCB', position: 'CB', x: 34, y: 78 },
      { id: 'rwb', label: 'RWB', position: 'RWB', x: 84, y: 56 },
      { id: 'cm-right', label: 'CM', position: 'CM', x: 62, y: 56 },
      { id: 'dm', label: 'DM', position: 'DM', x: 50, y: 62 },
      { id: 'cm-left', label: 'CM', position: 'CM', x: 38, y: 56 },
      { id: 'lwb', label: 'LWB', position: 'LWB', x: 16, y: 56 },
      { id: 'st-right', label: 'ST', position: 'ST', x: 58, y: 24 },
      { id: 'st-left', label: 'ST', position: 'ST', x: 42, y: 24 },
    ],
  },
]

export const BENCH_SLOT_IDS = Array.from({ length: 7 }, (_, index) => `bench-${index + 1}`)
