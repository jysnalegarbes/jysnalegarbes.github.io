/*
  In Progress: the Hallway (chosen 2026-11-28; the card loop and the
  other four layouts are in lab/portfolio/in-progress/03-layouts).
  Mounts the hallway over the page and, with ?tweak, its settings panel
  (src/config/in-progress-layouts.json, saved via /__in-progress-layouts).
  Option under review (2026-12-14): ?layout=ring, the swarm → ring
  (ring.ts). The panel's switch picks the option (URL only, never saved).
*/
import defaults from '../../config/in-progress-layouts.json';
import { readItems, type LayoutSettings } from './common';
import { mountHallway, type HallwayOptions } from './hallway';
import { mountRing } from './ring';
import { mountWind } from './wind';

export function mountHallwayPage(root: HTMLElement, options: HallwayOptions = {}) {
  const settings: LayoutSettings = structuredClone(defaults);
  const params = new URLSearchParams(location.search);
  const lp = params.get('layout');
  const option = lp === 'ring' ? 'ring' : lp === 'wind' ? 'wind' : 'hallway';
  const stage = document.createElement('div');
  stage.className = 'ipx-stage';
  root.classList.add('is-layout');
  root.append(stage);
  const layout =
    option === 'ring'
      ? mountRing(stage, readItems(root), settings)
      : option === 'wind'
        ? mountWind(stage, readItems(root), settings)
        : mountHallway(stage, readItems(root), settings, options);

  if (params.has('tweak')) {
    import('../config-pane').then(({ mountConfigPane }) => {
      mountConfigPane({
        title: `In Progress · ${option}`,
        settings,
        saved: structuredClone(defaults),
        saveUrl: import.meta.env.DEV ? '/__in-progress-layouts' : null,
        side: 'left',
        switches: [
          { param: 'layout', label: 'layout', options: { Hallway: 'hallway', 'Swarm → ring': 'ring', 'Paper in the wind': 'wind' }, value: option },
        ],
        build(pane) {
          if (option === 'wind') {
            const r = settings.wind;
            pane.addBinding(r, 'count', { label: 'cards', min: 8, max: 48, step: 1 });
            pane.addBinding(r, 'size', { label: 'card (vh)', min: 0.12, max: 0.5, step: 0.01 });
            pane.addBinding(r, 'perspective', { min: 500, max: 3000, step: 10 });
            pane.addBinding(r, 'spread', { label: 'how wide they fan', min: 0.4, max: 1.8, step: 0.01 });
            pane.addBinding(r, 'life', { label: 'seconds centre → edge', min: 8, max: 90, step: 1 });
            pane.addBinding(r, 'radius', { label: 'wind reach', min: 0.08, max: 0.6, step: 0.01 });
            pane.addBinding(r, 'force', { label: 'wind strength', min: 0, max: 3, step: 0.05 });
            pane.addBinding(r, 'flutter', { label: 'idle sway', min: 0, max: 3, step: 0.05 });
            pane.addBinding(r, 'wheel', { label: 'wheel boost', min: 0, max: 4, step: 0.05 });
            return;
          }
          if (option === 'ring') {
            const r = settings.ring;
            pane.addBinding(r, 'count', { label: 'cards', min: 8, max: 48, step: 1 });
            pane.addBinding(r, 'radius', { label: 'ring radius', min: 0.12, max: 0.6, step: 0.01 });
            pane.addBinding(r, 'size', { label: 'card (vh)', min: 0.15, max: 0.5, step: 0.01 });
            pane.addBinding(r, 'tilt', { label: 'view from above', min: 0, max: 40, step: 1 });
            pane.addBinding(r, 'perspective', { min: 500, max: 3000, step: 10 });
            pane.addBinding(r, 'scatter', { label: 'swarm spread', min: 0.4, max: 1.6, step: 0.01 });
            pane.addBinding(r, 'fall', { label: 'drift down px/s', min: 0, max: 300, step: 1 });
            pane.addBinding(r, 'tumble', { label: 'spin speed', min: 0, max: 3, step: 0.05 });
            pane.addBinding(r, 'paper', { label: 'swarm card scale', min: 0.4, max: 1.2, step: 0.01 });
            pane.addBinding(r, 'gather', { label: 'scroll to gather px', min: 400, max: 4000, step: 10 });
            pane.addBinding(r, 'spin', { label: 'spin per 100px', min: 0, max: 30, step: 0.5 });
            pane.addBinding(r, 'idle', { label: 'idle spin deg/s', min: 0, max: 30, step: 0.5 });
            pane.addBinding(r, 'wobble', { label: 'wobble amount', min: 0, max: 1.6, step: 0.05 });
            pane.addBinding(r, 'wobbleAt', { label: 'wobble after px', min: 0, max: 4000, step: 10 });
            pane.addBinding(r, 'wobbleSpeed', { label: 'wobble roll speed', min: 0, max: 3, step: 0.05 });
            pane.addBinding(r, 'chroma', { label: 'motion smear', min: 0, max: 2.5, step: 0.05 });
            pane.addBinding(r, 'wheel', { min: 0.2, max: 4, step: 0.05 });
            pane.addBinding(r, 'smoothing', { min: 0, max: 0.6, step: 0.01 });
            return;
          }
          const s = settings.hallway;
          pane.addBinding(s, 'perspective', { min: 300, max: 2000, step: 10 });
          pane.addBinding(s, 'depth', { label: 'spacing px', min: 200, max: 1200, step: 10 });
          pane.addBinding(s, 'width', { label: 'width (vw)', min: 0.4, max: 2, step: 0.01 });
          pane.addBinding(s, 'angle', { label: 'wall angle', min: 20, max: 90, step: 1 });
          pane.addBinding(s, 'size', { label: 'image (vh)', min: 0.2, max: 0.7, step: 0.01 });
          pane.addBinding(s, 'look', { label: 'head turn deg', min: 0, max: 20, step: 0.5 });
          pane.addBinding(s, 'wheel', { min: 0.2, max: 4, step: 0.05 });
          pane.addBinding(s, 'smoothing', { min: 0, max: 0.6, step: 0.01 });
        },
        onChange: () => layout.refresh(),
      });
    });
  }
  return layout;
}
