export class DeckManager {
  constructor(cardIds, allActions) {
    this.allActions = allActions;
    this.drawPile = [...cardIds];
    this.hand = [];
    this.discardPile = [];
    this.shuffle();
  }

  shuffle() {
    for (let i = this.drawPile.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.drawPile[i], this.drawPile[j]] = [this.drawPile[j], this.drawPile[i]];
    }
  }

  draw(count) {
    const drawn = [];
    for (let i = 0; i < count; i++) {
      if (this.drawPile.length === 0) {
        this.drawPile = [...this.discardPile];
        this.discardPile = [];
        this.shuffle();
      }
      if (this.drawPile.length === 0) break;
      drawn.push(this.drawPile.pop());
    }
    this.hand.push(...drawn);
    return drawn;
  }

  drawToHandSize(handSize) {
    const needed = handSize - this.hand.length;
    if (needed > 0) return this.draw(needed);
    return [];
  }

  playCard(cardId) {
    const idx = this.hand.indexOf(cardId);
    if (idx === -1) return false;
    this.hand.splice(idx, 1);
    this.discardPile.push(cardId);
    return true;
  }

  discardHand() {
    this.discardPile.push(...this.hand);
    this.hand = [];
  }

  getCardData(cardId) {
    return this.allActions[cardId];
  }
}
