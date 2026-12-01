import { describe, expect, it } from 'vitest';
import { DRILLS } from '../data/drills';
import { FOUL_CASES, FORMATIONS, GAMES, POSITION_TASKS, SIM_STORIES } from '../data/games';
import { ALL_LESSONS, MODULES } from '../data/lessons';
import { FIELDS, type FormatId, type Pt } from '../lib/field';
import { judgeUnmark, makeOffsideScenario, makePassScenario, makeUnmarkScenario } from '../lib/generators';
import { evaluatePasses } from '../lib/field';
import { MEDALS } from '../lib/progress';
import type { Scene } from '../lib/scene';

const inside = (p: Pt, f: FormatId, m = 3) => p[0] >= -m && p[0] <= FIELDS[f].length + m && p[1] >= -m && p[1] <= FIELDS[f].width + m;
const scenePts = (s: Scene) => [...(s.actors ?? []).flatMap((a) => a.path), ...(s.ball ?? [])];

describe('percorso formativo', () => {
  it('copre tutti gli argomenti richiesti', () => {
    expect(MODULES.map((m) => m.id)).toEqual(['regole', 'campo', 'ruoli', 'tecnica', 'movimenti', 'difesa', 'posizioni', 'schemi', 'formati', 'fairplay']);
  });
  it('id unici e quiz validi', () => {
    const ids = ALL_LESSONS.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const l of ALL_LESSONS) {
      expect(l.cards.length).toBeGreaterThan(1);
      expect(l.quiz.length).toBeGreaterThan(1);
      for (const q of l.quiz) {
        expect(q.answer).toBeGreaterThanOrEqual(0);
        expect(q.answer).toBeLessThan(q.options.length);
        expect(q.explain.length).toBeGreaterThan(5);
      }
    }
  });
  it('scene delle lezioni dentro il campo', () => {
    for (const l of ALL_LESSONS) for (const c of l.cards) if (c.scene) for (const p of scenePts(c.scene)) expect(inside(p, c.scene.format ?? 11), `${l.id} ${c.title}`).toBe(true);
  });
  it('medaglia fair play collegata a lezioni esistenti', () => {
    expect(['fp-1', 'fp-2', 'fp-3'].every((id) => ALL_LESSONS.some((l) => l.id === id))).toBe(true);
    expect(new Set(MEDALS.map((m) => m.id)).size).toBe(MEDALS.length);
  });
});

describe('minigiochi', () => {
  it('8 minigiochi', () => expect(GAMES).toHaveLength(8));
  it('moduli coerenti per ogni formato', () => {
    for (const f of [5, 7, 9, 11] as FormatId[])
      for (const fm of FORMATIONS[f]) {
        expect(fm.attack.length).toBe(f);
        expect(fm.defense.length).toBe(f);
        expect(fm.roles.length).toBe(f);
        for (const p of [...fm.attack, ...fm.defense]) expect(inside(p, f, 0)).toBe(true);
      }
  });
  it('compiti di posizione con partenza fuori dal bersaglio', () => {
    for (const t of POSITION_TASKS) {
      const { x, y, w, h } = t.target;
      const inTarget = t.start[0] >= x && t.start[0] <= x + w && t.start[1] >= y && t.start[1] <= y + h;
      expect(inTarget, t.prompt).toBe(false);
    }
  });
  it('falli e simulazioni con risposte valide', () => {
    for (const c of FOUL_CASES) expect(c.answer).toBeLessThan(c.options.length);
    for (const s of SIM_STORIES) for (const st of s.steps) expect(st.options.filter((o) => o.correct)).toHaveLength(1);
  });
  it('generatori producono situazioni risolvibili', () => {
    for (let i = 0; i < 200; i++) {
      const d = ((i % 3) + 1) as 1 | 2 | 3;
      const ps = makePassScenario(d);
      expect(evaluatePasses(ps.ball, ps.mates, ps.opponents, ps.field, ps.radius).some((e) => e.open)).toBe(true);
      const os = makeOffsideScenario(d);
      expect(typeof os.answer).toBe('boolean');
      const us = makeUnmarkScenario(d);
      expect(judgeUnmark(us, us.you).ok).toBe(false); // la posizione iniziale è marcata
    }
  });
});

describe('allenamento', () => {
  it('esercizi completi con sicurezza', () => {
    for (const d of DRILLS) {
      expect(d.steps.length).toBeGreaterThan(2);
      expect(d.safety.length).toBeGreaterThan(0);
      expect(d.minAge).toBeLessThanOrEqual(d.maxAge);
      for (const p of scenePts(d.scene)) expect(inside(p, d.scene.format ?? 11)).toBe(true);
    }
  });
  it('ogni età 6-12 ha almeno 5 esercizi', () => {
    for (let a = 6; a <= 12; a++) expect(DRILLS.filter((d) => a >= d.minAge && a <= d.maxAge).length).toBeGreaterThanOrEqual(5);
  });
});
