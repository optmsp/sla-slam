export class GameState {
  constructor(role, roles, actions) {
    this.role = role;
    this.roleData = roles[role];
    this.allActions = actions;

    this.round = 1;
    this.maxRounds = 5;
    this.satisfaction = 100;
    this.handSize = 5;
    this.budget = role === 'owner' ? 100 : null;

    // Stats for scoring
    this.ticketsResolved = 0;
    this.totalTicketsSpawned = 0;
    this.slaBreach = 0;
    this.roundsSurvived = 0;
    this.roleBonus = 0;

    // Contractor bonus draw
    this.bonusDrawRounds = 0;

    // Shielded breaches this round
    this.shieldedBreaches = 0;

    // Auto-resolve queue (from Reassign)
    this.autoResolveQueue = [];
  }

  get roundName() {
    const names = ['Morning', 'Late Morning', 'Lunch Rush', 'Afternoon', 'End of Day'];
    return names[this.round - 1] || 'Overtime';
  }

  get ticketCount() {
    if (this.round <= 2) return 2;
    if (this.round <= 4) return 3;
    return 4;
  }

  get isGameOver() {
    return this.satisfaction <= 0 || this.round > this.maxRounds;
  }

  get didWin() {
    return this.satisfaction > 0 && this.round > this.maxRounds;
  }

  loseSatisfaction(amount) {
    if (this.shieldedBreaches > 0) {
      this.shieldedBreaches--;
      return false; // shielded
    }
    this.satisfaction = Math.max(0, this.satisfaction - amount);
    this.slaBreach++;
    return true; // actually lost
  }

  restoreSatisfaction(amount) {
    this.satisfaction = Math.min(100, this.satisfaction + amount);
  }

  spendBudget(cost) {
    if (this.budget === null) return true;
    if (this.budget < cost) return false;
    this.budget -= cost;
    return true;
  }

  getStats() {
    return {
      ticketsResolved: this.ticketsResolved,
      breachesAvoided: this.totalTicketsSpawned - this.slaBreach - this.ticketsResolved,
      roundsSurvived: this.roundsSurvived,
      satisfaction: this.satisfaction,
      roleBonus: this.roleBonus,
    };
  }
}
