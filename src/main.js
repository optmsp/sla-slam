import Phaser from 'phaser';
import { Boot } from './scenes/Boot.js';
import { Title } from './scenes/Title.js';
import { RoleSelect } from './scenes/RoleSelect.js';
import { Game } from './scenes/Game.js';
import { Results } from './scenes/Results.js';

const config = {
  type: Phaser.AUTO,
  parent: 'game-container',
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: 800,
    height: 600,
  },
  backgroundColor: '#1a1a2e',
  scene: [Boot, Title, RoleSelect, Game, Results],
};

new Phaser.Game(config);
