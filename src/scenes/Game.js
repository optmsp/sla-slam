import Phaser from 'phaser';
import { GameState } from '../utils/GameState.js';
import { DeckManager } from '../utils/DeckManager.js';
import { Ticket } from '../entities/Ticket.js';
import { ActionCard } from '../entities/ActionCard.js';
import { HUD } from '../ui/HUD.js';
import { FONT, COLOR, STYLE, textStyle, scaledSize } from '../config/theme.js';

export class Game extends Phaser.Scene {
  constructor() {
    super('Game');
  }

  create() {
    const roles = this.registry.get('roles');
    const actions = this.registry.get('actions');
    const tickets = this.registry.get('tickets');
    const selectedRole = this.registry.get('selectedRole');

    this.gameState = new GameState(selectedRole, roles, actions);
    this.deck = new DeckManager(roles[selectedRole].startingDeck, actions);
    this.allTickets = tickets;

    this.activeTickets = [];
    this.handCards = [];
    this.selectedCard = null;

    // For Stack & Batch: track first target
    this.batchFirstTarget = null;
    this.waitingForSecondTarget = false;

    // For Reprioritize: track first target
    this.swapFirstTarget = null;
    this.waitingForSwapTarget = false;

    this.selectedCard = null;

    this.hud = new HUD(this);
    this.hud.create(this.gameState);

    this.setupDragDrop();
    this.startRound();
  }

  setupDragDrop() {
    this.input.on('drag', (pointer, gameObject, dragX, dragY) => {
      const card = gameObject.parentCard;
      if (card) {
        card.setPosition(dragX, dragY);
      }
    });

    this.input.on('dragend', (pointer, gameObject) => {
      const card = gameObject.parentCard;
      if (card) {
        card.returnToHand();
      }
    });

    this.input.on('drop', (pointer, gameObject, dropZone) => {
      const card = gameObject.parentCard;
      const ticket = dropZone.parentTicket;
      if (card && ticket) {
        this.playCardOnTicket(card, ticket);
      }
    });
  }

  selectCard(actionCard) {
    // Deselect previous
    if (this.selectedCard && this.selectedCard !== actionCard) {
      this.selectedCard.setSelected(false);
    }
    if (this.selectedCard === actionCard) {
      // Deselect on second tap
      this.selectedCard.setSelected(false);
      this.selectedCard = null;
      return;
    }
    this.selectedCard = actionCard;
    actionCard.setSelected(true);
  }

  tapTicket(ticket) {
    if (!this.selectedCard) return;
    this.playCardOnTicket(this.selectedCard, ticket);
    if (this.selectedCard) {
      this.selectedCard.setSelected(false);
      this.selectedCard = null;
    }
  }

  startRound() {
    const gs = this.gameState;
    this.hud.update(gs);

    // Round transition splash
    const { width, height } = this.scale;
    const splashBg = this.add.rectangle(width / 2, height / 2, width, height, 0x1a1a2e, 0.95);
    const splashText = this.add.text(width / 2, height * 0.4, gs.roundName, {
      ...textStyle('roundSplash', COLOR.accent, { fontStyle: 'bold' }),
      fontSize: scaledSize('roundSplash', width),
    }).setOrigin(0.5);

    const jokes = [
      "Coffee's hot. Tickets are hotter.",
      "The queue never sleeps.",
      "Someone somewhere just clicked a phishing link.",
      "At least the printer is working. For now.",
      "You check Slack. 47 unread messages. All urgent.",
    ];
    const jokeText = this.add.text(width / 2, height * 0.55, jokes[gs.round - 1] || jokes[0], {
      ...textStyle('roundSplashJoke', COLOR.textMuted, { fontStyle: 'italic' }),
      fontSize: scaledSize('roundSplashJoke', width),
    }).setOrigin(0.5);

    this.time.delayedCall(1500, () => {
      splashBg.destroy();
      splashText.destroy();
      jokeText.destroy();
      this.ticketPhase();
    });
  }

  ticketPhase() {
    this.hud.setPhase('TICKET PHASE - New tickets arriving...');
    this.clearBoard();

    // Pick tickets for this round
    const pool = this.getTicketPool();
    const count = this.gameState.ticketCount;
    const roundTickets = this.pickRandom(pool, count);
    this.gameState.totalTicketsSpawned += roundTickets.length;

    // Lay out tickets
    const { width, height } = this.scale;
    const ticketW = Math.min(170, (width - 60) / Math.max(count, 1));
    const ticketH = ticketW * 1.4;
    const totalW = count * ticketW + (count - 1) * 14;
    const startX = (width - totalW) / 2 + ticketW / 2;
    const ticketY = height * 0.35;

    roundTickets.forEach((td, i) => {
      const x = startX + i * (ticketW + 14);
      const ticket = new Ticket(this, x, ticketY, td, ticketW, ticketH);
      ticket.setScale(0);
      this.tweens.add({
        targets: ticket,
        scaleX: 1,
        scaleY: 1,
        duration: 300,
        delay: i * 150,
        ease: 'Back.easeOut',
      });
      this.activeTickets.push(ticket);
    });

    // After tickets appear, move to action phase
    this.time.delayedCall(count * 150 + 500, () => {
      this.actionPhase();
    });
  }

  actionPhase() {
    this.hud.setPhase('ACTION PHASE - Drag cards onto tickets!');

    // Draw cards
    const drawSize = this.gameState.handSize +
      (this.gameState.bonusDrawRounds > 0 ? 1 : 0);
    this.deck.drawToHandSize(drawSize);

    this.renderHand();

    // End turn button
    const { width, height } = this.scale;
    this.endTurnBtn = this.add.rectangle(width / 2, height - 22, 150, 36, 0x5dade2, 0.8)
      .setInteractive({ useHandCursor: true });
    this.endTurnText = this.add.text(width / 2, height - 22, 'END TURN', {
      ...textStyle('buttonSmall', COLOR.bg, { fontStyle: 'bold' }),
    }).setOrigin(0.5);

    this.endTurnBtn.on('pointerdown', () => {
      this.endTurnBtn.destroy();
      this.endTurnText.destroy();
      this.slaPhase();
    });
  }

  renderHand() {
    // Clear existing hand cards
    this.handCards.forEach(c => c.destroy());
    this.handCards = [];

    const { width, height } = this.scale;
    const hand = this.deck.hand;
    const cardW = Math.min(130, (width - 40) / Math.max(hand.length, 1));
    const cardH = cardW * 1.2;
    const totalW = hand.length * cardW + (hand.length - 1) * 10;
    const startX = (width - totalW) / 2 + cardW / 2;
    const cardY = height - 85;

    hand.forEach((cardId, i) => {
      const data = this.deck.getCardData(cardId);
      if (!data) return;
      const x = startX + i * (cardW + 10);
      const card = new ActionCard(this, x, cardY, data, cardW, cardH);
      this.handCards.push(card);
    });
  }

  playCardOnTicket(actionCard, ticket) {
    if (ticket.resolved || ticket.breached) {
      actionCard.returnToHand();
      return;
    }

    const data = actionCard.cardData;
    const gs = this.gameState;

    // Check budget before playing
    if (data.budgetCost && !gs.spendBudget(data.budgetCost)) {
      this.showToast("Not enough budget!", COLOR.danger);
      actionCard.returnToHand();
      return;
    }

    let success = false;

    switch (data.effect) {
      case 'resolve':
        success = this.tryResolve(data, ticket);
        break;
      case 'addSLA':
        ticket.addSLA(data.value);
        success = true;
        break;
      case 'addSLAAll':
        this.activeTickets.forEach(t => {
          if (!t.resolved && !t.breached) t.addSLA(data.value);
        });
        success = true;
        break;
      case 'shieldBreach':
        gs.shieldedBreaches += data.value;
        success = true;
        break;
      case 'autoResolve':
        ticket.setAutoResolve(data.delay);
        success = true;
        break;
      case 'downgradePriority':
        ticket.ticketData.priority = Math.min(3, ticket.ticketData.priority + 1);
        ticket.addSLA(1);
        success = true;
        break;
      case 'gamble': {
        const roll = Math.random();
        if (roll < data.successRate) {
          ticket.resolve();
          gs.ticketsResolved++;
          this.showToast('Google saves the day!', COLOR.success);
        } else {
          ticket.sla = Math.max(0, ticket.sla - data.failValue);
          ticket.updateSLADisplay();
          this.showToast('Stack Overflow lied to you...', COLOR.danger);
        }
        success = true;
        break;
      }
      case 'swapSLA':
        if (!this.waitingForSwapTarget) {
          this.swapFirstTarget = ticket;
          this.waitingForSwapTarget = true;
          this.showToast('Now drop on second ticket to swap SLA', COLOR.warning);
          actionCard.returnToHand();
          return;
        }
        break;
      case 'batchResolve':
        if (!this.waitingForSecondTarget) {
          this.batchFirstTarget = ticket;
          this.waitingForSecondTarget = true;
          this.showToast('Now drop on matching category ticket', COLOR.warning);
          actionCard.returnToHand();
          return;
        }
        break;
      case 'restoreSatisfaction':
        gs.restoreSatisfaction(data.value);
        this.hud.update(gs);
        success = true;
        break;
      case 'bonusDraw':
        gs.bonusDrawRounds += data.duration;
        success = true;
        break;
      default:
        break;
    }

    // Handle second-target mechanics
    if (this.waitingForSwapTarget && data.effect !== 'swapSLA') {
      this.waitingForSwapTarget = false;
      this.swapFirstTarget = null;
    }

    if (this.waitingForSecondTarget && data.effect !== 'batchResolve') {
      this.waitingForSecondTarget = false;
      this.batchFirstTarget = null;
    }

    if (success) {
      const cardId = data.id;
      this.deck.playCard(cardId);
      actionCard.destroy();
      this.handCards = this.handCards.filter(c => c !== actionCard);
      this.hud.update(gs);
    } else {
      actionCard.returnToHand();
    }

    // Check for swap second target
    if (this.waitingForSwapTarget && this.swapFirstTarget && ticket !== this.swapFirstTarget) {
      const tmp = this.swapFirstTarget.sla;
      this.swapFirstTarget.sla = ticket.sla;
      ticket.sla = tmp;
      this.swapFirstTarget.updateSLADisplay();
      ticket.updateSLADisplay();
      this.waitingForSwapTarget = false;
      this.swapFirstTarget = null;
      this.showToast('SLA timers swapped!', COLOR.accent);
    }

    // Check for batch second target
    if (this.waitingForSecondTarget && this.batchFirstTarget && ticket !== this.batchFirstTarget) {
      if (ticket.ticketData.category === this.batchFirstTarget.ticketData.category) {
        ticket.resolve();
        this.batchFirstTarget.resolve();
        gs.ticketsResolved += 2;
        this.showToast('Batch resolved!', COLOR.success);
      } else {
        this.showToast('Categories must match!', COLOR.danger);
      }
      this.waitingForSecondTarget = false;
      this.batchFirstTarget = null;
    }
  }

  tryResolve(data, ticket) {
    const gs = this.gameState;

    // Check conditions
    if (data.condition) {
      // maxPriority: 2 means "P2 or lower" -- priority number must be >= maxPriority
      // (P1=highest urgency, P3=lowest; higher number = lower urgency)
      if (data.condition.maxPriority && ticket.ticketData.priority < data.condition.maxPriority) {
        this.showToast(`Can't resolve P${ticket.ticketData.priority} with this card!`, COLOR.danger);
        return false;
      }
      if (data.condition.category && ticket.ticketData.category !== data.condition.category) {
        this.showToast(`Only works on ${data.condition.category} tickets!`, COLOR.danger);
        return false;
      }
    }

    ticket.resolve();
    gs.ticketsResolved++;
    return true;
  }

  slaPhase() {
    this.hud.setPhase('SLA PHASE - Checking deadlines...');

    let breachCount = 0;
    const gs = this.gameState;

    this.activeTickets.forEach(ticket => {
      if (!ticket.resolved && !ticket.breached) {
        const breached = ticket.tickSLA();
        if (breached) {
          const actual = gs.loseSatisfaction(15);
          if (!actual) {
            this.showToast('Client update shielded the breach!', COLOR.warning);
          }
          breachCount++;
        }
      }
    });

    this.hud.update(gs);

    if (breachCount > 0 && gs.satisfaction > 0) {
      this.showToast(`${breachCount} SLA breach${breachCount > 1 ? 'es' : ''}! Should have escalated...`, COLOR.danger);
    }

    this.time.delayedCall(1500, () => {
      this.drawPhase();
    });
  }

  drawPhase() {
    const gs = this.gameState;
    gs.shieldedBreaches = 0;
    gs.roundsSurvived++;

    if (gs.bonusDrawRounds > 0) gs.bonusDrawRounds--;

    this.deck.discardHand();
    this.handCards.forEach(c => c.destroy());
    this.handCards = [];

    gs.round++;

    if (gs.isGameOver) {
      this.endGame();
    } else {
      this.startRound();
    }
  }

  endGame() {
    const gs = this.gameState;
    this.registry.set('gameStats', gs.getStats());
    this.time.delayedCall(500, () => {
      this.scene.start('Results');
    });
  }

  clearBoard() {
    this.activeTickets.forEach(t => t.destroy());
    this.activeTickets = [];
  }

  getTicketPool() {
    const round = this.gameState.round;
    if (round <= 2) return this.allTickets.early;
    if (round <= 4) return this.allTickets.mid;
    return this.allTickets.late;
  }

  pickRandom(arr, count) {
    const shuffled = [...arr].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, count);
  }

  showToast(message, color) {
    const { width } = this.scale;
    const toast = this.add.text(width / 2, 76, message, {
      ...textStyle('toast', color || COLOR.textPrimary, { fontStyle: 'bold' }),
      backgroundColor: COLOR.panelBg,
      padding: STYLE.padding.toast,
    }).setOrigin(0.5).setAlpha(0);

    this.tweens.add({
      targets: toast,
      alpha: 1,
      y: 72,
      duration: 200,
    });

    this.time.delayedCall(2000, () => {
      this.tweens.add({
        targets: toast,
        alpha: 0,
        y: 60,
        duration: 300,
        onComplete: () => toast.destroy(),
      });
    });
  }
}
