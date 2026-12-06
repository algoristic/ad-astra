import { describe, expect, it } from 'vitest';
import { autoCombat, combatStrength } from '../src/p4a';

const side = (ships: number, combatPower = 10, supply = 1) => ({
  ships,
  strength: combatStrength(ships, combatPower, supply),
});
const even = { attacker: 1, defender: 1 };

/** Auto-combat against GDD M9 (B-D29), computed without any rendering (R8, AC5). */
describe('auto-combat (M9)', () => {
  it('K = ships × combat power per ship (with modifiers) × supply factor', () => {
    expect(combatStrength(4, 10, 1)).toBe(40);
    expect(combatStrength(4, 10 * 1.2, 0.7)).toBeCloseTo(33.6, 10);
  });

  it('the higher K × random factor wins; the winner loses K_loser / K_winner × 50 % of its ships', () => {
    expect(autoCombat(side(10), side(6), even, 0.5)).toEqual({
      winner: 'attacker',
      attackerLosses: 3,
      defenderLosses: 6,
    });
    expect(autoCombat(side(4), side(8), even, 0.5)).toEqual({
      winner: 'defender',
      attackerLosses: 4,
      defenderLosses: 2,
    });
  });

  it('the random factor can turn a close fight', () => {
    expect(autoCombat(side(5), side(5), { attacker: 1.1, defender: 0.9 }, 0.5).winner).toBe(
      'attacker',
    );
    expect(autoCombat(side(6), side(5), { attacker: 0.9, defender: 1.1 }, 0.5).winner).toBe(
      'defender',
    );
  });

  it('a tie of K × random factor goes to the defender', () => {
    expect(autoCombat(side(5), side(5), even, 0.5)).toEqual({
      winner: 'defender',
      attackerLosses: 5,
      defenderLosses: 3,
    });
  });

  it('modifiers and the supply factor enter K', () => {
    const far = { ships: 10, strength: combatStrength(10, 10, 0.7) };
    expect(autoCombat(far, side(8), even, 0.5).winner).toBe('defender');
    const strong = { ships: 7, strength: combatStrength(7, 10 * 1.3, 1) };
    expect(autoCombat(strong, side(8), even, 0.5).winner).toBe('attacker');
  });

  it('without defending ships the attacker wins without losses', () => {
    expect(autoCombat(side(1), side(0), even, 0.5)).toEqual({
      winner: 'attacker',
      attackerLosses: 0,
      defenderLosses: 0,
    });
  });

  it('the winner never loses more ships than it has', () => {
    const result = autoCombat(side(2, 10), side(2, 11), { attacker: 1.1, defender: 0.9 }, 1);
    expect(result.winner).toBe('attacker');
    expect(result.attackerLosses).toBe(2);
  });
});
