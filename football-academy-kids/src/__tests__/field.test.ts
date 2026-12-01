import { describe, expect, it } from 'vitest';
import { checkOffside, evaluatePasses, FIELDS, keeperPositionScore, laneBlocker } from '../lib/field';

const f11 = FIELDS[11];
const defs: [number, number][] = [[103, 34], [85, 30], [80, 40]]; // portiere + 2 difensori → penultimo a x=85

describe('fuorigioco (IFAB Regola 11)', () => {
  it('oltre penultimo e pallone nella metà avversaria = fuorigioco', () => {
    expect(checkOffside({ attacker: [90, 34], ball: [70, 30], defenders: defs, field: f11 }).offside).toBe(true);
  });
  it('in linea con il penultimo = regolare', () => {
    expect(checkOffside({ attacker: [85, 38], ball: [70, 30], defenders: defs, field: f11 }).offside).toBe(false);
  });
  it('dietro il pallone = regolare', () => {
    expect(checkOffside({ attacker: [90, 34], ball: [92, 30], defenders: defs, field: f11 }).offside).toBe(false);
  });
  it('nella propria metà campo = regolare', () => {
    expect(checkOffside({ attacker: [50, 34], ball: [30, 30], defenders: [[52, 34], [40, 30]], field: f11 }).offside).toBe(false);
  });
  it('il portiere conta come avversario', () => {
    // Portiere uscito a x=60: i due difensori sulla linea di porta diventano ultimo e penultimo
    expect(checkOffside({ attacker: [93, 34], ball: [70, 30], defenders: [[60, 34], [97, 30], [94, 40]], field: f11 }).offside).toBe(false);
    expect(checkOffside({ attacker: [96, 34], ball: [70, 30], defenders: [[60, 34], [97, 30], [94, 40]], field: f11 }).offside).toBe(true);
  });
  it('nessun fuorigioco su rimessa laterale, angolo e rinvio', () => {
    for (const restart of ['rimessa-laterale', 'calcio-angolo', 'rimessa-fondo'] as const)
      expect(checkOffside({ attacker: [95, 34], ball: [70, 68], defenders: defs, field: f11, restart }).offside).toBe(false);
  });
  it('calcio a 7 (Pulcini): mai fuorigioco', () => {
    expect(checkOffside({ attacker: [53, 17], ball: [30, 17], defenders: [[54, 17], [35, 17]], field: FIELDS[7] }).offside).toBe(false);
  });
  it('calcio a 9 (Esordienti): solo in area di rigore', () => {
    const f9 = FIELDS[9];
    const d: [number, number][] = [[64, 22], [45, 22]];
    expect(checkOffside({ attacker: [50, 22], ball: [35, 22], defenders: d, field: f9 }).offside).toBe(false);
    expect(checkOffside({ attacker: [58, 22], ball: [35, 22], defenders: [[64, 22], [54, 22]], field: f9 }).offside).toBe(true);
  });
});

describe('linee di passaggio', () => {
  it('rileva avversario sulla traiettoria', () => {
    expect(laneBlocker([10, 10], [30, 10], [[20, 11]])).toEqual([20, 11]);
    expect(laneBlocker([10, 10], [30, 10], [[20, 20]])).toBeNull();
  });
  it('valuta i compagni liberi', () => {
    const ev = evaluatePasses([30, 34], [[45, 34], [45, 50]], [[38, 34], [103, 34]], f11);
    expect(ev[0].open).toBe(false);
    expect(ev[1].open).toBe(true);
  });
});

describe('portiere', () => {
  it('sulla bisettrice il rapporto angolare è ~0', () => {
    const s = keeperPositionScore([16, 34], [2, 34], f11, false);
    expect(s.angleRatio).toBeLessThan(0.05);
    expect(s.depth).toBeCloseTo(2);
  });
  it('fuori angolo ha rapporto alto', () => {
    expect(keeperPositionScore([16, 20], [1, 40], f11, false).angleRatio).toBeGreaterThan(1);
  });
});

import { evaluateShot } from '../lib/field';
describe('tiro in porta', () => {
  const gk = { pos: [103.5, 34] as [number, number], gk: true };
  it('tiro vicino all’angolo lontano = gol', () => {
    expect(evaluateShot([93, 34], true, [gk], f11).outcome).toBe('goal');
  });
  it('tiro da lontanissimo = parato', () => {
    expect(evaluateShot([50, 34], true, [gk], f11).outcome).toBe('saved');
  });
  it('difensore sulla traiettoria = respinto', () => {
    const r = evaluateShot([85, 34], true, [gk, { pos: [94, 33], gk: false }], f11);
    expect(r).toMatchObject({ outcome: 'blocked', by: 1 });
  });
  it('mira all’angolo opposto al portiere', () => {
    expect(evaluateShot([93, 34], true, [{ pos: [104, 36], gk: true }], f11).target[1]).toBeLessThan(34);
  });
});
