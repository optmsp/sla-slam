import Phaser from 'phaser';
import { FONT, COLOR, STYLE, textStyle } from '../config/theme.js';

export class ActionCard extends Phaser.GameObjects.Container {
  constructor(scene, x, y, cardData, cardWidth, cardHeight) {
    super(scene, x, y);

    this.cardData = cardData;
    this.cardWidth = cardWidth;
    this.cardHeight = cardHeight;
    this.originalX = x;
    this.originalY = y;

    this.createVisuals();
    this.enableDrag();
    scene.add.existing(this);
  }

  createVisuals() {
    const w = this.cardWidth;
    const h = this.cardHeight;
    const color = Phaser.Display.Color.HexStringToColor(this.cardData.color).color;

    this.bg = this.scene.add.rectangle(0, 0, w, h, color, 0.2)
      .setStrokeStyle(STYLE.stroke.card, color);
    this.add(this.bg);

    // Card name
    this.add(this.scene.add.text(0, -h * 0.2, this.cardData.name, {
      ...textStyle('actionName', this.cardData.color, { fontStyle: 'bold' }),
      wordWrap: { width: w - 12 },
      align: 'center',
    }).setOrigin(0.5));

    // Description
    this.add(this.scene.add.text(0, h * 0.1, this.cardData.description, {
      ...textStyle('actionDesc', '#bbb'),
      wordWrap: { width: w - 14 },
      align: 'center',
      lineSpacing: 3,
    }).setOrigin(0.5));

    // Type badge
    if (this.cardData.type === 'signature') {
      this.add(this.scene.add.text(0, h / 2 - 12, 'SIGNATURE', {
        ...textStyle('actionBadge', '#666'),
      }).setOrigin(0.5));
    }
  }

  enableDrag() {
    this.bg.setInteractive({ useHandCursor: true, draggable: true });
    this.bg.parentCard = this;

    this.scene.input.setDraggable(this.bg);

    // Tap-to-select for mobile
    this.bg.on('pointerdown', () => {
      if (this.scene.selectCard) {
        this.scene.selectCard(this);
      }
    });
  }

  setSelected(selected) {
    const color = Phaser.Display.Color.HexStringToColor(this.cardData.color).color;
    if (selected) {
      this.bg.setStrokeStyle(STYLE.stroke.cardSelected, 0xffffff);
      this.setScale(1.08);
    } else {
      this.bg.setStrokeStyle(STYLE.stroke.card, color);
      this.setScale(1);
    }
  }

  returnToHand() {
    this.scene.tweens.add({
      targets: this,
      x: this.originalX,
      y: this.originalY,
      duration: 200,
      ease: 'Back.easeOut',
    });
  }

  updatePosition(x, y) {
    this.originalX = x;
    this.originalY = y;
    this.setPosition(x, y);
  }
}
