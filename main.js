import { game, formatValue, SHOP_ITEMS, STAGE_LABELS, COMPUTER_TYPES } from './game.js';

const elements = {
  coins: document.getElementById('coins'),
  totalClicks: document.getElementById('totalClicks'),
  computersDestroyed: document.getElementById('computersDestroyed'),
  playerLevel: document.getElementById('playerLevel'),
  prestigeLevel: document.getElementById('prestigeLevel'),
  computerStageLabel: document.getElementById('computerStageLabel'),
  computerHealthBar: document.getElementById('computerHealthBar'),
  missionText: document.getElementById('missionText'),
  missionProgressBar: document.getElementById('missionProgressBar'),
  eventText: document.getElementById('eventText'),
  claimEventBtn: document.getElementById('claimEventBtn'),
  shopItems: document.getElementById('shopItems'),
  prestigeBtn: document.getElementById('prestigeBtn'),
  computerName: document.getElementById('computerName'),
  computerRarity: document.getElementById('computerRarity'),
  stageLabel: document.getElementById('stageLabel'),
  hitButton: document.getElementById('hitButton'),
  computerFrame: document.getElementById('computerFrame'),
  computerScreen: document.getElementById('computerScreen'),
  smokeLayer: document.getElementById('smokeLayer'),
  sparkLayer: document.getElementById('sparkLayer'),
  damageOverlay: document.getElementById('damageOverlay'),
  floatingContainer: document.getElementById('floatingContainer'),
  autoInfo: document.getElementById('autoInfo'),
  passiveInfo: document.getElementById('passiveInfo'),
  multiplierInfo: document.getElementById('multiplierInfo')
};

const attackSound = new Audio('assets/hit.mp3');
const explosionSound = new Audio('assets/explosion.mp3');
const ambientSound = new Audio('assets/ambient.mp3');
ambientSound.loop = true;
ambientSound.volume = 0.13;

audioInit();

function audioInit() {
  if (!window.Audio) return;
  Promise.resolve().then(() => ambientSound.play().catch(() => {}));
}

function updateUI() {
  elements.coins.textContent = formatValue(game.coins);
  elements.totalClicks.textContent = formatValue(game.totalClicks);
  elements.computersDestroyed.textContent = formatValue(game.computersDestroyed);
  elements.playerLevel.textContent = game.playerLevel;
  elements.prestigeLevel.textContent = game.prestigeLevel;
  elements.computerStageLabel.textContent = STAGE_LABELS[game.currentStage];
  elements.stageLabel.textContent = STAGE_LABELS[game.currentStage];

  const healthPercent = (game.currentComputer.life / game.currentComputer.maxLife) * 100;
  elements.computerHealthBar.style.width = `${healthPercent}%`;
  elements.computerHealthBar.dataset.value = `${Math.round(healthPercent)}%`;
  elements.computerName.textContent = game.currentComputer.name;
  elements.computerRarity.textContent = game.currentComputer.rarity;
  elements.autoInfo.textContent = `${game.autoClicksPerSecond} cps`;
  elements.passiveInfo.textContent = `${game.passiveIncome}/s`;
  elements.multiplierInfo.textContent = `x${game.multiplier.value}`;

  elements.computerFrame.style.borderColor = game.currentComputer.frame;
  elements.computerScreen.style.background = `linear-gradient(180deg, ${game.currentComputer.color} 0%, rgba(0,0,0,0.15) 100%)`;
  [0,1,2,3,4,5,6].forEach(stage => elements.computerFrame.classList.remove(`stage-${stage}`));
  elements.computerFrame.classList.add(`stage-${game.currentStage}`);

  if (game.currentComputer.stage >= 4) {
    elements.smokeLayer.classList.add('active');
  } else {
    elements.smokeLayer.classList.remove('active');
  }
  if (game.currentComputer.stage >= 5) {
    elements.sparkLayer.classList.add('active');
  } else {
    elements.sparkLayer.classList.remove('active');
  }

  const mission = game.currentMission;
  elements.missionText.textContent = `${mission.text} (${game.missionProgress}/${mission.target})`;
  const percentage = Math.min(100, (game.missionProgress / mission.target) * 100);
  elements.missionProgressBar.style.width = `${percentage}%`;

  if (game.event) {
    elements.eventText.textContent = `${game.event.title}: ${game.event.description}`;
    elements.claimEventBtn.disabled = false;
  } else {
    elements.eventText.textContent = 'Sem evento disponível no momento.';
    elements.claimEventBtn.disabled = true;
  }

  elements.prestigeBtn.disabled = !(game.coins >= 10000 || game.computersDestroyed >= 30);
}

function renderShop() {
  elements.shopItems.innerHTML = '';
  Object.entries(SHOP_ITEMS).forEach(([key, item]) => {
    const row = document.createElement('button');
    row.className = 'shop-item';
    const level = game.shop[key].level;
    const cost = game.getUpgradeCost(key);
    row.innerHTML = `
      <div>
        <strong>${item.title}</strong>
        <small>${item.subtitle}</small>
        <span>Nível ${level}/${item.maxLevel}</span>
      </div>
      <div>
        <strong>${formatValue(cost)}</strong>
      </div>
    `;
    row.disabled = cost === Infinity || game.coins < cost;
    row.addEventListener('click', () => {
      if (game.buyUpgrade(key)) {
        updateUI();
        renderShop();
      }
    });
    elements.shopItems.appendChild(row);
  });
}

function spawnFloatingText(amount) {
  const text = document.createElement('span');
  text.className = 'floating-text';
  text.textContent = `+${amount}`;
  elements.floatingContainer.appendChild(text);
  const x = Math.random() * 120 - 60;
  text.style.transform = `translateX(${x}px)`;
  window.setTimeout(() => text.remove(), 1100);
}

function shakeScreen() {
  document.body.classList.add('screen-shake');
  window.setTimeout(() => document.body.classList.remove('screen-shake'), 250);
}

function spawnParticles(count) {
  const layer = document.getElementById('particleLayer');
  for (let i = 0; i < count; i += 1) {
    const particle = document.createElement('span');
    particle.className = 'particle';
    particle.style.left = `${50 + (Math.random() * 70 - 35)}%`;
    particle.style.top = `${50 + (Math.random() * 40 - 20)}%`;
    particle.style.width = `${Math.random() * 10 + 6}px`;
    particle.style.height = particle.style.width;
    particle.style.background = `hsl(${Math.random() * 30 + 330}, 100%, ${Math.random() * 20 + 50}%)`;
    particle.style.opacity = `${Math.random() * 0.6 + 0.4}`;
    particle.style.setProperty('--dx', `${Math.random() * 240 - 120}px`);
    particle.style.setProperty('--dy', `${-Math.random() * 180 - 80}px`);
    layer.appendChild(particle);
    particle.addEventListener('animationend', () => particle.remove());
  }
}

function explodeEffect() {
  elements.computerScreen.classList.add('explode');
  elements.damageOverlay.classList.add('flash');
  spawnParticles(24);
  explosionSound.currentTime = 0;
  explosionSound.play().catch(() => {});
  shakeScreen();
  window.setTimeout(() => {
    elements.computerScreen.classList.remove('explode');
    elements.damageOverlay.classList.remove('flash');
  }, 1200);
}

function handleClick() {
  const result = game.clickComputer();
  spawnFloatingText(game.pointsPerClick);
  attackSound.currentTime = 0;
  attackSound.play().catch(() => {});
  if (result.exploded) {
    explodeEffect();
  }
  updateUI();
  renderShop();
}

elements.hitButton.addEventListener('click', handleClick);
elements.claimEventBtn.addEventListener('click', () => {
  if (game.claimEvent()) {
    updateUI();
    renderShop();
  }
});
elements.prestigeBtn.addEventListener('click', () => {
  if (game.prestige()) {
    updateUI();
    renderShop();
  }
});

function tickLoop() {
  game.tick(1);
  updateUI();
  window.setTimeout(tickLoop, 1000);
}

renderShop();
updateUI();
tickLoop();
