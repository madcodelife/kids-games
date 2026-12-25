// One tune per game. Melodies are written in C and moved to each game's key.
// Notes are 'name:beats'; every bar adds up to four beats.
(() => {
  const v = (list, more = {}) => list.map(([chord, mel = '']) => ({ chord, mel, ...more }));
  const rest = (c, more = {}) => v(c.split(' ').map(x => [x]), { level: .75, ...more });
  const RAIL = [['C', 'g4:.5 c5:.5 e5:1 d5:.5 c5:.5 d5:1'], ['Am', 'c5:1 a4:1 r:2'], ['F', 'a4:.5 c5:.5 f5:1 e5:.5 d5:.5 e5:1'], ['G', 'd5:2 r:2'], ['C', 'g4:.5 c5:.5 e5:1 g5:1 e5:1'], ['Am', 'a5:1.5 g5:.5 e5:1 r:1'], ['G', 'd5:.5 e5:.5 d5:1 b4:.5 a4:.5 g4:1'], ['C', 'c5:2 r:2']];
  const RAIL2 = [['F', 'a5:1 c6:1 a5:1 f5:1'], ['C', 'g5:1.5 e5:.5 g5:1 r:1'], ['Dm', 'f5:1 a5:1 f5:1 d5:1'], ['G', 'g5:2 r:2'], ['F', 'a5:1 c6:1 a5:.5 g5:.5 f5:1'], ['Em', 'g5:1 e5:1 b4:1 r:1'], ['Dm', 'f5:.5 e5:.5 d5:.5 f5:.5 e5:.5 d5:.5 a4:1'], ['G', 'b4:1 d5:1 g5:1 r:1']];
  const RAIL3 = [['C', 'e5:3 r:1'], ['Am', 'c5:3 r:1'], ['F', 'a4:2 c5:2'], ['G', 'b4:3 r:1'], ['C', 'g4:2 e5:2'], ['Am', 'c5:3 r:1'], ['F', 'f5:1 e5:1 c5:1 a4:1'], ['G', 'd5:3 r:1']];
  window.SONGS = {
    // wooden toy railway: marimba, then a quiet harp verse
    rail: { bpm: 96, swing: .1, bars: [...v(RAIL, { perc: 1 }), ...v(RAIL2, { perc: 1, dbl: 'glock', mv: .85 }), ...v(RAIL3, { lead: 'harp', mv: .62, level: .7, thin: 1 }), ...rest('C F C G', { perc: .6 })] },
    // a morning drive around town
    city: { bpm: 108, swing: .12, key: 5, bars: [
      ...v([['C', 'e5:.5 g5:.5 e5:.5 c5:.5 g4:1 c5:1'], ['F', 'a4:.5 c5:.5 a4:1 f4:1 r:1'], ['C', 'e5:.5 g5:.5 e5:.5 c5:.5 e5:1 g5:1'], ['G', 'd5:1.5 b4:.5 g4:1 r:1'], ['Am', 'c5:.5 e5:.5 a5:1 g5:.5 e5:.5 c5:1'], ['F', 'a4:.5 c5:.5 f5:1 e5:.5 d5:.5 c5:1'], ['G', 'b4:.5 d5:.5 g5:1 d5:1 b4:1'], ['C', 'c5:1 g4:1 c5:1 r:1']], { perc: 1 }),
      ...v([['F', 'f5:1 a5:1 c6:1 a5:1'], ['C', 'g5:1 e5:1 c5:2'], ['F', 'f5:1 a5:1 g5:.5 f5:.5 e5:1'], ['G', 'd5:2 r:2'], ['Em', 'e5:1 g5:1 b5:1 g5:1'], ['Am', 'a5:1 e5:1 c5:2'], ['Dm', 'd5:.5 f5:.5 a5:1 f5:1 d5:1'], ['G', 'g5:1 d5:1 b4:1 r:1']], { lead: 'flute', mv: .5, perc: .8 }),
      ...rest('C Am F G', { perc: .8 })] },
    // chalk and paper: a music box with lots of air
    doodle: { bpm: 80, key: -5, bars: [
      ...v([['C', 'e6:1 g6:1 e6:2'], ['Am', 'c6:1 e6:1 a5:2'], ['F', 'c6:1.5 a5:.5 f5:1 a5:1'], ['G', 'b5:1 d6:1 r:2'], ['C', 'g5:1 c6:1 e6:2'], ['Am', 'e6:1.5 c6:.5 a5:2'], ['F', 'a5:1 c6:1 a5:1 f5:1'], ['G', 'g5:2 r:2']], { lead: 'glock', mv: .42 }),
      ...rest('F C Dm G'),
      ...v([['F', 'a5:2 c6:2'], ['C', 'g5:3 r:1'], ['F', 'f5:1 a5:1 c6:2'], ['G', 'd6:2 b5:2'], ['Am', 'c6:2 e6:1 c6:1'], ['Em', 'b5:2 g5:2'], ['F', 'a5:1 g5:1 f5:1 a5:1'], ['C', 'g5:2 r:2']], { lead: 'marimba', up: 12, dbl: 'glock', mv: .6 }),
      ...rest('C F C G', { thin: 1 })] },
    // busy little workshop
    factory: { bpm: 106, swing: .08, bars: [
      ...v([['C', 'c5:.5 c5:.5 e5:.5 g5:.5 e5:1 r:1'], ['Am', 'a4:.5 a4:.5 c5:.5 e5:.5 c5:1 r:1'], ['F', 'f5:.5 e5:.5 c5:.5 a4:.5 c5:1 r:1'], ['G', 'd5:.5 b4:.5 g4:.5 b4:.5 d5:1 r:1'], ['C', 'c5:.5 c5:.5 e5:.5 g5:.5 c6:1 g5:1'], ['Am', 'a5:.5 g5:.5 e5:.5 c5:.5 a4:1 r:1'], ['F', 'a4:.5 c5:.5 f5:.5 a5:.5 g5:.5 f5:.5 a4:1'], ['G', 'b4:.5 d5:.5 g5:1 g4:1 r:1']], { perc: 1.4 }),
      ...v([['F', 'c5:1 f5:.5 a5:.5 f5:2'], ['C', 'c5:1 e5:.5 g5:.5 e5:2'], ['G', 'b4:1 d5:.5 g5:.5 d5:2'], ['C', 'e5:1 g5:1 c5:2'], ['F', 'c5:1 f5:.5 a5:.5 c6:2'], ['Em', 'b5:1 g5:1 e5:2'], ['Dm', 'd5:.5 f5:.5 a5:1 f5:1 d5:1'], ['G', 'g5:1 d5:1 g4:1 r:1']], { perc: 1.2, dbl: 'glock', mv: .85 }),
      ...rest('C Am F G', { perc: 1.4, thin: 1 })] },
    // clay cars taking their time
    parking: { bpm: 92, swing: .16, key: -5, bars: [
      ...v([['C', 'e5:1 g5:.5 a5:.5 g5:1 e5:1'], ['Am', 'c5:1 d5:.5 e5:.5 c5:2'], ['F', 'a4:1 c5:1 d5:.5 c5:.5 a4:1'], ['G', 'b4:1 d5:1 r:2'], ['C', 'e5:1 g5:1 c6:.5 b5:.5 g5:1'], ['Am', 'a5:1 g5:.5 e5:.5 c5:2'], ['Dm', 'f5:.5 e5:.5 d5:1 a4:1 d5:1'], ['C', 'c5:2 r:2']], { perc: .9 }),
      ...v([['Am', 'a4:1 c5:1 e5:2'], ['Em', 'g5:1 e5:1 b4:2'], ['F', 'a4:1 c5:1 f5:2'], ['C', 'e5:1 c5:1 g4:2'], ['Am', 'a5:1 e5:1 c5:2'], ['Em', 'b4:1 e5:1 g5:2'], ['F', 'f5:.5 e5:.5 c5:1 a4:1 c5:1'], ['G', 'd5:2 r:2']], { lead: 'harp', mv: .85, perc: .5, thin: 1 }),
      ...rest('C F Dm G', { perc: .7 })] },
    // above the clouds: flute over harp
    plane: { bpm: 80, key: 5, bars: [
      ...v([['C', 'g4:1 c5:1 e5:2'], ['Am', 'e5:1.5 d5:.5 c5:2'], ['F', 'a4:1 c5:1 f5:2'], ['G', 'd5:3 r:1'], ['C', 'e5:1 g5:1 c6:2'], ['Em', 'b5:1.5 g5:.5 e5:2'], ['F', 'a5:1 g5:.5 f5:.5 c5:2'], ['G', 'd5:3 r:1']], { lead: 'flute', mv: .5 }),
      ...rest('C F C G'),
      ...v([['F', 'c6:2 a5:2'], ['C', 'g5:3 r:1'], ['Dm', 'a5:2 f5:2'], ['Am', 'e5:3 r:1'], ['F', 'f5:1 a5:1 c6:2'], ['C', 'g5:2 e5:2'], ['Dm', 'f5:1 e5:1 d5:2'], ['G', 'd5:2 r:2']], { lead: 'marimba', dbl: 'glock', mv: .7, perc: .4 }),
      ...rest('C Am F G', { thin: 1 })] },
    // long-distance train: steady wheels under a wide tune
    train: { bpm: 100, bars: [
      ...v([['C', 'c5:1 e5:1 g5:2'], ['F', 'a5:1.5 g5:.5 f5:2'], ['C', 'e5:1 g5:1 e5:1 c5:1'], ['G', 'd5:3 r:1'], ['Am', 'c5:1 e5:1 a5:2'], ['F', 'a5:1 g5:.5 f5:.5 c5:2'], ['G', 'd5:1 g5:1 b4:1 d5:1'], ['C', 'c5:3 r:1']], { perc: 1.2 }),
      ...v([['Am', 'e5:1.5 c5:.5 a4:2'], ['F', 'f5:1.5 c5:.5 a4:2'], ['C', 'e5:1 g5:1 c6:2'], ['G', 'b5:1 g5:1 d5:2'], ['Am', 'a5:1.5 e5:.5 c5:2'], ['F', 'a5:1 f5:1 c5:2'], ['Dm', 'd5:1 f5:1 a5:1 f5:1'], ['G', 'g5:3 r:1']], { lead: 'flute', mv: .5, perc: 1 }),
      ...rest('C F Am G', { perc: 1.1 })] },
    // bubbles
    wash: { bpm: 100, swing: .18, key: 5, bars: [
      ...v([['C', 'g4:.5 e5:.5 r:.5 e5:.5 d5:.5 c5:.5 g4:1'], ['F', 'a4:.5 f5:.5 r:.5 f5:.5 e5:.5 d5:.5 c5:1'], ['G', 'b4:.5 d5:.5 r:.5 g5:.5 d5:1 b4:1'], ['C', 'c5:.5 e5:.5 g5:1 r:2'], ['Am', 'a4:.5 e5:.5 r:.5 e5:.5 c5:1 a4:1'], ['Dm', 'd5:.5 f5:.5 r:.5 a5:.5 f5:1 d5:1'], ['G', 'g5:.5 d5:.5 b4:1 g4:.5 a4:.5 b4:1'], ['C', 'c5:2 r:2']], { perc: 1 }),
      ...rest('F C G C', { perc: .8 }),
      ...v([['F', 'c6:1 a5:1 f5:2'], ['C', 'g5:1 e5:1 c5:2'], ['G', 'b4:1 d5:1 g5:1 d5:1'], ['Am', 'c5:1 e5:1 a5:2'], ['F', 'a5:.5 g5:.5 f5:1 c5:2'], ['C', 'e5:1 g5:1 c5:2'], ['Dm', 'f5:.5 e5:.5 d5:1 a4:1 d5:1'], ['G', 'g4:1 b4:1 d5:1 r:1']], { dbl: 'glock', mv: .85, perc: .8 }),
      ...rest('C Am F G', { thin: 1, perc: .6 })] },
  };
})();
