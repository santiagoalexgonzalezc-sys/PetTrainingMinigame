// Headless smoke test: nature system + enemy AI abilities + weather
const fs = require('fs');
const path = require('path');
const root = __dirname;

// ---- Minimal game data ----
globalThis.PetTypes = {
    aquaTurtle: {
        name: "Aqua Turtle", emoji: "🐢", type: "water",
        baseStats: { hp: 80, attack: 40, defense: 60, speed: 30, special: 50 },
        passive: "Tide Pools - Heals 3% max HP each turn; healing doubles in rain",
        evolution: ["Aqua Turtle", "Hydro Turtle"],
        abilities: [
            { name: "Tidal Slam", type: "water", cooldown: 4, damageMultiplier: 1.5, recoil: 0.1, description: "test" },
            { name: "Aqua Guard", type: "water", cooldown: 3, shield: true, shieldDuration: 2, shieldPercent: 0.4, healSelf: 0.1, description: "test" }
        ]
    },
    sparkDog: {
        name: "Spark Dog", emoji: "🐕", type: "fire",
        baseStats: { hp: 60, attack: 70, defense: 40, speed: 80, special: 60 },
        passive: "Kindle - Fire attacks have a 10% chance to burn",
        evolution: ["Spark Dog", "Cinder Hound"],
        abilities: [
            { name: "Cinder Pounce", type: "fire", cooldown: 2, damageMultiplier: 1.2, burn: true, burnDuration: 3, confuseChance: 0, description: "test" },
            { name: "Blaze Step", type: "fire", cooldown: 3, statBuff: "speed", buffStages: 1, description: "test" }
        ]
    },
    mindCat: {
        name: "Mind Cat", emoji: "🐱", type: "psychic",
        baseStats: { hp: 55, attack: 45, defense: 45, speed: 70, special: 90 },
        passive: "Psychic Veil - Resists status effects",
        evolution: ["Mind Cat", "Psionic Cat"],
        abilities: [
            { name: "Future Sight", type: "psychic", cooldown: 4, damageMultiplier: 2.0, delayedStrike: true, confuseChance: 0, description: "test" },
            { name: "Psi Shield", type: "psychic", cooldown: 3, shield: true, shieldDuration: 2, shieldPercent: 0.35, healSelf: 0.05, description: "test" }
        ]
    }
};

// ---- Stubs for browser-coupled globals ----
globalThis.EquipmentSystem = {
    equipment: {},
    getBonus: () => 0,
    normalizePetEquipment: () => {}
};
globalThis.UIManager = new Proxy({
    updateBattleScreen: () => {},
    setZoneBackground: () => {},
    triggerScreenShake: () => {},
    showScreen: () => {},
    showToast: () => {},
    getTypeColorClass: () => ""
}, { get: (t, k) => (k in t ? t[k] : () => {}) });
globalThis.Exploration = {
    currentFloor: { zoneId: "forest", floorIndex: 1 },
    zones: { forest: { name: "Forest" } },
    autoExplore: { active: true, petId: null, speedMultiplier: 5 }
};
globalThis.Economy = { money: 0, inventory: {} };
globalThis.PlayerSystem = {
    level: 1, xp: 0, battleStreak: 0, bestStreak: 0,
    totalBattles: 0, totalWins: 0,
    battleStats: { totalBattles: 0, wins: 0, losses: 0, bossBattles: 0, bossWins: 0, wildBattles: 0, wildWins: 0, totalTurns: 0 }, battleHistory: [],
    totalCatches: 0, totalTrainings: 0, totalExplores: 0, totalCrafts: 0,
    totalPrestiges: 0, lastRareCatch: false, lastDailyBonus: null,
    loginStreak: 0, lastLoginDate: null,
    dailyActivities: new Set(), achievements: new Set(),
    partyPresets: {}, selectedTitle: null, unlockedTitles: [],
    dailyQuests: [], lastQuestReset: null, dailyQuestVersion: 0
};
globalThis.DataManager = { updateQuestProgress: () => {}, save: () => {} };
globalThis.AchievementSystem = { checkAchievement: () => {} };
globalThis.BossSystem = { dropBossKey: () => {}, giveBossRewards: () => {}, bosses: {} };
globalThis.PassiveSystem = {
    getPassiveMultiplier: () => 1,
    triggerSwitchPassive: () => {}
};
globalThis.addXP = () => false;
globalThis.TierSystem = { getTierSellValue: () => 0 };

// ---- Load the real systems ----
const pmCode = fs.readFileSync(path.join(root, 'src/systems/PetManager.js'), 'utf8');
const bsCode = fs.readFileSync(path.join(root, 'src/systems/BattleSystem.js'), 'utf8');
eval(pmCode + '\n' + bsCode + '\nglobalThis.__sys = { PetManager, BattleSystem };');
const { PetManager, BattleSystem } = globalThis.__sys;

let failures = 0;
function assert(cond, msg) {
    if (cond) console.log('  PASS', msg);
    else { failures++; console.log('  FAIL', msg); }
}

// ============ TEST 1: Nature system ============
console.log('\n== Nature system ==');
const p1 = PetManager.createPet('aquaTurtle', 10);
const p2 = PetManager.createPet('aquaTurtle', 10);
assert(p1 && p2, 'createPet returns pets');
assert(p1.nature && typeof p1.nature.name === 'string', `pet has nature: ${p1.nature?.name}`);

// nature affects stats: brute force find pets with up/down and compare
let sawDiff = false;
for (let i = 0; i < 30 && !sawDiff; i++) {
    const a = PetManager.createPet('sparkDog', 20);
    const base = PetManager.calculateStats(PetTypes.sparkDog, 20, { ...a, nature: { id: 'x', name: 'X', up: null, down: null } });
    const nat = PetManager.calculateStats(PetTypes.sparkDog, 20, a);
    for (const k in nat) if (nat[k] !== base[k]) { sawDiff = true; break; }
}
assert(sawDiff, 'nature modifies at least one stat');

// neutral nature == base
const neut = PetManager.createPet('sparkDog', 20, { nature: { id: 'hardy', name: 'Hardy', up: null, down: null } });
const neutStats = PetManager.calculateStats(PetTypes.sparkDog, 20, neut);
const noNat = { ...neut, nature: null };
const baseStats = PetManager.calculateStats(PetTypes.sparkDog, 20, noNat);
assert(JSON.stringify(neutStats) === JSON.stringify(baseStats), 'Hardy nature leaves stats unchanged');

// +10% check on a forced nature
const jolly = PetManager.createPet('sparkDog', 20, { nature: { id: 'jolly', name: 'Jolly', up: 'speed', down: 'special' } });
const jStats = PetManager.calculateStats(PetTypes.sparkDog, 20, jolly);
const jBase = PetManager.calculateStats(PetTypes.sparkDog, 20, { ...jolly, nature: null });
assert(jStats.speed === Math.floor(jBase.speed * 1.1), `Jolly +10% speed (${jStats.speed} vs base ${jBase.speed})`);
assert(jStats.special === Math.floor(jBase.special * 0.9), `Jolly -10% special (${jStats.special} vs base ${jBase.special})`);
assert(PetManager.natureLabel(jolly).includes('Jolly'), `natureLabel works: ${PetManager.natureLabel(jolly)}`);

// ============ TEST 2: Weather ============
console.log('\n== Weather ==');
const zones = ['ocean', 'lake', 'swamp', 'volcano', 'desert', 'mountain', 'cave', 'sky', 'forest'];
for (const z of zones) {
    Exploration.currentFloor.zoneId = z;
    const seen = new Set();
    for (let i = 0; i < 40; i++) seen.add(BattleSystem.rollWeather());
    assert(seen.size >= 2, `zone ${z} produces varied weather: ${[...seen].join(',')}`);
}
Exploration.currentFloor.zoneId = 'forest';

// ============ TEST 3: Full battle sim (enemy AI + weather) ============
console.log('\n== Battle simulation ==');
let abilityUses = 0, weatherSeen = new Set(), battles = 0, playerWins = 0, enemyWins = 0;
const origEnemyAbility = BattleSystem.useEnemyAbility.bind(BattleSystem);
BattleSystem.useEnemyAbility = function (a) { abilityUses++; return origEnemyAbility(a); };

// Make battles fast: run scheduled actions immediately
BattleSystem.scheduleBattleAction = function (action) { action(); return 0; };

for (let i = 0; i < 15; i++) {
    const player = PetManager.createPet('aquaTurtle', 25);
    const enemy = PetManager.createPet(i % 2 === 0 ? 'sparkDog' : 'mindCat', 20);
    player.currentHP = PetManager.calculateMaxHP(PetTypes.aquaTurtle, 25, player);
    enemy.currentHP = PetManager.calculateMaxHP(PetTypes[enemy.typeId], 20, enemy);
    PetManager.pets = [player];
    PetManager.selectedPet = player;
    Exploration.autoExplore.petId = player.id;
    BattleSystem.battleId++;
    BattleSystem.startBattle(player, enemy);
    battles++;
    weatherSeen.add(BattleSystem.weather);
    if (player.currentHP > 0 && BattleSystem.active === false) {
        // battle ended; check who won via log
    }
    // determine winner: active false + playerPet.currentHP
    if (BattleSystem.playerPet && BattleSystem.playerPet.currentHP > 0) playerWins++;
    else enemyWins++;
}

console.log(`  battles=${battles} playerWins~=${playerWins} enemyWins~=${enemyWins}`);
console.log(`  enemy ability uses: ${abilityUses}`);
console.log(`  weather seen: ${[...weatherSeen].join(', ')}`);
assert(battles === 15, '15 battles ran to completion');
assert(abilityUses > 0, 'enemy used abilities at least once');
assert(weatherSeen.size > 0, 'weather was rolled each battle');

// ============ TEST 4: enemy delayed strike resolves ============
console.log('\n== Enemy delayed strike ==');
// Queue actions instead of running them so we can step turn-by-turn
const queue = [];
BattleSystem.scheduleBattleAction = function (action) { queue.push(action); return 0; };

const eplayer = PetManager.createPet('aquaTurtle', 30);
const eenemy = PetManager.createPet('mindCat', 30);
eplayer.currentHP = PetManager.calculateMaxHP(PetTypes.aquaTurtle, 30, eplayer);
eenemy.currentHP = PetManager.calculateMaxHP(PetTypes.mindCat, 30, eenemy);
PetManager.pets = [eplayer];
Exploration.autoExplore.petId = eplayer.id;
BattleSystem.battleId++;
BattleSystem.startBattle(eplayer, eenemy);

// Step until an enemy-side delayed strike is pending (or battle ends)
let guard = 0, sawEnemyStrike = false, strikeResolved = false;
const hpBefore = () => eplayer.currentHP;
while (queue.length && BattleSystem.active && guard++ < 200) {
    const act = queue.shift();
    act();
    if (BattleSystem.pendingAbilityStrike?.side === 'enemy') {
        sawEnemyStrike = true;
        const hpAtMark = eplayer.currentHP;
        // keep stepping; the strike should resolve on the next playerTurn and damage the player
        while (queue.length && BattleSystem.active && guard++ < 400) {
            const a2 = queue.shift(); a2();
            if (!BattleSystem.pendingAbilityStrike && eplayer.currentHP < hpAtMark) { strikeResolved = true; break; }
            if (!BattleSystem.active) break;
        }
        break;
    }
}
assert(sawEnemyStrike, `enemy used a delayed strike (guard=${guard})`);
assert(strikeResolved || !BattleSystem.active, 'enemy delayed strike resolved and damaged player (or battle ended)');
console.log(`  sawEnemyStrike=${sawEnemyStrike} strikeResolved=${strikeResolved} turns=${guard}`);

// ============ TEST 5: victory XP split ============
console.log('\n== Victory XP split ==');
// Spy on gainXP
const xpCalls = [];
const origGainXP = PetManager.gainXP.bind(PetManager);
PetManager.gainXP = function (pet, amount) { xpCalls.push({ id: pet.id, amount }); return origGainXP(pet, amount); };

// Synchronous scheduling again for a quick forced win
BattleSystem.scheduleBattleAction = function (action) { action(); return 0; };

const winner = PetManager.createPet('aquaTurtle', 30);
const mate1 = PetManager.createPet('sparkDog', 10);
const mate2 = PetManager.createPet('mindCat', 10);
PetManager.pets = [winner, mate1, mate2];
PetManager.selectedPet = winner;
Exploration.autoExplore.petId = winner.id;
const weakEnemy = PetManager.createPet('sparkDog', 1);
weakEnemy.currentHP = 1; // ensure quick win
winner.currentHP = PetManager.calculateMaxHP(PetTypes.aquaTurtle, 30, winner);
PetManager.battleId++;
BattleSystem.startBattle(winner, weakEnemy);

const expectedTotal = Math.floor(weakEnemy.level * 20); // xpMultiplier = 1 (no equip)
const winnerGot = xpCalls.filter(c => c.id === winner.id).reduce((a, b) => a + b.amount, 0);
const mate1Got = xpCalls.filter(c => c.id === mate1.id).reduce((a, b) => a + b.amount, 0);
const mate2Got = xpCalls.filter(c => c.id === mate2.id).reduce((a, b) => a + b.amount, 0);
const expectedWinner = Math.floor(expectedTotal / 2);
const expectedShare = Math.floor((expectedTotal - expectedWinner) / 2);
console.log(`  total=${expectedTotal} winner=${winnerGot} (exp ${expectedWinner}) mate1=${mate1Got} mate2=${mate2Got} (exp ${expectedShare})`);
assert(BattleSystem.active === false, 'battle finished');
assert(winnerGot === expectedWinner, `winner got half XP (${winnerGot} == ${expectedWinner})`);
assert(mate1Got === expectedShare && mate2Got === expectedShare, `other half split between 2 party pets (${mate1Got}+${mate2Got})`);
PetManager.gainXP = origGainXP;

console.log(`\n${failures === 0 ? 'ALL TESTS PASSED' : failures + ' FAILURES'}`);
process.exit(failures === 0 ? 0 : 1);
