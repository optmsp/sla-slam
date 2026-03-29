import Phaser from 'phaser';
import { FONT, COLOR, STYLE, textStyle, scaledSize } from '../config/theme.js';

export class Results extends Phaser.Scene {
  constructor() {
    super('Results');
  }

  create() {
    const { width, height } = this.scale;
    const stats = this.registry.get('gameStats') || {};

    const ticketsResolved = stats.ticketsResolved || 0;
    const breachesAvoided = stats.breachesAvoided || 0;
    const roundsSurvived = stats.roundsSurvived || 0;
    const satisfaction = stats.satisfaction || 0;
    const roleBonus = stats.roleBonus || 0;

    const score =
      ticketsResolved * 10 +
      breachesAvoided * 5 +
      roundsSurvived * 20 +
      satisfaction +
      roleBonus;

    let rating, tagline;
    if (score >= 200) {
      rating = 'MSP Legend';
      tagline = "They're naming the server room after you.";
    } else if (score >= 151) {
      rating = 'Help Desk Hero';
      tagline = 'You actually... handled it? All of it?';
    } else if (score >= 101) {
      rating = 'SLA Survivor';
      tagline = "Clients are mildly satisfied. That's the dream.";
    } else if (score >= 51) {
      rating = 'Survived Somehow';
      tagline = "The tickets won, but you're still employed.";
    } else {
      rating = 'Resume Updated';
      tagline = 'LinkedIn is that way...';
    }

    // Title
    this.add.text(width / 2, height * 0.1, 'SHIFT OVER', {
      ...textStyle('resultTitle', COLOR.textPrimary, { fontStyle: 'bold' }),
      fontSize: scaledSize('resultTitle', width),
    }).setOrigin(0.5);

    // Rating
    this.add.text(width / 2, height * 0.22, rating, {
      ...textStyle('resultRating', COLOR.accent, { fontStyle: 'bold' }),
      fontSize: scaledSize('resultRating', width),
    }).setOrigin(0.5);

    this.add.text(width / 2, height * 0.3, `"${tagline}"`, {
      ...textStyle('resultTagline', COLOR.textSecondary, { fontStyle: 'italic' }),
      fontSize: scaledSize('resultTagline', width),
    }).setOrigin(0.5);

    // Score breakdown
    const lines = [
      `Tickets Resolved: ${ticketsResolved} x 10 = ${ticketsResolved * 10}`,
      `Breaches Avoided: ${breachesAvoided} x 5  = ${breachesAvoided * 5}`,
      `Rounds Survived:  ${roundsSurvived} x 20 = ${roundsSurvived * 20}`,
      `Satisfaction:     ${satisfaction}`,
      `Role Bonus:       ${roleBonus}`,
      ``,
      `TOTAL: ${score}`,
    ];

    this.add.text(width / 2, height * 0.4, lines.join('\n'), {
      ...textStyle('resultBreakdown', COLOR.textPrimary),
      fontSize: scaledSize('resultBreakdown', width),
      lineSpacing: 8,
      align: 'left',
    }).setOrigin(0.5, 0);

    // Share button
    const shareBtn = this.add.rectangle(width / 2 - 80, height * 0.78, 150, 44, 0x5dade2, 0.9)
      .setInteractive({ useHandCursor: true });
    this.add.text(width / 2 - 80, height * 0.78, 'COPY SCORE', {
      ...textStyle('buttonSmall', COLOR.bg, { fontStyle: 'bold' }),
    }).setOrigin(0.5);

    shareBtn.on('pointerdown', () => {
      const roles = this.registry.get('roles');
      const roleKey = this.registry.get('selectedRole');
      const roleName = roles[roleKey]?.name || 'Unknown';
      const text = [
        `SLA SLAM - ${rating}!`,
        `Score: ${score} | Role: ${roleName}`,
        `"${tagline}"`,
        `Can you survive the helpdesk?`,
      ].join('\n');

      navigator.clipboard.writeText(text).then(() => {
        shareBtn.setFillStyle(0x58d68d);
        this.time.delayedCall(1000, () => shareBtn.setFillStyle(0x5dade2));
      });
    });

    // Play again button
    const playBtn = this.add.rectangle(width / 2 + 80, height * 0.78, 150, 44, 0x58d68d, 0.9)
      .setInteractive({ useHandCursor: true });
    this.add.text(width / 2 + 80, height * 0.78, 'PLAY AGAIN', {
      ...textStyle('buttonSmall', COLOR.bg, { fontStyle: 'bold' }),
    }).setOrigin(0.5);

    playBtn.on('pointerdown', () => {
      this.scene.start('RoleSelect');
    });

    // Brand CTA
    this.add.text(width / 2, height * 0.92, 'A helpdesk card game', {
      ...textStyle('footer', COLOR.textDim),
    }).setOrigin(0.5);
  }
}
