import Phaser from 'phaser';
import { FONT, COLOR, STYLE, textStyle, scaledSize } from '../config/theme.js';

export class RoleSelect extends Phaser.Scene {
  constructor() {
    super('RoleSelect');
  }

  create() {
    const { width, height } = this.scale;
    const roles = this.registry.get('roles');
    const roleKeys = Object.keys(roles);

    this.add.text(width / 2, height * 0.08, 'CHOOSE YOUR ROLE', {
      ...textStyle('screenTitle', COLOR.textPrimary, { fontStyle: 'bold' }),
      fontSize: scaledSize('resultRating', width),
    }).setOrigin(0.5);

    const cardW = Math.min(180, (width - 80) / 4);
    const cardH = cardW * 1.5;
    const totalW = roleKeys.length * cardW + (roleKeys.length - 1) * 16;
    const startX = (width - totalW) / 2 + cardW / 2;
    const cardY = height * 0.45;

    roleKeys.forEach((key, i) => {
      const role = roles[key];
      const x = startX + i * (cardW + 16);

      const card = this.add.rectangle(x, cardY, cardW, cardH, Phaser.Display.Color.HexStringToColor(role.color).color, 0.15)
        .setStrokeStyle(STYLE.stroke.card, Phaser.Display.Color.HexStringToColor(role.color).color)
        .setInteractive({ useHandCursor: true });

      // Role name
      this.add.text(x, cardY - cardH * 0.35, role.name, {
        ...textStyle('roleName', role.color, { fontStyle: 'bold' }),
        wordWrap: { width: cardW - STYLE.padding.cardInner },
        align: 'center',
      }).setOrigin(0.5);

      // Tagline
      this.add.text(x, cardY - cardH * 0.15, `"${role.tagline}"`, {
        ...textStyle('roleTagline', COLOR.textSecondary, { fontStyle: 'italic' }),
        wordWrap: { width: cardW - STYLE.padding.cardInner },
        align: 'center',
      }).setOrigin(0.5);

      // Description
      this.add.text(x, cardY + cardH * 0.1, role.description, {
        ...textStyle('roleDesc', COLOR.textMuted),
        wordWrap: { width: cardW - 20 },
        align: 'center',
        lineSpacing: 4,
      }).setOrigin(0.5, 0);

      card.on('pointerover', () => {
        card.setFillStyle(Phaser.Display.Color.HexStringToColor(role.color).color, 0.3);
        this.tweens.add({ targets: card, scaleX: 1.05, scaleY: 1.05, duration: 100 });
      });

      card.on('pointerout', () => {
        card.setFillStyle(Phaser.Display.Color.HexStringToColor(role.color).color, 0.15);
        this.tweens.add({ targets: card, scaleX: 1, scaleY: 1, duration: 100 });
      });

      card.on('pointerdown', () => {
        this.registry.set('selectedRole', key);
        this.scene.start('Game');
      });
    });

    this.scale.on('resize', this.handleResize, this);
  }

  handleResize() {
    this.scene.restart();
  }

  shutdown() {
    this.scale.off('resize', this.handleResize, this);
  }
}
