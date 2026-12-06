/** One side of an auto-combat: its ships and its combat strength K. */
export interface CombatSide {
  readonly ships: number;
  /** K = Σ(combat power per ship) × modifiers × supply factor (M9). */
  readonly strength: number;
}

export interface CombatResult {
  readonly winner: 'attacker' | 'defender';
  readonly attackerLosses: number;
  readonly defenderLosses: number;
}

/**
 * K of a fleet (M9): ships × effective combat power per ship × supply factor. The effective combat
 * power already holds the modifiers (AD-10).
 */
export function combatStrength(ships: number, combatPower: number, supplyFactor: number): number {
  return ships * combatPower * supplyFactor;
}

/**
 * Auto-combat (M9, B-D29) as a pure function. The side with the higher K × random factor wins; on
 * a tie the defender wins. The winner loses round(ships × K_loser / K_winner × lossShare) ships
 * (at most all), the loser all. Without defending ships the attacker wins without losses. The
 * random factors come from the combat stream of the phase; the caller draws them.
 */
export function autoCombat(
  attacker: Readonly<CombatSide>,
  defender: Readonly<CombatSide>,
  factors: { readonly attacker: number; readonly defender: number },
  lossShare: number,
): CombatResult {
  if (defender.ships <= 0) return { winner: 'attacker', attackerLosses: 0, defenderLosses: 0 };
  const attackerWins = attacker.strength * factors.attacker > defender.strength * factors.defender;
  const [winner, loser] = attackerWins ? [attacker, defender] : [defender, attacker];
  const ratio = winner.strength > 0 ? loser.strength / winner.strength : 1;
  const winnerLosses = Math.min(winner.ships, Math.round(winner.ships * ratio * lossShare));
  return attackerWins
    ? { winner: 'attacker', attackerLosses: winnerLosses, defenderLosses: defender.ships }
    : { winner: 'defender', attackerLosses: attacker.ships, defenderLosses: winnerLosses };
}
