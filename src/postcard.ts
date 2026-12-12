import { type Journey } from './world.ts';
import { type Say, endingTitles } from './words.ts';
import { epilogue } from './story.ts';
import { plate, daisy, trim, grain } from './paint.ts';
import { coverPlate } from './view.ts';
import { reunion } from './reunion.ts';
import { bell } from './houses.ts';

// Render a wide illustration directly from the drawing routines. No screenshot,
// browser data, external image service or player identifier is included.
export function makeCard(s: Journey, t: Say) {
  const id = s.closing!;
  const title = endingTitles(t)[id];
  const quote = epilogue(t, id).split('.')[0] + '.';
  return plate(1280, 720, 1.125, (p) => {
    const gold = '#ffd380',
      cream = '#fff1c8';
    coverPlate(p, 'morning', 1280, 975);
    reunion(p, id, 1280, 975, 0.43);
    grain(p, 1280, 720, 0.74);
    const g = p.g;
    p.line('#f3b363c9', 1.8, 24, 24, 1256, 24, 1256, 696, 24, 696, 24, 24);
    p.line('#bb874dcc', 1.3, 31, 31, 1249, 31, 1249, 689, 31, 689, 31);
    for (const x of [28, 1252]) for (const y of [28, 692]) daisy(p, x, y, 1.47, '#ffa453', cream, 8);
    bell(p, 355, 95, 0.29, 0.02);
    for (const sign of [-1, 1]) {
      p.at(355, 144, sign, 1);
      p.line('#d89253', 1.5, 53, 0, 148, 0);
      p.star(gold, 58, 0, 7);
      p.star(gold, 148, 0, 7);
      p.up();
    }
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = '800 115px Alegreya, Georgia, serif';
    g.fillStyle = '#653229';
    g.fillText('Bellwood', 355, 252, 558);
    g.fillStyle = p.wash(197, 291, '#fffada', '#ffce7e');
    g.fillText('Bellwood', 355, 247, 558);
    g.fillStyle = gold;
    g.font = '700 51px Alegreya, Georgia, serif';
    g.fillText(title, 355, 355, 568);
    trim(p, 276, 415, 158, 20, '#cf8955');
    g.font = '500 33px "Alegreya Sans", sans-serif';
    g.fillStyle = cream;
    const rows: string[] = [];
    for (const part of quote.split(' ')) {
      if (!rows.length || g.measureText(rows.at(-1) + ' ' + part).width > 506) rows.push(part);
      else rows[rows.length - 1] += ' ' + part;
    }
    rows.forEach((v, i) => g.fillText(v, 355, 490 + i * 39, 550));
    for (let i = 0; i < 6; i++) {
      const px = 255 + i * 40;
      p.ring('#c48853', 1.5, px, 613, 11);
      if (i < s.memories.length) p.star(gold, px, 613, 8.5);
    }
    g.font = '700 20px "Alegreya Sans", sans-serif';
    g.fillStyle = gold;
    g.fillText(t('MAMINE OZVENY', 'MOTHER’S ECHOES'), 355, 652);
  });
}

export function downloadCard(s: Journey, t: Say) {
  const canvas = makeCard(s, t);
  const title = 'bellwood-' + s.closing;
  return new Promise<void>((resolve, reject) => {
    canvas.toBlob(
      (file) => {
        if (!file) return reject(new Error('Card unavailable'));
        const href = URL.createObjectURL(file);
        const a = document.createElement('a');
        a.href = href;
        a.download = title + (file.type === 'image/webp' ? '.webp' : '.png');
        a.click();
        window.setTimeout(() => URL.revokeObjectURL(href), 30000);
        resolve();
      },
      'image/webp',
      0.94
    );
  });
}
