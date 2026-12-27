// Hand-inked brass, bookcloth and woodcuts. Small marks still have different
// silhouettes and readable symbols when the sound is muted or colours flatten.
import { icon } from './icons.ts';
import { type Spirit } from './world.ts';

const rose =
  '<path fill="#f3bf63" d="M0-9L3-4 9-5 7 0 9 5 3 4 0 9-3 4-9 5-7 0-9-5-3-4Z"/><circle fill="#9e2931" r="3"/>';
export function fillet() {
  const sprig = `<path fill="none" stroke="#d64c34" stroke-width="1.7" d="M2 17Q18 22 32 9M12 18L15 10"/>
    <path fill="#2b6655" d="M26 14Q16 10 21 3Q27 6 26 14M13 18Q6 16 6 9Q14 9 13 18M22 17Q31 12 35 17Q31 22 22 17M33 8Q34 0 41 2Q40 9 33 8"/>
    <path fill="#be392d" d="M34 10Q25 6 27 2L30 5 32 1 36 6Z"/>
    <circle cx="18" cy="12" r="2.1" fill="#c87834"/>`;
  return `<svg class="bough" aria-hidden="true" viewBox="0 0 46 24">${sprig}</svg>`;
}
export function yoke() {
  return `<svg class="w-shaft" viewBox="0 0 188 52" aria-hidden="true">
    <path fill="none" stroke="#442331" stroke-width="6" d="M19-4L27 27M169-4L161 27M94-8V20"/>
    <path fill="none" stroke="#d6984e" stroke-width="2.5" d="M19-4L27 27M169-4L161 27M94-8V20"/>
    <path fill="#834033" stroke="#2b1d28" stroke-width="3" d="M12 17L85 10 94 4 103 10 176 17 185 29 172 36 97 29 22 36 3 29Z"/>
    <path fill="none" stroke="#ffce76" stroke-width="2" d="M8 28L17 21 81 15 94 9 107 15 171 21 180 28M25 29L91 23 163 29"/>
    <g transform="translate(94 19)">${rose}</g>
    <path fill="none" stroke="#d8a85f" stroke-width="4" d="M32 30V42M153 30V42M94 30V56"/>
  </svg>`;
}
export function castBell(who: Spirit, earned: boolean) {
  const brass = earned ? '#f8af46' : '#d9b286',
    shade = earned ? '#ae4f2c' : '#725555';
  return `<i class="${earned ? 'earned' : ''}">
    <svg viewBox="0 0 72 83" class="brass" aria-hidden="true">
      <path d="M30 9Q36-3 42 9L40 17H32Z" fill="#dca352" stroke="#271e2b" stroke-width="2.6"/>
      <circle cx="36" cy="68" r="8" fill="#ecaf53" stroke="#291d2c" stroke-width="2"/>
      <path fill="${shade}" stroke="#342437" stroke-width="2" d="M5 65L7 57Q15 52 16 24Q19 11 36 11Q54 11 55 24Q56 52 65 57L68 65Q37 74 5 65Z"/>
      <path fill="${brass}" d="M7 61L11 55Q17 51 18 24Q20 12 36 13Q49 12 52 22L57 53 62 59Q43 67 7 61"/>
      <path fill="#ffefbb" d="M23 51L25 29Q27 19 34 17Q18 15 18 51ZM10 58Q19 55 40 56Q51 56 60 59L12 60Z"/>
      <path fill="none" stroke="${shade}" stroke-width="1.8" d="M16 49Q32 46 56 49M19 24Q35 19 53 24"/>
      <circle cx="36" cy="36" r="17" fill="${earned ? '#862534' : '#253746'}" stroke="#fed68f" stroke-width="1.7"/>
      ${earned ? '<path fill="#fff5c3" d="M57 5L60 13 67 16 60 18 57 26 55 18 47 16 55 13Z"/>' : ''}
    </svg>
    ${icon(who)}
    ${earned ? '<b aria-hidden="true">✓</b>' : ''}
  </i>`;
}
const instruments = {
  map: `<path d="M7 15L22 7 41 15 57 7 58 47 42 56 23 49 6 58Z" stroke="#321929" fill="#d48551" stroke-width="3"/>
    <path d="M7 16L22 9 39 15 55 9V46L42 53 22 46 8 55Z" fill="#ffe6aa"/>
    <path d="M22 9L40 15 41 53 22 46Z" fill="#e1ae70"/>
    <path fill="#337272" d="M8 35L14 27 27 30 39 42 55 40 55 45 38 46 24 33 16 32 8 40Z"/>
    <path stroke="#84312c" stroke-width="2.5" stroke-dasharray="3.3 2" fill="none" d="M12 46Q31 47 32 32T47 20"/>
    <path stroke="#ad372c" stroke-width="3" d="M43 17L52 26M52 17L43 26"/>
    <path fill="#315855" d="M10 24L15 15 20 24Z M37 33L42 27 47 33Z"/>
    <circle cx="13" cy="46" r="3" fill="#a63426"/>`,
  journal: `<path fill="#51212c" stroke="#271928" stroke-width="2" d="M10 13Q10 7 18 7H54V56H15Q10 56 10 49Z"/>
    <path d="M16 48H52V55H15Q10 51 16 48" fill="#ffebbc"/>
    <path fill="#a53030" stroke="#48182c" stroke-width="2" d="M11 12Q11 5 18 5H54V48H15L11 50Z"/>
    <path fill="#64192c" d="M11 13Q11 4 21 6V48H14L11 52Z"/>
    <path stroke="#f1b650" stroke-width="2" fill="none" d="M23 9H50V44H23ZM13 16H19M13 37H19"/>
    <path fill="#ffc16c" d="M31 49H39V61L35 58 31 62Z"/>
    <g transform="translate(36 27)">${rose}</g>`,
  pause: `<path fill="#972531" stroke="#331828" stroke-width="2" d="M14-21H50V57L32 46 14 57Z"/>
    <path fill="none" stroke="#fcd078" stroke-width="2" d="M18-5V50L32 41 46 50V-5M18 9H46"/>
    <path fill="#ffebbd" d="M24 15H30V36H24ZM35 15H41V36H35Z"/>`,
};
export function instrument(art: keyof typeof instruments) {
  return `<svg viewBox="0 0 64 64" aria-hidden="true" class="wood-${art}">${instruments[art]}</svg>`;
}
export function bookmark() {
  return `<svg class="flyleaf" aria-hidden="true" viewBox="0 0 62 90">
    <path fill="#72202f" d="M4 0H58V90L31 74 4 90Z"/>
    <path fill="#b63a30" d="M9 0H52V81L31 68 9 81Z"/>
    <path d="M13 0V71L32 62 49 72V0" fill="none" stroke="#f2bc57" stroke-width="2" stroke-dasharray="3 2"/>
    <g transform="translate(31 35) scale(1.6)">${rose}</g>
  </svg>`;
}
