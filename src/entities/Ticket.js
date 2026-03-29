import Phaser from 'phaser';
import { FONT, COLOR, STYLE, textStyle } from '../config/theme.js';

const PRIORITY_COLORS = {
  1: 0xe74c3c,
  2: 0xf39c12,
  3: 0x58d68d,
};

export class Ticket extends Phaser.GameObjects.Container {
  constructor(scene, x, y, ticketData, cardWidth, cardHeight) {
    super(scene, x, y);

    this.ticketData = { ...ticketData };
    this.sla = ticketData.sla;
    this.resolved = false;
    this.breached = false;
    this.autoResolveIn = null;
    this.shielded = false;
    this.cardWidth = cardWidth;
    this.cardHeight = cardHeight;

    this.createVisuals();
    scene.add.existing(this);
  }

  createVisuals() {
    const w = this.cardWidth;
    const h = this.cardHeight;
    const pColor = PRIORITY_COLORS[this.ticketData.priority] || 0x888888;

    // Background
    this.bg = this.scene.add.rectangle(0, 0, w, h, 0x2a2a4a, 0.95)
      .setStrokeStyle(STYLE.stroke.card, pColor);
    this.add(this.bg);

    // Priority badge
    const pBadge = this.scene.add.rectangle(-w / 2 + 22, -h / 2 + 16, 32, 22, pColor, 0.9);
    const pText = this.scene.add.text(-w / 2 + 22, -h / 2 + 16, `P${this.ticketData.priority}`, {
      ...textStyle('ticketPriority', '#fff', { fontStyle: 'bold' }),
    }).setOrigin(0.5);
    this.add(pBadge);
    this.add(pText);

    // Category
    this.add(this.scene.add.text(w / 2 - 8, -h / 2 + 16, this.ticketData.category, {
      ...textStyle('ticketCategory', COLOR.textMuted),
    }).setOrigin(1, 0.5));

    // Title
    this.titleText = this.scene.add.text(0, -h * 0.1, this.ticketData.title, {
      ...textStyle('ticketTitle', COLOR.textPrimary, { fontStyle: 'bold' }),
      wordWrap: { width: w - STYLE.padding.cardInner },
      align: 'center',
    }).setOrigin(0.5);
    this.add(this.titleText);

    // Flavor text
    this.flavorText = this.scene.add.text(0, h * 0.12, this.ticketData.flavor, {
      ...textStyle('ticketFlavor', COLOR.textSecondary, { fontStyle: 'italic' }),
      wordWrap: { width: w - 20 },
      align: 'center',
      lineSpacing: 3,
    }).setOrigin(0.5, 0);
    this.add(this.flavorText);

    // SLA timer
    this.slaText = this.scene.add.text(0, h / 2 - 20, `SLA: ${this.sla} rnd`, {
      ...textStyle('ticketSLA', this.sla <= 1 ? COLOR.danger : COLOR.accent, { fontStyle: 'bold' }),
    }).setOrigin(0.5);
    this.add(this.slaText);

    // Drop zone for cards + tap target
    this.bg.setInteractive({ dropZone: true, useHandCursor: true });
    this.bg.parentTicket = this;

    this.bg.on('pointerdown', () => {
      if (this.scene.tapTicket) {
        this.scene.tapTicket(this);
      }
    });
  }

  updateSLADisplay() {
    if (this.slaText) {
      this.slaText.setText(`SLA: ${this.sla} rnd`);
      this.slaText.setColor(this.sla <= 1 ? COLOR.danger : COLOR.accent);
    }
    if (this.sla <= 1) {
      this.bg.setStrokeStyle(STYLE.stroke.cardSelected, 0xe74c3c);
      this.pulseWarning();
    }
  }

  pulseWarning() {
    if (this.resolved) return;
    this.scene.tweens.add({
      targets: this.bg,
      alpha: 0.5,
      duration: 300,
      yoyo: true,
      repeat: 2,
    });
  }

  tickSLA() {
    if (this.resolved) return false;
    if (this.autoResolveIn !== null) {
      this.autoResolveIn--;
      if (this.autoResolveIn <= 0) {
        this.resolve();
        return false;
      }
    }
    this.sla--;
    this.updateSLADisplay();
    if (this.sla <= 0) {
      this.breach();
      return true;
    }
    return false;
  }

  addSLA(amount) {
    this.sla += amount;
    this.updateSLADisplay();
  }

  resolve() {
    this.resolved = true;
    this.scene.tweens.add({
      targets: this,
      alpha: 0,
      scaleX: 0.8,
      scaleY: 0.8,
      y: this.y - 40,
      duration: 400,
      ease: 'Power2',
    });
  }

  breach() {
    this.breached = true;
    this.flavorText.setText(this.ticketData.breachFlavor);
    this.flavorText.setColor(COLOR.danger);
    this.bg.setFillStyle(0x3a1a1a, 0.95);

    // Screen shake
    this.scene.cameras.main.shake(200, 0.005);
  }

  setAutoResolve(rounds) {
    this.autoResolveIn = rounds;
    this.titleText.setColor(COLOR.success);
    this.add(this.scene.add.text(0, this.cardHeight / 2 - 34, 'REASSIGNED', {
      ...textStyle('ticketBadge', COLOR.success),
    }).setOrigin(0.5));
  }

  downgradePriority() {
    if (this.ticketData.priority < 3) {
      this.ticketData.priority++;
      this.createVisuals();
    }
  }
}
