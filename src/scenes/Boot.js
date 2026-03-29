import Phaser from 'phaser';
import ticketsData from '../data/tickets.json';
import rolesData from '../data/roles.json';
import actionsData from '../data/actions.json';

export class Boot extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  preload() {
    const { width, height } = this.scale;
    const barW = width * 0.4;
    const barH = 20;
    const barX = (width - barW) / 2;
    const barY = height / 2;

    const bg = this.add.rectangle(barX, barY, barW, barH, 0x333333).setOrigin(0);
    const fill = this.add.rectangle(barX, barY, 0, barH, 0x5dade2).setOrigin(0);

    this.load.on('progress', (value) => {
      fill.width = barW * value;
    });

    this.load.on('complete', () => {
      bg.destroy();
      fill.destroy();
    });
  }

  create() {
    this.registry.set('tickets', ticketsData);
    this.registry.set('roles', rolesData);
    this.registry.set('actions', actionsData);

    this.scene.start('Title');
  }
}
