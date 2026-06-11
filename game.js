const STORAGE_KEY = 'pc-destroyer-state';
const DAILY_KEY = 'pc-destroyer-mission';
const COMPUTER_MAX_LIFE = 300;
const SAVE_INTERVAL = 5000;

const COMPUTER_TYPES = [
  { id: 'standard', name: 'Terminal Básico', rarity: 'Comum', weight: 0.6, color: '#5d3f87', frame: '#311e4c' },
  { id: 'neon', name: 'Setup Neon', rarity: 'Raro', weight: 0.2, color: '#a248ff', frame: '#3c114f' },
  { id: 'core', name: 'Core Machine', rarity: 'Épico', weight: 0.12, color: '#ff5a9c', frame: '#471330' },
  { id: 'ghost', name: 'PC Fantasma', rarity: 'Lendário', weight: 0.06, color: '#fc8cff', frame: '#2b002b' },
  { id: 'void', name: 'Núcleo Abissal', rarity: 'Mítico', weight: 0.02, color: '#5c00ff', frame: '#1a002d' }
];

const SHOP_ITEMS = {
  mouse1: { title: 'Mouse Melhorado', subtitle: '+1 ponto por clique', cost: 120, value: 1, maxLevel: 5, type: 'click' },
  mouse2: { title: 'Mouse Gamer', subtitle: '+5 pontos por clique', cost: 900, value: 5, maxLevel: 3, type: 'click' },
  keyboard: { title: 'Teclado Mecânico', subtitle: '+10 pontos por clique', cost: 2800, value: 10, maxLevel: 3, type: 'click' },
  hammer: { title: 'Martelo', subtitle: '+25 pontos por clique', cost: 8800, value: 25, maxLevel: 2, type: 'click' },
  mallet: { title: 'Marreta', subtitle: '+100 pontos por clique', cost: 42000, value: 100, maxLevel: 1, type: 'click' },
  autoClick: { title: 'Clique Automático', subtitle: '+1 clique/s', cost: 360, value: 1, maxLevel: 6, type: 'auto' },
  robot: { title: 'Robô Destruidor', subtitle: '+5 cliques/s', cost: 7200, value: 5, maxLevel: 3, type: 'auto' },
  factory: { title: 'Fábrica de Destruição', subtitle: '+20 moedas/s', cost: 16000, value: 20, maxLevel: 3, type: 'passive' }
};

const ACHIEVEMENTS = [
  { id: 'first-smash', title: 'Primeiro Smash', detail: 'Destrua o primeiro computador', condition: state => state.computersDestroyed >= 1 },
  { id: 'click-frenzy', title: 'Frenesi de Cliques', detail: 'Realize 200 cliques', condition: state => state.totalClicks >= 200 },
  { id: 'destroyer', title: 'Destruidor', detail: 'Destrua 10 computadores', condition: state => state.computersDestroyed >= 10 },
  { id: 'coin-stack', title: 'Colecionador', detail: 'Acumule 10.000 moedas', condition: state => state.totalCoins >= 10000 },
  { id: 'factory-owner', title: 'Dono da Fábrica', detail: 'Compre 1 Fábrica de Destruição', condition: state => state.shop.factory.level >= 1 },
  { id: 'prestige-beginner', title: 'Prestígio Inicial', detail: 'Realize seu primeiro prestígio', condition: state => state.prestigeLevel >= 1 }
];

const DAILY_MISSIONS = [
  { text: 'Destrua 3 computadores', key: 'destroy', target: 3 },
  { text: 'Faça 120 cliques', key: 'clicks', target: 120 },
  { text: 'Ganhe 300 moedas', key: 'coins', target: 300 }
];

const EVENTS = [
  { id: 'double-coins', title: 'Bônus de Moedas', description: 'Multiplicador x2 por 15s', effect: state => state.activateMultiplier(15, 2), rewardText: '+2x moedas ativado!' },
  { id: 'instant-bank', title: 'Explosão de Créditos', description: '+150 moedas instantâneas', effect: state => { state.coins += 150; state.totalCoins += 150; }, rewardText: '+150 moedas adicionadas!' },
  { id: 'overdrive', title: 'Modo Overdrive', description: '+3 cliques/s por 12s', effect: state => { state.tempAutoBonus = 3; state.tempAutoExpires = Date.now() + 12000; }, rewardText: '+3 cliques/s temporários!' }
];

const STAGE_LABELS = [
  'Novo',
  'Arranhado',
  'Rachado',
  'Muito danificado',
  'Soltando fumaça',
  'Pegando fogo',
  'Explodindo'
];

function chooseByWeight(list) {
  const total = list.reduce((acc, item) => acc + item.weight, 0);
  let roll = Math.random() * total;
  for (const item of list) {
    roll -= item.weight;
    if (roll <= 0) return item;
  }
  return list[list.length - 1];
}

function formatValue(value) {
  if (value >= 1e6) return `${(value / 1e6).toFixed(1)}M`;
  if (value >= 1e3) return `${(value / 1e3).toFixed(1)}K`;
  return String(value);
}

function getTodayKey() {
  const now = new Date();
  return `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
}

function randomMission() {
  return DAILY_MISSIONS[Math.floor(Math.random() * DAILY_MISSIONS.length)];
}

function randomEvent() {
  if (Math.random() > 0.28) return null;
  return EVENTS[Math.floor(Math.random() * EVENTS.length)];
}

class PCDestroyer {
  constructor() {
    this.load();
    this.lastSave = Date.now();
    this.initDailyMission();
  }

  get pointsPerClick() {
    const clickUpgrade = this.shop.mouse1.level * SHOP_ITEMS.mouse1.value +
      this.shop.mouse2.level * SHOP_ITEMS.mouse2.value +
      this.shop.keyboard.level * SHOP_ITEMS.keyboard.value +
      this.shop.hammer.level * SHOP_ITEMS.hammer.value +
      this.shop.mallet.level * SHOP_ITEMS.mallet.value;
    const base = 1 + clickUpgrade;
    return Math.max(1, Math.floor(base * this.prestigeBonus * this.multiplier.value));
  }

  get autoClicksPerSecond() {
    const baseAuto = this.shop.autoClick.level * SHOP_ITEMS.autoClick.value +
      this.shop.robot.level * SHOP_ITEMS.robot.value;
    return baseAuto + (this.tempAutoBonus || 0);
  }

  get passiveIncome() {
    return this.shop.factory.level * SHOP_ITEMS.factory.value;
  }

  get playerLevel() {
    return Math.max(1, Math.floor(this.totalClicks / 100) + 1);
  }

  get currentStage() {
    if (!this.currentComputer || this.currentComputer.life <= 0) return 6;
    const damage = COMPUTER_MAX_LIFE - this.currentComputer.life;
    const stage = Math.min(5, Math.floor((damage / COMPUTER_MAX_LIFE) * 6));
    return stage;
  }

  initDailyMission() {
    const savedDaily = localStorage.getItem(DAILY_KEY);
    const today = getTodayKey();
    if (savedDaily) {
      try {
        const parsed = JSON.parse(savedDaily);
        if (parsed.date === today) {
          this.currentMission = parsed.currentMission;
          this.missionProgress = parsed.missionProgress;
          return;
        }
      } catch (err) {
        console.warn('Falha ao ler missão diária:', err);
      }
    }
    this.currentMission = randomMission();
    this.missionProgress = 0;
    this.saveDailyMission();
  }

  saveDailyMission() {
    localStorage.setItem(DAILY_KEY, JSON.stringify({
      date: getTodayKey(),
      currentMission: this.currentMission,
      missionProgress: this.missionProgress
    }));
  }

  save() {
    const data = {
      coins: this.coins,
      totalClicks: this.totalClicks,
      totalCoins: this.totalCoins,
      computersDestroyed: this.computersDestroyed,
      prestigeLevel: this.prestigeLevel,
      prestigeBonus: this.prestigeBonus,
      shop: this.shop,
      multiplier: this.multiplier,
      currentComputer: this.currentComputer,
      achievements: this.achievements,
      sessionSeconds: this.sessionSeconds,
      tempAutoBonus: this.tempAutoBonus,
      tempAutoExpires: this.tempAutoExpires,
      event: this.event
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    this.saveDailyMission();
    this.lastSave = Date.now();
  }

  load() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      this.reset();
      return;
    }
    try {
      const data = JSON.parse(raw);
      this.coins = Number(data.coins) || 0;
      this.totalClicks = Number(data.totalClicks) || 0;
      this.totalCoins = Number(data.totalCoins) || 0;
      this.computersDestroyed = Number(data.computersDestroyed) || 0;
      this.prestigeLevel = Number(data.prestigeLevel) || 0;
      this.prestigeBonus = Number(data.prestigeBonus) || 1;
      this.shop = data.shop || this.defaultShop();
      this.multiplier = data.multiplier || this.defaultMultiplier();
      this.currentComputer = data.currentComputer || this.buildComputer();
      this.achievements = data.achievements || this.defaultAchievements();
      this.sessionSeconds = Number(data.sessionSeconds) || 0;
      this.tempAutoBonus = Number(data.tempAutoBonus) || 0;
      this.tempAutoExpires = Number(data.tempAutoExpires) || 0;
      this.event = data.event || randomEvent();
      this.totalCoins = this.totalCoins || this.coins;
    } catch (err) {
      console.warn('Falha ao carregar progresso:', err);
      this.reset();
    }
  }

  reset() {
    this.coins = 0;
    this.totalCoins = 0;
    this.totalClicks = 0;
    this.computersDestroyed = 0;
    this.prestigeLevel = 0;
    this.prestigeBonus = 1;
    this.shop = this.defaultShop();
    this.multiplier = this.defaultMultiplier();
    this.currentComputer = this.buildComputer();
    this.achievements = this.defaultAchievements();
    this.sessionSeconds = 0;
    this.tempAutoBonus = 0;
    this.tempAutoExpires = 0;
    this.event = randomEvent();
    this.currentMission = randomMission();
    this.missionProgress = 0;
    this.saveDailyMission();
    this.save();
  }

  defaultShop() {
    return {
      mouse1: { level: 0 },
      mouse2: { level: 0 },
      keyboard: { level: 0 },
      hammer: { level: 0 },
      mallet: { level: 0 },
      autoClick: { level: 0 },
      robot: { level: 0 },
      factory: { level: 0 }
    };
  }

  defaultMultiplier() {
    return { active: false, value: 1, expires: 0 };
  }

  defaultAchievements() {
    return ACHIEVEMENTS.map(achievement => ({ id: achievement.id, unlocked: false }));
  }

  buildComputer() {
    const type = chooseByWeight(COMPUTER_TYPES);
    return {
      id: Date.now(),
      name: type.name,
      rarity: type.rarity,
      color: type.color,
      frame: type.frame,
      life: COMPUTER_MAX_LIFE,
      maxLife: COMPUTER_MAX_LIFE,
      stage: 0
    };
  }

  updateStage() {
    this.currentComputer.stage = this.currentStage;
  }

  clickComputer() {
    const damage = this.pointsPerClick;
    this.currentComputer.life = Math.max(0, this.currentComputer.life - damage);
    this.totalClicks += 1;
    this.coins += damage;
    this.totalCoins += damage;
    this.checkMission('clicks', 1);
    this.checkMission('coins', damage);
    if (this.currentComputer.life <= 0) {
      this.explodeComputer();
      return { damage, exploded: true };
    }
    this.updateStage();
    this.checkAchievements();
    this.save();
    return { damage, exploded: false };
  }

  explodeComputer() {
    this.currentComputer.stage = 6;
    this.computersDestroyed += 1;
    const bonus = 80 + Math.floor(this.playerLevel * 2) + (this.currentComputer.rarity === 'Lendário' ? 120 : 0);
    this.coins += bonus;
    this.totalCoins += bonus;
    this.checkMission('destroy', 1);
    this.checkAchievements();
    this.event = randomEvent();
    this.generateComputer();
  }

  generateComputer() {
    this.currentComputer = this.buildComputer();
    this.currentComputer.stage = 0;
  }

  buyUpgrade(key) {
    const item = SHOP_ITEMS[key];
    if (!item) return false;
    const current = this.shop[key].level;
    if (current >= item.maxLevel) return false;
    const cost = this.getUpgradeCost(key);
    if (this.coins < cost) return false;
    this.coins -= cost;
    this.shop[key].level += 1;
    this.save();
    return true;
  }

  getUpgradeCost(key) {
    const item = SHOP_ITEMS[key];
    const current = this.shop[key].level;
    if (current >= item.maxLevel) return Infinity;
    const multiplier = 1 + current * 0.8;
    return Math.ceil(item.cost * multiplier);
  }

  activateMultiplier(seconds, value = 2) {
    this.multiplier = {
      active: true,
      value,
      expires: Date.now() + seconds * 1000
    };
    this.save();
  }

  checkMission(key, amount) {
    if (!this.currentMission || this.currentMission.key !== key) return;
    this.missionProgress += amount;
    if (this.missionProgress > this.currentMission.target) {
      this.missionProgress = this.currentMission.target;
    }
    if (this.missionProgress >= this.currentMission.target) {
      this.completeMission();
    }
    this.saveDailyMission();
  }

  completeMission() {
    const reward = 150 + this.playerLevel * 10;
    this.coins += reward;
    this.totalCoins += reward;
    this.currentMission = randomMission();
    this.missionProgress = 0;
    this.saveDailyMission();
  }

  claimEvent() {
    if (!this.event) return false;
    this.event.effect(this);
    this.event = null;
    this.save();
    return true;
  }

  checkAchievements() {
    ACHIEVEMENTS.forEach(def => {
      const existing = this.achievements.find(item => item.id === def.id);
      if (existing && !existing.unlocked && def.condition(this)) {
        existing.unlocked = true;
      }
    });
  }

  prestige() {
    if (this.coins < 10000 && this.computersDestroyed < 30) return false;
    this.prestigeLevel += 1;
    this.prestigeBonus = 1 + this.prestigeLevel * 0.12;
    this.coins = 0;
    this.totalCoins = 0;
    this.totalClicks = 0;
    this.computersDestroyed = 0;
    this.shop = this.defaultShop();
    this.multiplier = this.defaultMultiplier();
    this.currentComputer = this.buildComputer();
    this.event = randomEvent();
    this.save();
    return true;
  }

  tick(seconds = 1) {
    if (this.multiplier.active && Date.now() >= this.multiplier.expires) {
      this.multiplier = this.defaultMultiplier();
    }
    if (this.tempAutoExpires && Date.now() >= this.tempAutoExpires) {
      this.tempAutoBonus = 0;
      this.tempAutoExpires = 0;
    }
    const autoClicks = this.autoClicksPerSecond * seconds;
    const passive = this.passiveIncome * seconds;
    const totalGain = autoClicks * this.pointsPerClick + passive;
    this.coins += totalGain;
    this.totalCoins += totalGain;
    this.sessionSeconds += seconds;
    if (Date.now() - this.lastSave > SAVE_INTERVAL) this.save();
  }
}

export const game = new PCDestroyer();
export { formatValue, STAGE_LABELS, SHOP_ITEMS, COMPUTER_TYPES };
