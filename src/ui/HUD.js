import Phaser from 'phaser';
import { FONT, COLOR, STYLE, textStyle } from '../config/theme.js';

export class HUD {
  constructor(scene) {
    this.scene = scene;
    this.elements = [];
  }

  create(gameState) {
    const { width } = this.scene.scale;
    const barY = 22;

    // Background bar
    const bar = this.scene.add.rectangle(width / 2, barY, width - 20, 40, 0x16213e, 0.9)
      .setStrokeStyle(STYLE.stroke.hudBar, 0x333366);
    this.elements.push(bar);

    // Round
    this.roundText = this.scene.add.text(20, barY, '', {
      ...textStyle('hudLabel', COLOR.textPrimary),
    }).setOrigin(0, 0.5);
    this.elements.push(this.roundText);

    // Satisfaction bar background
    const satX = width * 0.35;
    const satW = width * 0.3;
    this.satBg = this.scene.add.rectangle(satX, barY, satW, 16, 0x333333).setOrigin(0, 0.5);
    this.satFill = this.scene.add.rectangle(satX, barY, satW, 16, 0x58d68d).setOrigin(0, 0.5);
    this.satLabel = this.scene.add.text(satX - 5, barY, '', {
      ...textStyle('hudLabel', COLOR.textSecondary),
    }).setOrigin(1, 0.5);
    this.elements.push(this.satBg, this.satFill, this.satLabel);

    // Role badge
    this.roleText = this.scene.add.text(width - 20, barY, '', {
      ...textStyle('hudValue', COLOR.textMuted),
    }).setOrigin(1, 0.5);
    this.elements.push(this.roleText);

    // Budget (owner only)
    this.budgetText = this.scene.add.text(width - 20, barY + 22, '', {
      ...textStyle('hudBudget', COLOR.owner),
    }).setOrigin(1, 0.5);
    this.elements.push(this.budgetText);

    // Phase text (centered, below HUD bar)
    this.phaseText = this.scene.add.text(width / 2, 56, '', {
      ...textStyle('hudPhase', COLOR.accent, { fontStyle: 'bold' }),
    }).setOrigin(0.5);
    this.elements.push(this.phaseText);

    this.update(gameState);
  }

  update(gameState) {
    const { width } = this.scene.scale;
    const satW = width * 0.3;
    const satPct = gameState.satisfaction / 100;

    this.roundText.setText(`Round ${gameState.round}/${gameState.maxRounds}: ${gameState.roundName}`);
    this.satLabel.setText('SAT');
    this.satFill.width = satW * satPct;

    if (satPct > 0.5) this.satFill.setFillStyle(0x58d68d);
    else if (satPct > 0.25) this.satFill.setFillStyle(0xf39c12);
    else this.satFill.setFillStyle(0xe74c3c);

    this.roleText.setText(gameState.roleData.name);

    if (gameState.budget !== null) {
      this.budgetText.setText(`Budget: $${gameState.budget}`);
    }
  }

  setPhase(text) {
    this.phaseText.setText(text);
  }

  destroy() {
    this.elements.forEach(e => e.destroy());
  }
}
