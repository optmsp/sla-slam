import Phaser from 'phaser';
import { FONT, COLOR, STYLE, textStyle, scaledSize } from '../config/theme.js';

export class Title extends Phaser.Scene {
  constructor() {
    super('Title');
  }

  create() {
    const { width, height } = this.scale;

    // Title
    this.add.text(width / 2, height * 0.3, 'SLA SLAM', {
      ...textStyle('screenTitle', COLOR.textPrimary, { fontStyle: 'bold' }),
      fontSize: scaledSize('screenTitle', width),
      stroke: COLOR.accent,
      strokeThickness: STYLE.stroke.card,
    }).setOrigin(0.5);

    // Subtitle
    this.add.text(width / 2, height * 0.42, 'Survive a day at the helpdesk', {
      ...textStyle('screenSubtitle', COLOR.textMuted),
      fontSize: scaledSize('screenSubtitle', width),
    }).setOrigin(0.5);

    // Play button
    const btnW = 200;
    const btnH = 54;
    const btnX = width / 2;
    const btnY = height * 0.6;

    const btnBg = this.add.rectangle(btnX, btnY, btnW, btnH, 0x5dade2, 0.9)
      .setInteractive({ useHandCursor: true });

    const btnText = this.add.text(btnX, btnY, 'PLAY', {
      ...textStyle('buttonLabel', COLOR.bg, { fontStyle: 'bold' }),
    }).setOrigin(0.5);

    btnBg.on('pointerover', () => {
      btnBg.setFillStyle(0x85c1e9);
      this.tweens.add({ targets: [btnBg, btnText], scaleX: 1.05, scaleY: 1.05, duration: 100 });
    });

    btnBg.on('pointerout', () => {
      btnBg.setFillStyle(0x5dade2);
      this.tweens.add({ targets: [btnBg, btnText], scaleX: 1, scaleY: 1, duration: 100 });
    });

    btnBg.on('pointerdown', () => {
      this.scene.start('RoleSelect');
    });

    // Brand footer
    this.add.text(width / 2, height * 0.9, 'A helpdesk card game', {
      ...textStyle('footer', COLOR.textDim),
    }).setOrigin(0.5);

    // Handle resize
    this.scale.on('resize', this.handleResize, this);
  }

  handleResize(gameSize) {
    this.cameras.main.setViewport(0, 0, gameSize.width, gameSize.height);
    this.scene.restart();
  }

  shutdown() {
    this.scale.off('resize', this.handleResize, this);
  }
}
