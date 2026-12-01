import { describe, expect, it } from 'vitest';
import { adaptiveDifficulty, applyEvent, createProfile, dailyMissions, levelInfo, starsFor, xpForNext } from '../lib/progress';

const d = (s: string) => new Date(`${s}T10:00:00`);

describe('livelli', () => {
  it('calcola livello e avanzamento', () => {
    expect(levelInfo(0).level).toBe(1);
    expect(levelInfo(xpForNext(1)).level).toBe(2);
    expect(levelInfo(xpForNext(1) + xpForNext(2) + 5)).toMatchObject({ level: 3, into: 5 });
  });
  it('stelle', () => {
    expect(starsFor(5, 5)).toBe(3);
    expect(starsFor(3, 5)).toBe(2);
    expect(starsFor(1, 5)).toBe(1);
    expect(starsFor(0, 5)).toBe(0);
  });
});

describe('difficoltà adattiva', () => {
  it('parte dall’età', () => {
    expect(adaptiveDifficulty(6)).toBe(1);
    expect(adaptiveDifficulty(9)).toBe(2);
    expect(adaptiveDifficulty(12)).toBe(3);
  });
  it('sale con buoni risultati e scende con risultati scarsi', () => {
    const base = { played: 3, correct: 0, total: 0, best: 0 };
    expect(adaptiveDifficulty(8, { ...base, recent: [1, 0.9, 1] })).toBe(3);
    expect(adaptiveDifficulty(8, { ...base, recent: [0.2, 0.2] })).toBe(1);
  });
});

describe('missioni', () => {
  it('3 missioni diverse e deterministiche', () => {
    const a = dailyMissions('2026-12-01', 'x');
    expect(a).toHaveLength(3);
    expect(new Set(a.map((m) => m.kind)).size).toBe(3);
    expect(dailyMissions('2026-12-01', 'x')).toEqual(a);
  });
});

describe('eventi', () => {
  it('lezione dà XP, medaglia e non duplica XP pieni', () => {
    const p = createProfile('Leo', 8, undefined, d('2026-12-01'));
    const r = applyEvent(p, { type: 'lesson', id: 'reg-1', stars: 3 }, d('2026-12-01'));
    expect(r.xpGained).toBeGreaterThanOrEqual(55);
    expect(r.newMedals.map((m) => m.id)).toContain('first-lesson');
    const again = applyEvent(r.profile, { type: 'lesson', id: 'reg-1', stars: 3 }, d('2026-12-01'));
    expect(again.xpGained - again.completedMissions.reduce((a, m) => a + m.reward, 0)).toBe(5);
    expect(p.xp).toBe(0); // immutabile
  });
  it('serie di giorni', () => {
    let p = createProfile('Mia', 7, undefined, d('2026-12-01'));
    p = applyEvent(p, { type: 'drill', id: 'slalom' }, d('2026-12-01')).profile;
    p = applyEvent(p, { type: 'drill', id: 'slalom' }, d('2026-12-02')).profile;
    expect(p.streak.count).toBe(2);
    p = applyEvent(p, { type: 'drill', id: 'slalom' }, d('2026-12-05')).profile;
    expect(p.streak.count).toBe(1);
  });
  it('statistiche dei giochi', () => {
    const p = createProfile('Sam', 10);
    const r = applyEvent(p, { type: 'game', id: 'fuorigioco', correct: 5, total: 5, stars: 3 });
    expect(r.profile.games.fuorigioco).toMatchObject({ played: 1, best: 3, recent: [1] });
    expect(r.newMedals.map((m) => m.id)).toContain('var');
  });
  it('età limitata a 6-12 e soprannome ripulito', () => {
    expect(createProfile('  ', 3)).toMatchObject({ age: 6, nickname: 'Campione' });
    expect(createProfile('Nome lunghissimo davvero', 15).nickname.length).toBeLessThanOrEqual(16);
  });
});
