/** `odds` are [leader, middle, last], so the back of the pack draws the strong ones. */
export const ITEMS = {
  spool: { name: 'Quick Spool', odds: [3, 6, 4], uses: 1, hint: 'A burst of speed. Clears batting in a zip cut.' },
  triple: { name: 'Triple Spool', odds: [0, 3, 7], uses: 3, hint: 'Three bursts.' },
  pin: { name: 'Pin Dart', odds: [2, 5, 2], uses: 1, hint: 'Flies up the road in your lane.' },
  moth: { name: 'Homing Moth', odds: [0, 5, 5], uses: 1, hint: 'Hunts the racer ahead of you.' },
  yarn: { name: 'Yarn Ball', odds: [2, 4, 2], uses: 1, hint: 'Rolls ahead, swinging hem to hem.' },
  beads: { name: 'Bead Spill', odds: [7, 3, 0], uses: 1, hint: 'Drops three beads behind you.' },
  thimble: { name: 'Thimble', odds: [7, 3, 1], uses: 1, hint: 'Stops the next hit for nine seconds.' },
  ripper: { name: 'Seam Ripper', odds: [1, 3, 3], uses: 1, hint: 'Undoes every rival seam for 240 metres.' },
  gold: { name: 'Gold Bobbin', odds: [0, 2, 6], uses: 1, hint: 'Sews a triple seam under you for six seconds.' },
  iron: { name: 'Steam Iron', odds: [0, 0, 6], uses: 1, hint: 'Flatten everyone on the road ahead.' },
  patch: { name: 'Patch Kit', odds: [4, 3, 1], uses: 1, hint: 'Sews your double seam down the chalk line for 200 metres.' },
  magnet: { name: 'Pin Magnet', odds: [0, 4, 5], uses: 1, hint: 'Hauls you up to the racer ahead.' },
  starch: { name: 'Starch Spray', odds: [0, 3, 3], uses: 1, hint: 'Nobody within 60 metres ahead can drift for five seconds.' },
  mothballs: { name: 'Mothballs', odds: [0, 1, 4], uses: 1, hint: 'Every racer ahead drops what they hold.' },
};
