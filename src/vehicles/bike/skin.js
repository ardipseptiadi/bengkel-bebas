// Applies the player's colors and finishes to the motorcycle materials.
import { drawStickers } from './stickers.js';
import { paintFinish, rimFinish, setPlate } from '../car/skin.js';

const FORK = { silver: ['#dfe3e6', 0.1], gold: ['#d9a02c', 0.2], black: ['#1b1c1f', 0.35] };

export function applyColors(M, c) {
  paintFinish(M.body, c.finish);
  M.body.color.set(c.paint);
  M.U.c2.value.set(c.c2);
  M.U.liv.value = +c.livery;
  if (+c.livery == 5) drawStickers(M.U.stickers, c);
  M.rim.color.set(c.rimCol);
  rimFinish(M.rim);
  M.fork.color.set(FORK[c.forkCol][0]);
  M.fork.roughness = FORK[c.forkCol][1];
  M.spring.color.set(c.springCol);
  M.saddle.color.set(c.seatCol);
  M.cal.color.set(c.cal);
  M.beam.color.set(c.headCol);
  M.beam.emissive.set(c.headCol);
  M.helmet.color.set(c.paint); // the rider matches the bike
  M.glass.color.set('#66767a');
  M.glass.opacity = 0.5;
  setPlate(M, c.plate);
}
