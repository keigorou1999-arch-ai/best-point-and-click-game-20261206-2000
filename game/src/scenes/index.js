// The three scenes by id, so the game can move between them by name.
import { quayScene } from './quay.js';
import { stairScene } from './stair.js';
import { beaconScene } from './beacon.js';

export const SCENES = {
  quay: quayScene,
  stair: stairScene,
  beacon: beaconScene,
};
