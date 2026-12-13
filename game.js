// ==================== DATA MANAGER ====================
const DataManager = {
    save() {
        const data = {
            pets: PetManager.pets,
            storage: PetManager.storage,
            money: Economy.money,
            inventory: Economy.inventory,
            selectedPet: PetManager.selectedPet?.id || null,
            hasStarter: Game.hasStarter,
            explorationCooldowns: Exploration.cooldowns,
            explorationEncounterCount: Exploration.explorationEncounterCount,
            player: {
                level: PlayerSystem.level,
                xp: PlayerSystem.xp,
                battleStreak: PlayerSystem.battleStreak,
                bestStreak: PlayerSystem.bestStreak,
                unlockedZones: PlayerSystem.unlockedZones,
                totalBattles: PlayerSystem.totalBattles,
                totalWins: PlayerSystem.totalWins,
                battleStats: PlayerSystem.battleStats,
                battleHistory: PlayerSystem.battleHistory,
                totalCatches: PlayerSystem.totalCatches,
                totalTrainings: PlayerSystem.totalTrainings,
                totalExplores: PlayerSystem.totalExplores,
                totalCrafts: PlayerSystem.totalCrafts,
                totalPrestiges: PlayerSystem.totalPrestiges,
                lastRareCatch: PlayerSystem.lastRareCatch,
                lastDailyBonus: PlayerSystem.lastDailyBonus,
                loginStreak: PlayerSystem.loginStreak,
                lastLoginDate: PlayerSystem.lastLoginDate,
                dailyActivities: Array.from(PlayerSystem.dailyActivities),
                achievements: Array.from(PlayerSystem.achievements),
                partyPresets: PlayerSystem.partyPresets,
                selectedTitle: PlayerSystem.selectedTitle,
                unlockedTitles: PlayerSystem.unlockedTitles,
                dailyQuests: PlayerSystem.dailyQuests,
                lastQuestReset: PlayerSystem.lastQuestReset,
                dailyQuestVersion: PlayerSystem.dailyQuestVersion
            },
             maxPartySize: PetManager.maxPartySize,
            maxTotalPets: PetManager.maxTotalPets
        };
        localStorage.setItem("petSimulator", JSON.stringify(data));
    },

    load() {
        const data = JSON.parse(localStorage.getItem("petSimulator"));
        if (data) {
            PetManager.pets = data.pets || [];
            PetManager.storage = data.storage || [];
            Economy.money = data.money || 100;
            Economy.inventory = data.inventory || { basicBall: 5, potion: 3, tierStone: 0, xpOrb: 0, rareXpOrb: 0, precisionGuide: 0, focusIncense: 0, woodStick: 0, rock: 0, leather: 0, ore: 0, herbs: 0, crystal: 0, darkRock: 0, gem: 0, bossKey: 0, dragonScale: 0, phoenixFeather: 0, abyssalPearl: 0, ancientRoot: 0, stormEssence: 0, shadowEssence: 0, prismShard: 0, venomSac: 0, titaniumPlate: 0, mithrilThread: 0, frostCrystal: 0, shadowCloth: 0, thunderShard: 0, natureEssence: 0, obsidianBlade: 0, starMetal: 0, phoenixEmber: 0, tidalGem: 0, stormCore: 0, abyssalStone: 0, prismLens: 0, toxicFang: 0, spiritOrb: 0, ancientRune: 0, soulFragment: 0, timeDust: 0, eternalEssence: 0, voidCrystal: 0, celestialDust: 0, fireEssence: 0, waterOrb: 0, grassSeed: 0, electricSpark: 0, iceShard: 0, poisonVial: 0, darkFragment: 0, fairyDust: 0, psychicGem: 0, groundStone: 0, flyingFeather: 0, ghostEssence: 0, bugShell: 0, steelIngot: 0, fightingBand: 0, magicCrystal: 0, ancientScroll: 0, mysticRune: 0, starFragment: 0, moonStone: 0, sunStone: 0, thunderStone: 0, waterStone: 0, fireStone: 0, leafStone: 0, monsterHorn: 0, beastFur: 0, snakeScale: 0, birdWing: 0, wolfFang: 0, bearClaw: 0, spiderSilk: 0, turtleShell: 0, goldNugget: 0, silverOre: 0, platinumBar: 0, diamond: 0, ruby: 0, sapphire: 0, emerald: 0, topaz: 0, amethyst: 0, chaosOrb: 0, timeCrystal: 0, soulStone: 0, divineFeather: 0, voidEssence: 0 };
            PetManager.pets.forEach(p => {
                if (p.prestigeLevel === undefined) p.prestigeLevel = 0;
                if (p.bonusStats === undefined) p.bonusStats = { hp: 0, attack: 0, defense: 0, speed: 0, special: 0 };
                if (p.levelBonusStats === undefined) p.levelBonusStats = { hp: 0, attack: 0, defense: 0, speed: 0, special: 0 };
                if (p.shiny === undefined) p.shiny = false;
                if (p.shinyBonus === undefined) p.shinyBonus = { hp: 0, attack: 0, defense: 0, speed: 0, special: 0 };
                if (!Array.isArray(p.equipment)) {
                    if (p.equipment && typeof p.equipment === "string") {
                        p.equipment = [p.equipment];
                    } else {
                        p.equipment = [];
                    }
                }
                EquipmentSystem.normalizePetEquipment(p);
                
                // Fix malformed tiers from old upgrade bug
                if (!p.tier || typeof p.tier !== "string" || p.tier.length < 2) {
                    if (p.tier && ["D","C","B","A","S"].includes(p.tier)) {
                        p.tier = p.tier + "1";
                    } else {
                        p.tier = "D1";
                    }
                }
                p.tierBonus = PetManager.calculateTierBonus(p.tier);
                const template = PetTypes[p.typeId];
                if (template) {
                    p.stats = PetManager.calculateStats(template, p.level, p);
                    const newMaxHP = PetManager.calculateMaxHP(template, p.level, p);
                    p.currentHP = Math.min(p.currentHP, newMaxHP);
                }
            });
            PetManager.storage.forEach(p => {
                if (p.prestigeLevel === undefined) p.prestigeLevel = 0;
                if (p.bonusStats === undefined) p.bonusStats = { hp: 0, attack: 0, defense: 0, speed: 0, special: 0 };
                if (p.levelBonusStats === undefined) p.levelBonusStats = { hp: 0, attack: 0, defense: 0, speed: 0, special: 0 };
                if (p.shiny === undefined) p.shiny = false;
                if (p.shinyBonus === undefined) p.shinyBonus = { hp: 0, attack: 0, defense: 0, speed: 0, special: 0 };
                if (!Array.isArray(p.equipment)) {
                    if (p.equipment && typeof p.equipment === "string") {
                        p.equipment = [p.equipment];
                    } else {
                        p.equipment = [];
                    }
                }
                EquipmentSystem.normalizePetEquipment(p);
                
                // Fix malformed tiers from old upgrade bug
                if (!p.tier || typeof p.tier !== "string" || p.tier.length < 2) {
                    if (p.tier && ["D","C","B","A","S"].includes(p.tier)) {
                        p.tier = p.tier + "1";
                    } else {
                        p.tier = "D1";
                    }
                }
                p.tierBonus = PetManager.calculateTierBonus(p.tier);
                const template = PetTypes[p.typeId];
                if (template) {
                    p.stats = PetManager.calculateStats(template, p.level, p);
                    const newMaxHP = PetManager.calculateMaxHP(template, p.level, p);
                    p.currentHP = Math.min(p.currentHP, newMaxHP);
                }
            });
            PetManager.selectedPet = PetManager.pets.find(p => String(p.id) === String(data.selectedPet)) || null;
            Game.hasStarter = data.hasStarter || false;
            Exploration.cooldowns = data.explorationCooldowns || {};
            Exploration.explorationEncounterCount = Number.isInteger(data.explorationEncounterCount)
                ? data.explorationEncounterCount
                : 0;
            
            // Migration: initialize PlayerSystem if missing
            if (data.player) {
                PlayerSystem.level = data.player.level || 1;
                PlayerSystem.xp = data.player.xp || 0;
                PlayerSystem.battleStreak = data.player.battleStreak || 0;
                PlayerSystem.bestStreak = data.player.bestStreak || 0;
                PlayerSystem.unlockedZones = data.player.unlockedZones || ["forest", "cave", "lake", "mountain", "desert", "ocean", "volcano", "swamp", "sky", "toxicMarsh", "darkforest"];
                PlayerSystem.totalBattles = data.player.totalBattles || 0;
                PlayerSystem.totalCatches = data.player.totalCatches || 0;
                PlayerSystem.totalTrainings = data.player.totalTrainings || 0;
                PlayerSystem.totalExplores = data.player.totalExplores || 0;
                PlayerSystem.totalCrafts = data.player.totalCrafts || 0;
                PlayerSystem.totalPrestiges = data.player.totalPrestiges || 0;
                PlayerSystem.totalWins = data.player.totalWins || 0;
                PlayerSystem.battleStats = {
                    totalBattles: data.player.battleStats?.totalBattles ?? PlayerSystem.totalBattles,
                    wins: data.player.battleStats?.wins ?? PlayerSystem.totalWins,
                    losses: data.player.battleStats?.losses ?? Math.max(0, PlayerSystem.totalBattles - PlayerSystem.totalWins),
                    bossBattles: data.player.battleStats?.bossBattles ?? 0,
                    bossWins: data.player.battleStats?.bossWins ?? 0,
                    wildBattles: data.player.battleStats?.wildBattles ?? 0,
                    wildWins: data.player.battleStats?.wildWins ?? 0,
                    totalTurns: data.player.battleStats?.totalTurns ?? 0
                };
                PlayerSystem.battleHistory = Array.isArray(data.player.battleHistory)
                    ? data.player.battleHistory.slice(0, 50)
                    : [];
                PlayerSystem.lastRareCatch = data.player.lastRareCatch || false;
                PlayerSystem.lastDailyBonus = data.player.lastDailyBonus || null;
                PlayerSystem.loginStreak = data.player.loginStreak || 0;
                PlayerSystem.lastLoginDate = data.player.lastLoginDate || null;
                PlayerSystem.dailyActivities = new Set(Array.isArray(data.player.dailyActivities) ? data.player.dailyActivities : []);
                PlayerSystem.achievements = new Set(Array.isArray(data.player.achievements) ? data.player.achievements : []);
                PlayerSystem.partyPresets = data.player.partyPresets || {};
                PlayerSystem.selectedTitle = data.player.selectedTitle || null;
                PlayerSystem.unlockedTitles = Array.isArray(data.player.unlockedTitles) ? data.player.unlockedTitles : [];
                PlayerSystem.dailyQuests = data.player.dailyQuests || [];
                PlayerSystem.lastQuestReset = data.player.lastQuestReset || null;
                PlayerSystem.dailyQuestVersion = data.player.dailyQuestVersion || 0;
            } else {
                PlayerSystem.level = 1;
                PlayerSystem.xp = 0;
                PlayerSystem.battleStreak = 0;
                PlayerSystem.bestStreak = 0;
                PlayerSystem.unlockedZones = ["forest", "cave", "lake", "mountain", "desert", "ocean", "volcano", "swamp", "sky", "toxicMarsh", "darkforest"];
                PlayerSystem.totalBattles = 0;
                PlayerSystem.totalCatches = 0;
                PlayerSystem.totalTrainings = 0;
                PlayerSystem.totalExplores = 0;
                PlayerSystem.totalCrafts = 0;
                PlayerSystem.totalPrestiges = 0;
                PlayerSystem.totalWins = 0;
                PlayerSystem.battleStats = {
                    totalBattles: 0, wins: 0, losses: 0, bossBattles: 0,
                    bossWins: 0, wildBattles: 0, wildWins: 0, totalTurns: 0
                };
                PlayerSystem.battleHistory = [];
                PlayerSystem.lastDailyBonus = null;
                PlayerSystem.loginStreak = 0;
                PlayerSystem.lastLoginDate = null;
                PlayerSystem.dailyActivities = new Set();
                PlayerSystem.achievements = new Set();
                PlayerSystem.partyPresets = {};
                PlayerSystem.selectedTitle = null;
                PlayerSystem.unlockedTitles = [];
                PlayerSystem.dailyQuests = [];
                PlayerSystem.lastQuestReset = null;
                PlayerSystem.dailyQuestVersion = 0;
            }
            
            // Migration: restore maxPartySize and maxTotalPets from save or defaults
            PetManager.maxPartySize = data.maxPartySize || 6;
            PetManager.maxTotalPets = data.maxTotalPets || 300;

            // Check daily login rewards
            this.checkDailyLogin();

            // Check daily quests reset
            this.checkDailyQuests();
        }
    },

    checkDailyQuests() {
        const today = new Date().toDateString();
        if (PlayerSystem.lastQuestReset !== today || PlayerSystem.dailyQuestVersion < 2) {
            this.generateDailyQuests();
            PlayerSystem.lastQuestReset = today;
            DataManager.save();
        }
    },

    generateDailyQuests() {
        const questTemplates = [
            { type: "defeat", target: "grass", count: 5, reward: 200, rewardMaterial: "herbs", rewardQty: 2, description: "Defeat 5 grass-type pets" },
            { type: "defeat", target: "fire", count: 5, reward: 200, rewardMaterial: "fireEssence", rewardQty: 1, description: "Defeat 5 fire-type pets" },
            { type: "defeat", target: "water", count: 5, reward: 200, rewardMaterial: "waterOrb", rewardQty: 1, description: "Defeat 5 water-type pets" },
            { type: "craft", target: "potion", count: 3, reward: 150, description: "Craft 3 potions" },
            { type: "craft", target: "xpOrb", count: 2, reward: 200, rewardMaterial: "crystal", rewardQty: 2, description: "Craft 2 XP Orbs" },
            { type: "explore", target: "any", count: 3, reward: 150, rewardMaterial: "magicCrystal", rewardQty: 1, description: "Explore 3 times" },
            { type: "train", target: "any", count: 5, reward: 150, description: "Train 5 times" },
            { type: "catch", target: "any", count: 3, reward: 200, description: "Catch 3 pets" },
            { type: "winNoSwitch", target: "any", count: 1, reward: 250, rewardTitle: "dailyChampion", description: "Win a battle without switching pets" },
            { type: "winWithType", target: "water", count: 2, reward: 250, rewardMaterial: "waterOrb", rewardQty: 2, description: "Win 2 battles using a Water-type pet" },
            { type: "winWithType", target: "electric", count: 2, reward: 250, rewardMaterial: "electricSpark", rewardQty: 2, description: "Win 2 battles using an Electric-type pet" },
            { type: "defeat", target: "poison", count: 3, reward: 225, rewardMaterial: "snakeScale", rewardQty: 1, description: "Defeat 3 poison-type pets" }
        ];

        const shuffled = [...questTemplates].sort(() => Math.random() - 0.5);
        PlayerSystem.dailyQuests = shuffled.slice(0, 3).map((template, index) => ({
            ...template,
            id: `quest_${Date.now()}_${index}`,
            progress: 0,
            completed: false
        }));
        PlayerSystem.dailyQuestVersion = 2;
    },

    updateQuestProgress(type, target, amount = 1) {
        PlayerSystem.dailyQuests.forEach(quest => {
            if (quest.completed) return;
            if (quest.type === type && (quest.target === target || quest.target === "any")) {
                const questCount = quest.count || 1;
                quest.progress = Math.min(quest.progress + amount, questCount);
                if (quest.progress >= questCount) {
                    quest.completed = true;
                    this.completeDailyQuest(quest);
                    DataManager.save();
                }
            }
        });
    },

    completeDailyQuest(quest) {
        const rewardGold = typeof quest.reward === "number" ? quest.reward : quest.reward?.gold || 0;
        const rewardMaterial = quest.rewardMaterial || quest.reward?.material;
        const rewardQty = quest.rewardQty || quest.reward?.qty || 0;
        const rewardTitle = quest.rewardTitle;
        Economy.money += rewardGold;

        if (rewardMaterial && rewardQty > 0) {
            Economy.inventory[rewardMaterial] = (Economy.inventory[rewardMaterial] || 0) + rewardQty;
        }
        if (rewardTitle && TitleSystem.titles[rewardTitle] && !PlayerSystem.unlockedTitles.includes(rewardTitle)) {
            PlayerSystem.unlockedTitles.push(rewardTitle);
        }

        const rewards = [`+${rewardGold}💰`];
        if (rewardMaterial && rewardQty > 0) {
            const name = rewardMaterial.replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/^./, c => c.toUpperCase());
            rewards.push(`+${rewardQty} ${name}`);
        }
        if (rewardTitle) {
            rewards.push(`Title unlocked: ${TitleSystem.titles[rewardTitle].name}`);
        }
        UIManager.showToast(`🎯 Quest Complete: ${quest.description}! ${rewards.join(" · ")}`);
    },

    checkDailyLogin() {
        const today = new Date().toDateString();
        const lastLogin = PlayerSystem.lastLoginDate;

        if (lastLogin !== today) {
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);

            if (lastLogin === yesterday.toDateString()) {
                // Consecutive day
                PlayerSystem.loginStreak++;
            } else {
                // Streak broken
                PlayerSystem.loginStreak = 1;
            }

            PlayerSystem.lastLoginDate = today;

            // Calculate reward based on streak
            const baseReward = 100;
            const streakBonus = Math.min(PlayerSystem.loginStreak * 20, 500);
            const totalReward = baseReward + streakBonus;

            Economy.money += totalReward;

            // Show notification
            setTimeout(() => {
                UIManager.showToast(`🎁 Daily Login Bonus! Day ${PlayerSystem.loginStreak}: +${totalReward}💰`);
            }, 500);

            DataManager.save();
        }
    },

    resetAccount() {
        if (confirm("Are you sure you want to reset your account? This will delete all pets, money, and progress!")) {
            localStorage.removeItem("petSimulator");
            location.reload();
        }
    }
};

// ==================== DATA LOADING ====================
// Embedded fallback data (currently used, can be replaced by JSON files)
// Data has been extracted to data/ folder for easier game balance tuning
// To use JSON files instead of embedded data, convert to ES modules first

// ==================== PET DEFINITIONS ====================
const PetTypes = {
    // Fire Types
    emberFox: {
        name: "Ember Fox",
        emoji: "🦊",
        type: "fire",
        baseStats: { hp: 65, attack: 52, defense: 43, speed: 65, special: 60 },
        passive: "Blaze - Low HP increases Fire damage",
        ability: {
            name: "Fireball",
            type: "fire",
            cooldown: 2,
            description: "Deals based on special + 5 flat. Leaves the opponent burning for the rest of the battle (25% of initial damage per turn).",
            burn: true
        },
        evolution: ["Ember Fox", "Inferno Fox", "Phoenix Lord"]
    },
    flameCat: {
        name: "Flame Cat",
        emoji: "🐱",
        type: "fire",
        baseStats: { hp: 68, attack: 55, defense: 40, speed: 60, special: 55 },
        passive: "Intimidate - Lowers enemy attack by 1 stage on switch in",
        ability: {
            name: "Ember Surge",
            type: "fire",
            cooldown: 3,
            description: "Hits with fire power + 3 flat. Burns the enemy (25% of initial dmg/turn for 3 turns).",
            burn: true,
            burnDuration: 3
        },
        evolution: ["Flame Cat", "Blaze Cat", "Magma Tiger"]
    },
    sparkDog: {
        name: "Spark Dog",
        emoji: "🐶",
        type: "fire",
        baseStats: { hp: 70, attack: 50, defense: 45, speed: 55, special: 50 },
        passive: "Kindling Core - Immune to Fire; absorbs Fire moves for a 1.15x Fire power boost",
        abilities: [
            {
                name: "Cinder Pounce",
                type: "fire",
                cooldown: 3,
                damageMultiplier: 1.3,
                burn: true,
                burnDuration: 3,
                description: "Pounces with burning claws for 1.3x damage, igniting the enemy for 3 turns."
            },
            {
                name: "Kindled Rush",
                type: "fire",
                cooldown: 3,
                damageMultiplier: 1.2,
                speedDrop: 1,
                description: "Rushes through flames for 1.2x damage and slows the enemy's Speed by 1 stage."
            },
            {
                name: "Blaze Step",
                type: "fire",
                cooldown: 3,
                statBuff: "speed",
                buffStages: 2,
                description: "Moves like living fire, raising the user's Speed by 2 stages."
            }
        ],

        evolution: ["Spark Dog", "Fire Hound", "Inferno Wolf"]
    },
    cinderHawk: {
        name: "Cinder Hawk",
        emoji: "🦅",
        type: "fire",
        baseStats: { hp: 68, attack: 58, defense: 42, speed: 62, special: 58 },
        passive: "Meltdown - Fire damage increases by 1.25x when HP drops below 25%",
        abilities: [
            {
                name: "Sky Dive",
                type: "fire",
                cooldown: 4,
                damageMultiplier: 1.7,
                recoil: 0.2,
                description: "Dive-bombs from the sky for 1.7x damage, taking 20% recoil damage."
            },
            {
                name: "Ember Dust",
                type: "fire",
                cooldown: 3,
                damageMultiplier: 0.7,
                confuse: true,
                confuseChance: 0.35,
                description: "Sheds burning feathers dealing 0.7x damage with a 35% chance to confuse the enemy."
            },
            {
                name: "Solar Glide",
                type: "fire",
                cooldown: 4,
                statBuff: "special",
                buffStages: 2,
                description: "Rides a thermal current, raising the user's Special by 2 stages."
            }
        ],

        evolution: ["Ember Hawk", "Cinder Hawk", "Solar Phoenix"]
    },

    // Water Types
    aquaTurtle: {
        name: "Aqua Turtle",
        emoji: "🐢",
        type: "water",
        baseStats: { hp: 75, attack: 40, defense: 65, speed: 35, special: 50 },
        passive: "Tide Pools - Heals 3% max HP each turn; healing doubles in rain",
        abilities: [
            {
                name: "Tidal Slam",
                type: "water",
                cooldown: 4,
                damageMultiplier: 1.5,
                recoil: 0.1,
                description: "A heavy water strike dealing 1.5x damage. The user takes 10% recoil damage."
            },
            {
                name: "Aqua Guard",
                type: "water",
                cooldown: 3,
                shield: true,
                shieldDuration: 2,
                shieldPercent: 0.4,
                healSelf: 0.1,
                description: "Summons a water barrier, shielding the user for 2 turns (blocks 40% of incoming damage) and healing 10% max HP."
            }
        ],
        evolution: ["Aqua Turtle", "Hydro Turtle", "Ocean Guardian"]
    },
    mistFrog: {
        name: "Mist Frog",
        emoji: "🐸",
        type: "water",
        baseStats: { hp: 70, attack: 45, defense: 50, speed: 55, special: 55 },
        passive: "Misty Agility - Speed doubles in rain; Water moves gain 10% accuracy",
        abilities: [
            {
                name: "Bubble Net",
                type: "water",
                cooldown: 2,
                damageMultiplier: 1,
                speedDrop: 2,
                description: "Envelops the enemy in bubbles for damage and drops their Speed by 2 stages."
            },
            {
                name: "Mist Veil",
                type: "water",
                cooldown: 3,
                shield: true,
                shieldDuration: 2,
                shieldPercent: 0.3,
                description: "Summons a dense mist, shielding the user for 2 turns (blocks 30% damage)."
            },
            {
                name: "Croak Burst",
                type: "water",
                cooldown: 3,
                damageMultiplier: 1.2,
                attackDrop: 1,
                description: "Emits a deafening croak for 1.2x damage, lowering the enemy's Attack by 1 stage."
            }
        ],

        evolution: ["Mist Frog", "Storm Frog", "Tidal King"]
    },
    waveWhale: {
        name: "Wave Whale",
        emoji: "🐋",
        type: "water",
        baseStats: { hp: 80, attack: 45, defense: 55, speed: 40, special: 60 },
        passive: "Aqua Vein - Absorbs Water moves; converts 50% of absorbed damage into HP",
        abilities: [
            {
                name: "Tsunami Crash",
                type: "water",
                cooldown: 4,
                damageMultiplier: 1.8,
                drainPercent: 0.25,
                description: "Calls down a crushing wave for 1.8x damage, recovering HP equal to 25% of the damage dealt."
            },
            {
                name: "Sonar Pulse",
                type: "water",
                cooldown: 3,
                defenseDrop: 1,
                description: "Deals water damage and lowers the enemy's Defense by 1 stage."
            },
            {
                name: "Abyssal Guard",
                type: "water",
                cooldown: 4,
                shield: true,
                shieldDuration: 3,
                shieldPercent: 0.45,
                healSelf: 0.15,
                description: "Summons an abyssal barrier, shielding the user for 3 turns (blocks 45% damage) and healing 15% max HP."
            }
        ],
        evolution: ["Wave Whale", "Tsunami Whale", "Leviathan"]
    },
    tidalCrab: {
        name: "Tidal Crab",
        emoji: "🦀",
        type: "water",
        baseStats: { hp: 70, attack: 55, defense: 60, speed: 38, special: 48 },
        passive: "Riptide - Water damage increases by 50% when HP is below 25%",
        abilities: [
            {
                name: "Pincer Grip",
                type: "water",
                cooldown: 3,
                damageMultiplier: 1.4,
                defenseDrop: 1,
                description: "Crushes with its pincers for 1.4x damage, lowering the enemy's Defense by 1 stage."
            },
            {
                name: "Reef Guard",
                type: "water",
                cooldown: 3,
                shield: true,
                shieldDuration: 2,
                shieldPercent: 0.25,
                statBuff: "speed",
                buffStages: 1,
                description: "Hides behind a reef, shielding for 2 turns (blocks 25% damage) and raising Speed by 1 stage."
            },
            {
                name: "Undertow Pull",
                type: "water",
                cooldown: 3,
                damageMultiplier: 1.1,
                speedDrop: 1,
                description: "Drags the enemy into an undertow for 1.1x damage and drops their Speed by 1 stage."
            }
        ],

        evolution: ["Tide Crab", "Tidal Crab", "Abyssal Crustacean"]
    },

    // Fire Type
    cinderCrab: {
        name: "Cinder Crab",
        emoji: "🦀",
        type: "fire",
        baseStats: { hp: 65, attack: 60, defense: 52, speed: 40, special: 50 },
        passive: "Molten Shell - Contact attackers take Fire damage equal to 8% of their max HP",
        abilities: [
            {
                name: "Molten Claw",
                type: "fire",
                cooldown: 3,
                damageMultiplier: 1.5,
                burn: true,
                burnDuration: 2,
                description: "Swipes with molten claws for 1.5x damage, igniting the enemy for 2 turns."
            },
            {
                name: "Shell Fortify",
                type: "fire",
                cooldown: 3,
                statBuff: "defense",
                buffStages: 2,
                description: "Retracts into its shell, raising the user's Defense by 2 stages."
            },
            {
                name: "Cinder Jab",
                type: "fire",
                cooldown: 2,
                damageMultiplier: 0.9,
                attackDrop: 1,
                description: "Jabs with a smoldering claw for 0.9x damage, lowering the enemy's Attack by 1 stage."
            }
        ],

        evolution: ["Ash Claw", "Cinder Crab", "Magma Guardian"]
    },
    // Grass Types
    leafBunny: {
        name: "Leaf Bunny",
        emoji: "🐰",
        type: "grass",
        baseStats: { hp: 65, attack: 50, defense: 45, speed: 70, special: 45 },
        passive: "Bloom Burst - Grass damage increases by 40% when HP is below 25%",
        abilities: [
            {
                name: "Petal Dance",
                type: "grass",
                cooldown: 2,
                damageMultiplier: 1,
                speedDrop: 1,
                description: "Scatters petals in a dance for damage and drops the enemy's Speed by 1 stage."
            },
            {
                name: "Sunny Dash",
                type: "grass",
                cooldown: 3,
                statBuff: "speed",
                buffStages: 2,
                description: "Basks in sunlight, raising the user's Speed by 2 stages."
            },
            {
                name: "Thorn Flick",
                type: "grass",
                cooldown: 3,
                damageMultiplier: 0.8,
                confuse: true,
                confuseChance: 0.3,
                description: "Flicks thorned seeds dealing 0.8x damage with a 30% chance to confuse the enemy."
            }
        ],

        evolution: ["Leaf Bunny", "Forest Bunny", "Nature Spirit"]
    },
    vineSnake: {
        name: "Vine Snake",
        emoji: "🐍",
        type: "grass",
        baseStats: { hp: 68, attack: 55, defense: 40, speed: 60, special: 50 },
        passive: "Photosynthetic Surge - Speed doubles in sunlight; vine lashes slow the enemy",
        ability: {
            name: "Vine Lash",
            type: "grass",
            cooldown: 2,
            description: "Deals grass-based special damage and reduces the enemy's speed by 1 stage.",
            speedDrop: true
        },
        evolution: ["Vine Snake", "Thorn Snake", "Jungle Serpent"]
    },
    mossBear: {
        name: "Moss Bear",
        emoji: "🐻",
        type: "grass",
        baseStats: { hp: 80, attack: 55, defense: 50, speed: 35, special: 45 },
        passive: "Dense Fur - Reduces Fire and Ice damage by 30%",
        abilities: [
            {
                name: "Moss Slam",
                type: "grass",
                cooldown: 3,
                damageMultiplier: 1.6,
                recoil: 0.15,
                description: "Slams down covered in moss for 1.6x damage, taking 15% recoil damage."
            },
            {
                name: "Root Snare",
                type: "grass",
                cooldown: 3,
                damageMultiplier: 1,
                speedDrop: 2,
                description: "Entangles the enemy in roots for damage and drops their Speed by 2 stages."
            },
            {
                name: "Bark Shield",
                type: "grass",
                cooldown: 4,
                shield: true,
                shieldDuration: 3,
                shieldPercent: 0.4,
                description: "Hardens into living bark, shielding the user for 3 turns (blocks 40% damage)."
            }
        ],

        evolution: ["Moss Bear", "Forest Bear", "Earth Guardian"]
    },
    thornHog: {
        name: "Thorn Hog",
        emoji: "🦔",
        type: "grass",
        baseStats: { hp: 75, attack: 60, defense: 48, speed: 45, special: 45 },
        passive: "Overgrow - Low HP increases Grass damage",
        abilities: [
            {
                name: "Bramble Slam",
                type: "grass",
                cooldown: 3,
                damageMultiplier: 1.4,
                healSelf: 0.10,
                description: "Slams the enemy with thorned vines for 1.4x damage and absorbs nutrients to heal 10% max HP."
            },
            {
                name: "Ironhide",
                type: "grass",
                cooldown: 3,
                statBuff: "defense",
                buffStages: 2,
                description: "Hardens its hide, raising the user's Defense by 2 stages."
            },
            {
                name: "Spore Puff",
                type: "grass",
                cooldown: 3,
                confuse: true,
                confuseChance: 0.5,
                damageMultiplier: 0.8,
                description: "Releases a cloud of spores dealing 0.8x damage with a 50% chance to leave the enemy drowsy (skip their next turn)."
            }
        ],
        evolution: ["Bramble Pig", "Thorn Hog", "Verdant Behemoth"]
    },

    // Electric Types
    boltMouse: {
        name: "Bolt Mouse",
        emoji: "🐭",
        type: "electric",
        baseStats: { hp: 60, attack: 45, defense: 40, speed: 80, special: 55 },
        passive: "Fast feet - 10% of  dodging an attack",
        abilities: [
            {
                name: "Electric Ball",
                type: "electric",
                cooldown: 2,
                description: "Paralizes enemy, making them lose their turn"
            },
            {
                name: "Thunder Wave",
                type: "electric",
                cooldown: 3,
                speedDrop: 2,
                description: "Emits a wave of electricity, dealing damage and dropping the enemy speed by 2 stages."
            },
            {
                name: "Charge Up",
                type: "electric",
                cooldown: 3,
                statBuff: "special",
                buffStages: 2,
                description: "Stores electric charge, raising the user Special by 2 stages."
            }
        ],
        evolution: ["Bolt Mouse", "Volt Mouse", "Thunder Lord"]
    },
    shockEel: {
        name: "Shock Eel",
        emoji: "🐟",
        type: "electric",
        baseStats: { hp: 70, attack: 50, defense: 45, speed: 65, special: 50 },
        passive: "Volt Absorb - Heals from Electric moves",
        abilities: [
            {
                name: "Voltaic Arc",
                type: "electric",
                cooldown: 3,
                damageMultiplier: 1.4,
                attackDrop: 1,
                description: "Discharges a voltaic arc for 1.4x damage, lowering the enemy's Attack by 1 stage."
            },
            {
                name: "Electric Surge",
                type: "electric",
                cooldown: 4,
                statBuff: "special",
                buffStages: 2,
                description: "Surges with stored charge, raising the user's Special by 2 stages."
            },
            {
                name: "Jolt",
                type: "electric",
                cooldown: 2,
                damageMultiplier: 0.8,
                speedDrop: 1,
                description: "Flicks a quick jolt for 0.8x damage and drops the enemy's Speed by 1 stage."
            }
        ],

        evolution: ["Shock Eel", "Storm Eel", "Lightning Serpent"]
    },
    zapBird: {
        name: "Zap Bird",
        emoji: "🐦",
        type: "electric",
        baseStats: { hp: 65, attack: 48, defense: 42, speed: 70, special: 55 },
        passive: "Motor Drive - Speed boosts from Electric moves",
        abilities: [
            {
                name: "Thunder Dash",
                type: "electric",
                cooldown: 3,
                damageMultiplier: 1.3,
                statBuff: "speed",
                buffStages: 1,
                description: "Strikes with a thunder-charged dash for 1.3x damage and raises the user's Speed by 1 stage."
            },
            {
                name: "Storm Nest",
                type: "electric",
                cooldown: 4,
                shield: true,
                shieldDuration: 2,
                shieldPercent: 0.3,
                healSelf: 0.1,
                description: "Nests in a charged storm, shielding the user for 2 turns (blocks 30% damage) and healing 10% max HP."
            },
            {
                name: "Volt Tackle",
                type: "electric",
                cooldown: 3,
                damageMultiplier: 1.5,
                recoil: 0.15,
                description: "Launches a reckless electric tackle for 1.5x damage, taking 15% recoil damage."
            }
        ],
        evolution: ["Zap Bird", "Storm Bird", "Thunder Hawk"]
    },
    voltageOx: {
        name: "Voltage Ox",
        emoji: "🐂",
        type: "electric",
        baseStats: { hp: 72, attack: 58, defense: 50, speed: 45, special: 48 },
        passive: "Static - Paralyzes on contact",
        abilities: [
            {
                name: "Thunder Charge",
                type: "electric",
                cooldown: 3,
                statBuff: "attack",
                buffStages: 2,
                description: "Packs thunder into its muscles, raising the user's Attack by 2 stages."
            },
            {
                name: "Volt Gore",
                type: "electric",
                cooldown: 4,
                damageMultiplier: 1.7,
                recoil: 0.2,
                description: "Gores with crackling horns for 1.7x damage, taking 20% recoil damage."
            },
            {
                name: "Static Snarl",
                type: "electric",
                cooldown: 3,
                damageMultiplier: 1,
                confuse: true,
                confuseChance: 0.3,
                description: "Crackles with static for damage and a 30% chance to confuse the enemy."
            }
        ],

        evolution: ["Spark Calf", "Voltage Ox", "Thunder Beast"]
    },

    // Psychic Types
    mindCat: {
        name: "Mind Cat",
        emoji: "😺",
        type: "psychic",
        baseStats: { hp: 65, attack: 40, defense: 45, speed: 60, special: 70 },
        passive: "Synchronize - Shares burn/burning/bleeding status with attacker on contact",
        abilities: [
            {
                name: "Psychic Burst",
                type: "psychic",
                cooldown: 2,
                description: "Deals special-based damage. 30% chance to confuse the enemy (skip their next turn).",
                confuse: true,
                confuseChance: 0.30
            },
            {
                name: "Psi Shield",
                type: "psychic",
                cooldown: 3,
                shield: true,
                shieldDuration: 2,
                shieldPercent: 0.35,
                healSelf: 0.05,
                description: "Projects a psychic barrier, shielding the user for 2 turns (blocks 35% damage) and healing 5% max HP."
            },
            {
                name: "Future Sight",
                type: "psychic",
                cooldown: 4,
                delayedStrike: true,
                damageMultiplier: 2.0,
                description: "Locks onto the enemy's next turn, then strikes for 2x damage. The user is vulnerable while focusing."
            }
        ],
        evolution: ["Mind Cat", "Psi Cat", "Telepath Master"]
    },
    dreamOwl: {
        name: "Dream Owl",
        emoji: "🦉",
        type: "psychic",
        baseStats: { hp: 70, attack: 42, defense: 48, speed: 55, special: 65 },
        passive: "Lucid Mind - Cannot be put to sleep or confused; Nightmare causes enemies to skip turns",
        ability: {
            name: "Hypnosis",
            type: "psychic",
            cooldown: 3,
            description: "Deals psychic special damage. 50% chance to put the enemy to sleep (skip their next turn).",
            confuse: true,
            confuseChance: 0.50
        },
        evolution: ["Dream Owl", "Night Owl", "Vision Sage"]
    },
    cosmicFox: {
        name: "Cosmic Fox",
        emoji: "🦊",
        type: "psychic",
        baseStats: { hp: 68, attack: 45, defense: 42, speed: 65, special: 68 },
        passive: "Magic Guard - Only takes direct damage",
        abilities: [
            {
                name: "Star Fall",
                type: "psychic",
                cooldown: 4,
                damageMultiplier: 2,
                delayedStrike: true,
                description: "Marks the enemy for a falling star, striking for 2x damage next turn. The user is vulnerable while focusing."
            },
            {
                name: "Psi Fangs",
                type: "psychic",
                cooldown: 3,
                damageMultiplier: 1.3,
                confuse: true,
                confuseChance: 0.3,
                description: "Bites with psychic fangs for 1.3x damage with a 30% chance to confuse the enemy."
            },
            {
                name: "Galaxy Veil",
                type: "psychic",
                cooldown: 4,
                shield: true,
                shieldDuration: 2,
                shieldPercent: 0.35,
                description: "Wraps itself in starlight, shielding the user for 2 turns (blocks 35% damage)."
            }
        ],

        evolution: ["Cosmic Fox", "Star Fox", "Galaxy Lord"]
    },
    mindApe: {
        name: "Mind Ape",
        emoji: "🙉",
        type: "psychic",
        baseStats: { hp: 68, attack: 45, defense: 45, speed: 58, special: 68 },
        passive: "Magic Guard - Only takes direct damage",
        abilities: [
            {
                name: "Telekinetic Slam",
                type: "psychic",
                cooldown: 3,
                damageMultiplier: 1.6,
                defenseDrop: 1,
                description: "Slams the enemy with telekinetic force for 1.6x damage, lowering their Defense by 1 stage."
            },
            {
                name: "Enlightenment",
                type: "psychic",
                cooldown: 4,
                statBuff: "special",
                buffStages: 2,
                description: "Achieves a moment of clarity, raising the user's Special by 2 stages."
            },
            {
                name: "Mind Crush",
                type: "psychic",
                cooldown: 3,
                damageMultiplier: 1.2,
                attackDrop: 1,
                description: "Crushes the enemy's focus for 1.2x damage, lowering their Attack by 1 stage."
            }
        ],

        evolution: ["Thought Chimp", "Mind Ape", "Enlightened Sage"]
    },

    // Ice Types
    frostPenguin: {
        name: "Frost Penguin",
        emoji: "🐧",
        type: "ice",
        baseStats: { hp: 72, attack: 48, defense: 50, speed: 45, special: 55 },
        passive: "Snow Cloak - Evasion in snow",
        abilities: [
            {
                name: "Ice Shard",
                type: "ice",
                cooldown: 2,
                freezeChance: 0.30,
                description: "Hurls a shard of ice, dealing ice-based special damage with a 30% chance to freeze the enemy (skip their next turn)."
            },
            {
                name: "Hail Shelter",
                type: "ice",
                cooldown: 4,
                shield: true,
                shieldDuration: 3,
                shieldPercent: 0.5,
                description: "Generates a hail barrier, shielding the user for 3 turns (blocks 50% damage)."
            },
            {
                name: "Blizzard",
                type: "ice",
                cooldown: 5,
                pierceShield: true,
                damageMultiplier: 1.2,
                description: "Unleashes a freezing storm dealing 1.2x damage to the enemy. Ignores the enemy's shield."
            }
        ],
        evolution: ["Frost Penguin", "Glacier Penguin", "Ice Emperor"]
    },
    crystalSeal: {
        name: "Crystal Seal",
        emoji: "🦭",
        type: "ice",
        baseStats: { hp: 75, attack: 45, defense: 55, speed: 40, special: 50 },
        passive: "Ice Body - Heals 5% max HP each turn",
        ability: {
            name: "Aurora Guard",
            type: "ice",
            cooldown: 2,
            description: "Deals ice damage and shields the user for 2 turns (blocks 30% of incoming damage).",
            shield: true,
            shieldDuration: 2,
            shieldPercent: 0.30
        },
        evolution: ["Crystal Seal", "Diamond Seal", "Frost Guardian"]
    },
    
    // Dragon Types
    scaleLizard: {
        name: "Scale Lizard",
        emoji: "🦎",
        type: "dragon",
        baseStats: { hp: 70, attack: 55, defense: 45, speed: 50, special: 50 },
        passive: "Rough Skin - Damages attackers",
        abilities: [
            {
                name: "Tail Whip",
                type: "dragon",
                cooldown: 2,
                damageMultiplier: 0.9,
                speedDrop: 2,
                description: "Whips its tail for 0.9x damage and drops the enemy's Speed by 2 stages."
            },
            {
                name: "Scale Rend",
                type: "dragon",
                cooldown: 3,
                damageMultiplier: 1.5,
                bleed: true,
                description: "Rends with razor scales for 1.5x damage, leaving the enemy bleeding."
            },
            {
                name: "Iron Will",
                type: "dragon",
                cooldown: 3,
                statBuff: "defense",
                buffStages: 2,
                description: "Focuses its draconic will, raising the user's Defense by 2 stages."
            }
        ],

        evolution: ["Scale Lizard", "Dragon Lizard", "Wyvern King"]
    },
    drakeWhelp: {
        name: "Drake Whelp",
        emoji: "🐉",
        type: "dragon",
        baseStats: { hp: 75, attack: 60, defense: 50, speed: 45, special: 55 },
        passive: "Multiscale - Reduces damage taken by 25% when at full HP",
        ability: {
            name: "Dragon Rampage",
            type: "dragon",
            cooldown: 3,
            description: "High-risk/high-reward attack. Deals 2x damage at 50% chance, or 0.5x damage at 50% chance.",
            rampage: true,
            critChance: 0.5
        },
        evolution: ["Drake Whelp", "Storm Drake", "Dragon Emperor"]
    },

    // Fire Type
    cinderScorpion: {
        name: "Cinder Scorpion",
        emoji: "🦂",
        type: "fire",
        baseStats: { hp: 68, attack: 60, defense: 52, speed: 55, special: 50 },
        passive: "Scorpion Sting - Contact attacks have a 25% chance to inflict burn",
        evolution: ["Spark Tail", "Cinder Scorpion", "Inferno Stinger"]
    },

    // Ice Type
    frostBear: {
        name: "Frost Bear",
        emoji: "🐻‍❄️",
        type: "ice",
        baseStats: { hp: 85, attack: 58, defense: 55, speed: 35, special: 50 },
        passive: "Slush Rush - Speed doubles in hail",
        evolution: ["Ice Cub", "Frost Bear", "Tundra King"]
    },
    glacierFox: {
        name: "Glacier Fox",
        emoji: "🦊",
        type: "ice",
        baseStats: { hp: 70, attack: 48, defense: 48, speed: 60, special: 55 },
        passive: "Snow Cloak - Evasion in snow",
        evolution: ["Frost Kit", "Glacier Fox", "Permafrost Spirit"]
    },

    // Dragon Types
    crystalWyrm: {
        name: "Crystal Wyrm",
        emoji: "🐉",
        type: "dragon",
        baseStats: { hp: 75, attack: 58, defense: 52, speed: 50, special: 62 },
        passive: "Levitate - Immune to ground moves",
        evolution: ["Shard Hatchling", "Crystal Wyrm", "Geode Leviathan"]
    },
    marshCroc: {
        name: "Marsh Croc",
        emoji: "🐊",
        type: "dragon",
        baseStats: { hp: 80, attack: 64, defense: 55, speed: 42, special: 48 },
        passive: "Strong Jaw - Boosts bite moves",
        abilities: [
            {
                name: "Bog Jaw",
                type: "dragon",
                cooldown: 3,
                damageMultiplier: 1.6,
                attackDrop: 1,
                description: "Clamps down with its powerful jaws for 1.6x damage, sapping the enemy's Attack by 1 stage."
            },
            {
                name: "Alpha's Roar",
                type: "dragon",
                cooldown: 4,
                statBuff: "attack",
                buffStages: 2,
                description: "A terrifying roar that raises the user's Attack by 2 stages."
            },
            {
                name: "Death Roll",
                type: "dragon",
                cooldown: 4,
                damageMultiplier: 1.9,
                recoil: 0.25,
                description: "A devastating rolling tackle for 1.9x damage, taking 25% recoil damage."
            }
        ],
        evolution: ["Mud Wader", "Marsh Croc", "Bog Tyrant"]
    },

    // Dark Types (NEW)
    shadowWolf: {
        name: "Shadow Wolf",
        emoji: "🐺",
        type: "dark",
        baseStats: { hp: 70, attack: 55, defense: 45, speed: 62, special: 60 },
        passive: "Alpha Hunter - Boosts attack when facing an stronger foe. Deals 1.5x damage if foe has higher total power. Bleeding Claw (Ability) - Leaves the enemy bleeding for the rest of the battle.",
        ability: {
            name: "Bleeding Claw",
            type: "normal",
            cooldown: 3,
            description: "Deals based on special stat. Leaves the opponent bleeding for the rest of the battle (25% of initial damage per turn).",
            bleed: true
        },
        evolution: ["Shadow Pup", "Alpha Wolf", "Solo hunter"]
    },
    duskBat: {
        name: "Dusk Bat",
        emoji: "🦇",
        type: "dark",
        baseStats: { hp: 65, attack: 55, defense: 42, speed: 72, special: 55 },
        passive: "Sanguine Drain - Heals a portion of damage dealt back as HP; Dark moves amplify at low HP",
        ability: {
            name: "Life Drain",
            type: "dark",
            cooldown: 2,
            description: "Deals dark-based special damage and heals the user for 25% of the damage dealt.",
            heal: true,
            healPercent: 0.50
        },
        evolution: ["Dusk Bat", "Vampire", "Vampire Emperor"]
    },

    // Fairy Types (NEW)
    moonPixie: {
        name: "Moon Pixie",
        emoji: "🦄",
        type: "fairy",
        baseStats: { hp: 68, attack: 42, defense: 48, speed: 60, special: 75 },
        passive: "Magic Guard - Only takes direct damage, ignores burn/bleed debuffs",
        ability: {
            name: "Moonbeam Heal",
            type: "fairy",
            cooldown: 2,
            description: "Deals fairy damage and heals user for 50% of damage dealt.",
            heal: true,
            healPercent: 0.50
        },
        evolution: ["Star Fawn", "Moon Pixie", "Astral Spirit"]
    },
    glimmerMoth: {
        name: "Glimmer Moth",
        emoji: "🦋",
        type: "fairy",
        baseStats: { hp: 62, attack: 40, defense: 45, speed: 72, special: 65 },
        passive: "Shield Dust - Blocks secondary move effects",
        abilities: [
            {
                name: "Moonlit Flurry",
                type: "fairy",
                cooldown: 3,
                damageMultiplier: 1.2,
                drainPercent: 0.4,
                description: "Swoops in a flurry of moonlit wings for 1.2x damage, recovering HP equal to 40% of the damage dealt."
            },
            {
                name: "Prism Aegis",
                type: "fairy",
                cooldown: 4,
                shield: true,
                shieldDuration: 2,
                shieldPercent: 0.35,
                healSelf: 0.05,
                description: "Weaves a prism of light around itself, shielding the user for 2 turns (blocks 35% damage) and healing 5% max HP."
            },
            {
                name: "Dazzling Powder",
                type: "fairy",
                cooldown: 3,
                confuse: true,
                confuseChance: 0.4,
                damageMultiplier: 0.8,
                description: "Scatters dazzling dust dealing 0.8x damage with a 40% chance to leave the enemy confused (skip their next turn)."
            }
        ],
        evolution: ["Dust Wisp", "Glimmer Moth", "Prism Sovereign"]
    },
    sunstoneBeetle: {
        name: "Sunstone Beetle",
        emoji: "🪲",
        type: "fairy",
        baseStats: { hp: 64, attack: 42, defense: 48, speed: 65, special: 62 },
        passive: "Shield Dust - Blocks secondary move effects",
        abilities: [
            {
                name: "Solar Flare",
                type: "fairy",
                cooldown: 3,
                damageMultiplier: 1.5,
                confuse: true,
                confuseChance: 0.35,
                description: "Blazes with stored sunlight for 1.5x damage with a 35% chance to confuse the enemy."
            },
            {
                name: "Carapace Glow",
                type: "fairy",
                cooldown: 4,
                shield: true,
                shieldDuration: 3,
                shieldPercent: 0.45,
                description: "Glows from within its carapace, shielding the user for 3 turns (blocks 45% damage)."
            },
            {
                name: "Gleam Dust",
                type: "fairy",
                cooldown: 2,
                damageMultiplier: 0.8,
                freezeChance: 0.25,
                description: "Scatters gleaming dust for 0.8x damage with a 25% chance to freeze the enemy."
            }
        ],

        evolution: ["Glow Grub", "Sunstone Beetle", "Aurora Scarab"]
    },

    // Normal Types (NEW)
    cloudSheep: {
        name: "Cloud Sheep",
        emoji: "🐑",
        type: "normal",
        baseStats: { hp: 82, attack: 42, defense: 58, speed: 38, special: 50 },
        passive: "Cotton Cloud - Contact damage halved; special damage reduced by 25%",
        ability: {
            name: "Fluffy Guard",
            type: "normal",
            cooldown: 2,
            description: "Deals normal special damage and shields the user for 1 turn (blocks 50% of incoming damage).",
            shield: true,
            shieldDuration: 1,
            shieldPercent: 0.50
        },
        evolution: ["Wool Lamb", "Cloud Sheep", "Sky Shepherd"]
    },
    fieldDeer: {
        name: "Field Deer",
        emoji: "🦌",
        type: "normal",
        baseStats: { hp: 70, attack: 48, defense: 45, speed: 62, special: 50 },
        passive: "Run Away - Guaranteed to flee wild battles",
        abilities: [
            {
                name: "Antler Rush",
                type: "normal",
                cooldown: 3,
                damageMultiplier: 1.4,
                speedDrop: 1,
                description: "Charges with lowered antlers for 1.4x damage, dropping the enemy's Speed by 1 stage."
            },
            {
                name: "Meadow Guard",
                type: "normal",
                cooldown: 3,
                shield: true,
                shieldDuration: 2,
                shieldPercent: 0.3,
                description: "Dives into meadow cover, shielding the user for 2 turns (blocks 30% damage)."
            },
            {
                name: "Stampede",
                type: "normal",
                cooldown: 3,
                damageMultiplier: 1.2,
                attackDrop: 1,
                description: "Stomps forward for 1.2x damage, lowering the enemy's Attack by 1 stage."
            }
        ],

        evolution: ["Spotted Fawn", "Field Deer", "Forest Monarch"]
    },
    duneLion: {
        name: "Dune Lion",
        emoji: "🦁",
        type: "normal",
        baseStats: { hp: 75, attack: 60, defense: 48, speed: 55, special: 45 },
        passive: "Intimidate - Lowers enemy attack on switch",
        abilities: [
            {
                name: "Savanna Pounce",
                type: "normal",
                cooldown: 3,
                damageMultiplier: 1.6,
                recoil: 0.15,
                description: "Pounces across the dunes for 1.6x damage, taking 15% recoil damage."
            },
            {
                name: "King's Roar",
                type: "normal",
                cooldown: 4,
                statBuff: "attack",
                buffStages: 2,
                description: "Lets out a regal roar, raising the user's Attack by 2 stages."
            },
            {
                name: "Sand Veil",
                type: "normal",
                cooldown: 4,
                shield: true,
                shieldDuration: 2,
                shieldPercent: 0.25,
                description: "Kicks up a blinding sand veil, shielding the user for 2 turns (blocks 25% damage)."
            }
        ],

        evolution: ["Sand Cub", "Dune Lion", "Savanna King"]
    },

    // Poison Types (NEW)
    venomAsp: {
        name: "Venom Asp",
        emoji: "🐍",
        type: "poison",
        baseStats: { hp: 65, attack: 52, defense: 48, speed: 68, special: 60 },
        passive: "Acidic Blood - Melts through enemy defenses; Corrosive Bolt poisons the enemy",
        ability: {
            name: "Corrosive Bolt",
            type: "poison",
            cooldown: 3,
            description: "Deals poison-based special damage and poisons the enemy (10% max HP damage per turn for 3 turns).",
            poison: true,
            poisonDuration: 3
        },
        evolution: ["Venom Asp", "Toxic Serpent", "Plague Sovereign"]
    },
    bogToad: {
        name: "Bog Toad",
        emoji: "🐸",
        type: "poison",
        baseStats: { hp: 78, attack: 50, defense:  55, speed: 40, special: 52 },
        passive: "Corrosion - Acidic strikes ignore half defense",
        abilities: [
            {
                name: "Toxic Slime",
                type: "poison",
                cooldown: 3,
                damageMultiplier: 1.1,
                poison: true,
                poisonDuration: 3,
                description: "Splatters toxic slime for 1.1x damage, poisoning the enemy (10% max HP damage per turn for 3 turns)."
            },
            {
                name: "Noxious Fog",
                type: "poison",
                cooldown: 4,
                confuse: true,
                confuseChance: 0.5,
                damageMultiplier: 0.5,
                description: "Releases a choking fog dealing 0.5x damage with a 50% chance to confuse the enemy (skip their next turn)."
            },
            {
                name: "Corrosive Spray",
                type: "poison",
                cooldown: 3,
                pierceShield: true,
                damageMultiplier: 1.3,
                defenseDrop: 1,
                description: "Sprays corrosive acid for 1.3x damage, ignoring the enemy's shield and corroding their Defense by 1 stage."
            }
        ],
        evolution: ["Muck Tadpole", "Bog Toad", "Blight Matriarch"]
    },

    // Boss Pets
    infernoEmperor: {
        name: "Inferno Emperor",
        emoji: "🔥",
        type: "fire",
        baseStats: { hp: 120, attack: 110, defense: 95, speed: 100, special: 115 },
        passive: "Magma Shield - 15% damage reflection",
        ability: {
            name: "Inferno Rage",
            type: "fire",
            cooldown: 3,
            description: "Deals 1.5x damage when HP below 50%"
        }
    },
    tidalTitan: {
        name: "Tidal Titan",
        emoji: "🌊",
        type: "water",
        baseStats: { hp: 130, attack: 95, defense: 110, speed: 90, special: 105 },
        passive: "Tidal Wave - Heals 10% HP each turn",
        ability: {
            name: "Pressure",
            type: "water",
            cooldown: 2,
            description: "Reduces enemy speed by 25%"
        }
    },
    forestGuardian: {
        name: "Forest Guardian",
        emoji: "🌳",
        type: "grass",
        baseStats: { hp: 140, attack: 90, defense: 120, speed: 85, special: 100 },
        passive: "Thorn Armor - 10% damage to attacker on hit",
        ability: {
            name: "Regrowth",
            type: "grass",
            cooldown: 5,
            description: "Revives once at 25% HP"
        }
    },
    stormSovereign: {
        name: "Storm Sovereign",
        emoji: "⚡",
        type: "electric",
        baseStats: { hp: 110, attack: 115, defense: 90, speed: 120, special: 110 },
        passive: "Chain Lightning - 20% chance to attack twice",
        ability: {
            name: "Static Field",
            type: "electric",
            cooldown: 3,
            description: "20% chance to paralyze for 1 turn"
        }
    },
    shadowMonarch: {
        name: "Shadow Monarch",
        emoji: "👑",
        type: "dark",
        baseStats: { hp: 115, attack: 120, defense: 100, speed: 110, special: 115 },
        passive: "Shadow Clone - 15% chance to create attacking copy",
        ability: {
            name: "Soul Drain",
            type: "dark",
            cooldown: 3,
            description: "Reduces enemy attack by 10%"
        }
    },
    crystalEmpress: {
        name: "Crystal Empress",
        emoji: "❄️",
        type: "ice",
        baseStats: { hp: 120, attack: 105, defense: 115, speed: 95, special: 120 },
        passive: "Crystal Prison - 15% freeze chance for 1 turn",
        ability: {
            name: "Prism Beam",
            type: "ice",
            cooldown: 3,
            description: "+25% damage, ignores 25% defense"
        }
    },
    venomKing: {
        name: "Venom King",
        emoji: "☠️",
        type: "poison",
        baseStats: { hp: 125, attack: 110, defense: 105, speed: 100, special: 115 },
        passive: "Toxic Cloud - 5% max HP damage per turn",
        ability: {
            name: "Venomous Bite",
            type: "poison",
            cooldown: 2,
            description: "50% healing reduction"
        }
    },
    dragonLord: {
        name: "Dragon Lord",
        emoji: "🐉",
        type: "dragon",
        baseStats: { hp: 150, attack: 140, defense: 130, speed: 125, special: 135 },
        passive: "Dragon Breath - Small damage to all party pets",
        ability: {
            name: "Ancient Power",
            type: "dragon",
            cooldown: 4,
            description: "+15% to all stats"
        }
    }
};
    

const Starters = ["emberFox", "aquaTurtle", "leafBunny", "boltMouse", "mindCat", "shadowWolf", "moonPixie", "venomAsp"];

// ==================== ECONOMY ====================
const Economy = {
    money: 100,
    inventory: {
        basicBall: 5,
        greatBall: 0,
        ultraBall: 0,
        potion: 3,
        superPotion: 0,
        hyperPotion: 0,
        tierStone: 0,
        xpOrb: 0,
        rareXpOrb: 0,
        precisionGuide: 0,
        focusIncense: 0,
        woodStick: 0,
        rock: 0,
        leather: 0,
        ore: 0,
        herbs: 0,
        crystal: 0,
        darkRock: 0,
        gem: 0,
        bossKey: 0,
        dragonScale: 0,
        phoenixFeather: 0,
        abyssalPearl: 0,
        ancientRoot: 0,
        stormEssence: 0,
        shadowEssence: 0,
        prismShard: 0,
        venomSac: 0,
        titaniumPlate: 0,
        mithrilThread: 0,
        frostCrystal: 0,
        shadowCloth: 0,
        thunderShard: 0,
        natureEssence: 0,
        obsidianBlade: 0,
        starMetal: 0,
        phoenixEmber: 0,
        tidalGem: 0,
        stormCore: 0,
        abyssalStone: 0,
        prismLens: 0,
        toxicFang: 0,
        spiritOrb: 0,
        ancientRune: 0,
        soulFragment: 0,
        timeDust: 0,
        eternalEssence: 0,
        voidCrystal: 0,
        celestialDust: 0,
        fireEssence: 0,
        waterOrb: 0,
        grassSeed: 0,
        electricSpark: 0,
        iceShard: 0,
        poisonVial: 0,
        darkFragment: 0,
        fairyDust: 0,
        psychicGem: 0,
        groundStone: 0,
        flyingFeather: 0,
        ghostEssence: 0,
        bugShell: 0,
        steelIngot: 0,
        fightingBand: 0,
        magicCrystal: 0,
        ancientScroll: 0,
        mysticRune: 0,
        starFragment: 0,
        moonStone: 0,
        sunStone: 0,
        thunderStone: 0,
        waterStone: 0,
        fireStone: 0,
        leafStone: 0,
        monsterHorn: 0,
        beastFur: 0,
        snakeScale: 0,
        birdWing: 0,
        wolfFang: 0,
        bearClaw: 0,
        spiderSilk: 0,
        turtleShell: 0,
        goldNugget: 0,
        silverOre: 0,
        platinumBar: 0,
        diamond: 0,
        ruby: 0,
        sapphire: 0,
        emerald: 0,
        topaz: 0,
        amethyst: 0,
        chaosOrb: 0,
        timeCrystal: 0,
        soulStone: 0,
        divineFeather: 0,
        voidEssence: 0
    },
    shopItems: {
        greatBall: { name: "Great Ball", price: 150, type: "catch", power: 2 },
        ultraBall: { name: "Ultra Ball", price: 400, type: "catch", power: 3 },
        potion: { name: "Potion", price: 30, type: "heal", power: 20 },
        superPotion: { name: "Super Potion", price: 80, type: "heal", power: 50 },
        hyperPotion: { name: "Hyper Potion", price: 200, type: "heal", power: 100 },
        tierStone: { name: "Tier Stone", price: 500, type: "upgrade", power: 1 },
        xpOrb: { name: "XP Orb", price: 250, type: "xp", power: 500 },
        rareXpOrb: { name: "Rare XP Orb", price: 1000, type: "xp", power: 2000 },
        woodStick: { name: "Wood Stick", price: 110, type: "resource", power: 1 },
        rock: { name: "Rock", price: 115, type: "resource", power: 1 },
        leather: { name: "Leather", price: 120, type: "resource", power: 1 },
        ore: { name: "Ore", price: 125, type: "resource", power: 1 },
        herbs: { name: "Herbs", price: 115, type: "resource", power: 1 },
        crystal: { name: "Crystal", price: 130, type: "resource", power: 1 },
        darkRock: { name: "Dark Rock", price: 120, type: "resource", power: 1 },
        gem: { name: "Gem", price: 200, type: "currency", power: 1 },
        precisionGuide: { name: "Precision Guide", price: 100, type: "training", power: 1 },
        focusIncense: { name: "Focus Incense", price: 150, type: "training", power: 5 },
        fireStone: { name: "Fire Stone", price: 500, type: "evolution", power: 1 },
        waterStone: { name: "Water Stone", price: 500, type: "evolution", power: 1 },
        thunderStone: { name: "Thunder Stone", price: 500, type: "evolution", power: 1 },
        leafStone: { name: "Leaf Stone", price: 500, type: "evolution", power: 1 },
        moonStone: { name: "Moon Stone", price: 500, type: "evolution", power: 1 },
        sunStone: { name: "Sun Stone", price: 500, type: "evolution", power: 1 }
    },

    getItem(itemId) {
        return this.shopItems[itemId] ?? EquipmentSystem.equipment[itemId] ??
            (itemId === "bossKey"
                ? { name: "Boss Key", type: "key" }
                : this.isResource(itemId)
                    ? {
                        name: itemId.replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/^./, c => c.toUpperCase()),
                        type: "resource",
                        power: 1
                    }
                    : undefined);
    },

    isResource(itemId) {
        const isCraftingMaterial = Object.values(CraftingSystem.recipes).some(recipe =>
            Object.hasOwn(recipe.cost, itemId)
        );
        const isBossReward = Object.values(BossSystem.bosses).some(boss =>
            Object.hasOwn(boss.rewards.materials, itemId) ||
            Object.hasOwn(boss.rewards.common, itemId)
        );
        return isCraftingMaterial || isBossReward;
    },

    isEquipment(itemId) {
        const item = this.getItem(itemId);
        return !!item && (item.type === "equipment" || ["weapon", "armor", "ring"].includes(item.type));
    },

    buyItem(itemId, quantity = 1) {
        const item = this.shopItems[itemId];
        if (!item || this.money < item.price * quantity) return false;

        this.money -= item.price * quantity;
        this.inventory[itemId] = (this.inventory[itemId] || 0) + quantity;
        return true;
    },

    useItem(itemId, pet, qty = 1) {
        if (!this.inventory[itemId] || this.inventory[itemId] <= 0) return false;
        if (qty > this.inventory[itemId]) qty = this.inventory[itemId];

        const item = this.shopItems[itemId];
        if (!item) return false;
        this.inventory[itemId] -= qty;

        const totalPower = item.power * qty;

        if (item.type === "heal") {
            const maxHP = PetManager.calculateMaxHP(PetTypes[pet.typeId], pet.level, pet);
            const healingBonus = EquipmentSystem.getBonus(pet, "healingBonus");
            pet.currentHP = Math.min(maxHP, pet.currentHP + Math.floor(totalPower * (1 + healingBonus)));
        } else if (item.type === "xp") {
            PetManager.gainXP(pet, totalPower);
        } else if (item.type === "training") {
            if (itemId === "precisionGuide") {
                TrainingSystem.guaranteedPerfectNextStop = true;
            } else if (itemId === "focusIncense") {
                TrainingSystem.extraMissesNextSession = true;
            }
        }

        return true;
    },

    sellPet(pet) {
        if (pet.equipmentSlots) {
            for (const slot of ['weapon', 'armor', 'ring']) {
                const equipId = pet.equipmentSlots[slot];
                if (equipId) {
                    Economy.inventory[equipId] = (Economy.inventory[equipId] || 0) + 1;
                }
            }
        }
        const value = pet.level * 25 + (pet.prestigeLevel || 0) * 1000 + (pet.shiny ? 5000 : 0) + TierSystem.getTierSellValue(pet.tier);
        this.money += value;
        PetManager.deletePet(pet.id);
        return value;
    }
};

// ==================== PLAYER SYSTEM ====================
const PlayerSystem = {
    level: 1,
    xp: 0,
    battleStreak: 0,
    bestStreak: 0,
    unlockedZones: ["forest", "cave", "lake", "mountain", "desert", "ocean", "volcano", "swamp", "sky", "toxicMarsh", "darkforest"],
    totalBattles: 0,
    totalWins: 0,
    battleStats: {
        totalBattles: 0,
        wins: 0,
        losses: 0,
        bossBattles: 0,
        bossWins: 0,
        wildBattles: 0,
        wildWins: 0,
        totalTurns: 0
    },
    battleHistory: [],
    totalCatches: 0,
    totalTrainings: 0,
    totalExplores: 0,
    totalCrafts: 0,
    totalPrestiges: 0,
    totalBossesDefeated: 0,
    dragonLordDefeated: false,
    lastRareCatch: false,
    lastDailyBonus: null,
    loginStreak: 0,
    lastLoginDate: null,
    dailyActivities: new Set(),
    achievements: new Set(),
    partyPresets: {},
    selectedTitle: null,
    unlockedTitles: [],
    dailyQuests: [],
    lastQuestReset: null,
    dailyQuestVersion: 0
};

// ==================== EQUIPMENT SYSTEM ====================
const EquipmentSystem = {
    equipment: {
        // Weapons
        flameSword: {
            id: "flameSword",
            name: "Flame Sword",
            type: "weapon",
            tier: 1,
            emoji: "⚔️",
            stats: { attack: 15 },
            bonuses: { fireDamage: 1.2 },
            description: "+15 Attack, +20% Fire damage",
            recipe: { woodStick: 5, fireEssence: 3, ore: 2 }
        },
        waterStaff: {
            id: "waterStaff",
            name: "Water Staff",
            type: "weapon",
            tier: 1,
            emoji: "🔮",
            stats: { special: 12 },
            bonuses: { waterDamage: 1.2 },
            description: "+12 Special, +20% Water damage",
            recipe: { woodStick: 5, waterOrb: 3, crystal: 2 }
        },
        thunderDagger: {
            id: "thunderDagger",
            name: "Thunder Dagger",
            type: "weapon",
            tier: 1,
            emoji: "⚡",
            stats: { attack: 10, speed: 5 },
            bonuses: { electricDamage: 1.15 },
            description: "+10 Attack, +5 Speed, +15% Electric damage",
            recipe: { electricSpark: 3, steelIngot: 2, thunderShard: 1 }
        },
        thornBow: {
            id: "thornBow",
            name: "Thorn Bow",
            type: "weapon",
            tier: 1,
            emoji: "🏹",
            stats: { attack: 12, speed: 3 },
            bonuses: { grassDamage: 1.15 },
            description: "+12 Attack, +3 Speed, +15% Grass damage",
            recipe: { woodStick: 5, grassSeed: 3, snakeScale: 2 }
        },
        frostSpear: {
            id: "frostSpear",
            name: "Frost Spear",
            type: "weapon",
            tier: 1,
            emoji: "🔱",
            stats: { attack: 12, special: 3 },
            bonuses: { iceDamage: 1.15 },
            description: "+12 Attack, +3 Special, +15% Ice damage",
            recipe: { rock: 5, iceShard: 3, frostCrystal: 2 }
        },
        mindScepter: {
            id: "mindScepter",
            name: "Mind Scepter",
            type: "weapon",
            tier: 1,
            emoji: "🪄",
            stats: { special: 15 },
            bonuses: { psychicDamage: 1.15 },
            description: "+15 Special, +15% Psychic damage",
            recipe: { woodStick: 5, psychicGem: 3, mysticRune: 2 }
        },
        dragonFangBlade: {
            id: "dragonFangBlade",
            name: "Dragonfang Blade",
            type: "weapon",
            tier: 1,
            emoji: "🐉",
            stats: { attack: 15 },
            bonuses: { dragonDamage: 1.25 },
            description: "+15 Attack, +25% Dragon damage",
            recipe: { dragonScale: 3, monsterHorn: 3, starMetal: 2 }
        },
        shadowScythe: {
            id: "shadowScythe",
            name: "Shadow Scythe",
            type: "weapon",
            tier: 1,
            emoji: "🌑",
            stats: { attack: 10, special: 5 },
            bonuses: { darkDamage: 1.25 },
            description: "+10 Attack, +5 Special, +25% Dark damage",
            recipe: { darkFragment: 3, soulStone: 2, obsidianBlade: 2 }
        },
        faeWand: {
            id: "faeWand",
            name: "Fae Wand",
            type: "weapon",
            tier: 1,
            emoji: "✨",
            stats: { special: 15 },
            bonuses: { fairyDamage: 1.15 },
            description: "+15 Special, +15% Fairy damage",
            recipe: { woodStick: 5, fairyDust: 3, divineFeather: 2 }
        },
        venomFang: {
            id: "venomFang",
            name: "Venom Fang",
            type: "weapon",
            tier: 1,
            emoji: "🐍",
            stats: { attack: 12, special: 3 },
            bonuses: { poisonDamage: 1.25 },
            description: "+12 Attack, +3 Special, +25% Poison damage",
            recipe: { snakeScale: 5, venomSac: 3, poisonVial: 2 }
        },
        championsMaul: {
            id: "championsMaul",
            name: "Champion's Maul",
            type: "weapon",
            tier: 1,
            emoji: "🔨",
            stats: { attack: 15 },
            bonuses: { normalDamage: 1.15 },
            description: "+15 Attack, +15% Normal damage",
            recipe: { woodStick: 5, monsterHorn: 3, beastFur: 2 }
        },
        // Armor
        leatherVest: {
            id: "leatherVest",
            name: "Leather Vest",
            type: "armor",
            tier: 1,
            emoji: "🥋",
            stats: { hp: 20, defense: 5 },
            description: "+20 HP, +5 Defense",
            recipe: { leather: 5, beastFur: 3 }
        },
        scaleArmor: {
            id: "scaleArmor",
            name: "Scale Armor",
            type: "armor",
            tier: 1,
            emoji: "🛡️",
            stats: { defense: 15, hp: 10 },
            description: "+15 Defense, +10 HP",
            recipe: { snakeScale: 5, turtleShell: 3 }
        },
        ironPlate: {
            id: "ironPlate",
            name: "Iron Plate",
            type: "armor",
            tier: 1,
            emoji: "🔩",
            stats: { defense: 25 },
            description: "+25 Defense",
            recipe: { ore: 5, steelIngot: 2 }
        },
        phoenixMail: {
            id: "phoenixMail",
            name: "Phoenix Mail",
            type: "armor",
            tier: 1,
            emoji: "🔥",
            stats: { hp: 25, defense: 8 },
            bonuses: { hpRegeneration: 0.05 },
            description: "+25 HP, +8 Defense, +5% HP Regeneration",
            recipe: { phoenixFeather: 3, fireEssence: 3, titaniumPlate: 2 }
        },
        stormguardArmor: {
            id: "stormguardArmor",
            name: "Stormguard Armor",
            type: "armor",
            tier: 1,
            emoji: "⚡",
            stats: { defense: 15, speed: 5 },
            bonuses: { evasion: 0.08 },
            description: "+15 Defense, +5 Speed, +8% Evasion",
            recipe: { thunderShard: 3, steelIngot: 3, flyingFeather: 2 }
        },
        titanPlate: {
            id: "titanPlate",
            name: "Titan Plate",
            type: "armor",
            tier: 1,
            emoji: "🪨",
            stats: { hp: 35, defense: 12 },
            bonuses: { damageReduction: 0.08 },
            description: "+35 HP, +12 Defense, +8% Damage Reduction",
            recipe: { titaniumPlate: 4, ore: 5, monsterHorn: 2 }
        },
        verdantRobe: {
            id: "verdantRobe",
            name: "Verdant Robe",
            type: "armor",
            tier: 1,
            emoji: "🌿",
            stats: { hp: 20, special: 8 },
            bonuses: { healingBonus: 0.1 },
            description: "+20 HP, +8 Special, +10% Healing Received",
            recipe: { natureEssence: 3, herbs: 5, ancientRoot: 2 }
        },
        frostweaveCloak: {
            id: "frostweaveCloak",
            name: "Frostweave Cloak",
            type: "armor",
            tier: 1,
            emoji: "❄️",
            stats: { defense: 10, speed: 4 },
            bonuses: { damageReduction: 0.05, hpRegeneration: 0.03 },
            description: "+10 Defense, +4 Speed, +5% Damage Reduction, +3% HP Regeneration",
            recipe: { frostCrystal: 3, mithrilThread: 3, iceShard: 2 }
        },
        // Rings
        ringOfSwiftness: {
            id: "ringOfSwiftness",
            name: "Ring of Swiftness",
            type: "ring",
            tier: 1,
            emoji: "💨",
            stats: { speed: 15 },
            bonuses: { evasion: 0.05 },
            description: "+15 Speed, +5% Evasion",
            recipe: { flyingFeather: 5, electricSpark: 2, timeCrystal: 1 }
        },
        ringOfPower: {
            id: "ringOfPower",
            name: "Ring of Power",
            type: "ring",
            tier: 1,
            emoji: "💪",
            stats: { attack: 20 },
            bonuses: { critChance: 0.10 },
            description: "+20 Attack, +10% Crit Chance",
            recipe: { monsterHorn: 5, dragonScale: 2, chaosOrb: 1 }
        },
        ringOfVitality: {
            id: "ringOfVitality",
            name: "Ring of Vitality",
            type: "ring",
            tier: 1,
            emoji: "❤️",
            stats: { hp: 40 },
            bonuses: { healingBonus: 0.05 },
            description: "+40 HP, +5% Healing Received",
            recipe: { turtleShell: 5, soulStone: 2, divineFeather: 1 }
        },
        ringOfElements: {
            id: "ringOfElements",
            name: "Ring of Elements",
            type: "ring",
            tier: 1,
            emoji: "🌟",
            stats: { special: 15 },
            bonuses: { elementalDamage: 0.10 },
            description: "+15 Special, +10% All Elemental Damage",
            recipe: { magicCrystal: 5, mysticRune: 2, starFragment: 1 }
        },
        emberRing: {
            id: "emberRing",
            name: "Ember Ring",
            type: "ring",
            tier: 1,
            emoji: "🔥",
            stats: { special: 8 },
            bonuses: { fireDamage: 1.15 },
            description: "+8 Special, +15% Fire damage",
            recipe: { fireEssence: 3, fireStone: 2, ruby: 1 }
        },
        tideRing: {
            id: "tideRing",
            name: "Tide Ring",
            type: "ring",
            tier: 1,
            emoji: "💧",
            stats: { special: 8 },
            bonuses: { waterDamage: 1.15 },
            description: "+8 Special, +15% Water damage",
            recipe: { waterOrb: 3, waterStone: 2, sapphire: 1 }
        },
        stormRing: {
            id: "stormRing",
            name: "Storm Ring",
            type: "ring",
            tier: 1,
            emoji: "⚡",
            stats: { speed: 5 },
            bonuses: { electricDamage: 1.15 },
            description: "+5 Speed, +15% Electric damage",
            recipe: { electricSpark: 3, thunderStone: 2, thunderShard: 1 }
        },
        briarRing: {
            id: "briarRing",
            name: "Briar Ring",
            type: "ring",
            tier: 1,
            emoji: "🍃",
            stats: { defense: 5, special: 5 },
            bonuses: { grassDamage: 1.15 },
            description: "+5 Defense, +5 Special, +15% Grass damage",
            recipe: { grassSeed: 3, leafStone: 2, natureEssence: 1 }
        },
        glacierRing: {
            id: "glacierRing",
            name: "Glacier Ring",
            type: "ring",
            tier: 1,
            emoji: "❄️",
            stats: { defense: 8 },
            bonuses: { iceDamage: 1.15 },
            description: "+8 Defense, +15% Ice damage",
            recipe: { iceShard: 3, frostCrystal: 2, moonStone: 1 }
        },
        mindRing: {
            id: "mindRing",
            name: "Mind Ring",
            type: "ring",
            tier: 1,
            emoji: "🔮",
            stats: { special: 10 },
            bonuses: { psychicDamage: 1.15 },
            description: "+10 Special, +15% Psychic damage",
            recipe: { psychicGem: 3, mysticRune: 2, timeCrystal: 1 }
        },
        dragonRing: {
            id: "dragonRing",
            name: "Dragon Ring",
            type: "ring",
            tier: 1,
            emoji: "🐉",
            stats: { attack: 8 },
            bonuses: { dragonDamage: 1.25 },
            description: "+8 Attack, +25% Dragon damage",
            recipe: { dragonScale: 3, starMetal: 2, monsterHorn: 1 }
        },
        shadowRing: {
            id: "shadowRing",
            name: "Shadow Ring",
            type: "ring",
            tier: 1,
            emoji: "🌑",
            stats: { attack: 5, special: 5 },
            bonuses: { darkDamage: 1.25 },
            description: "+5 Attack, +5 Special, +25% Dark damage",
            recipe: { darkFragment: 3, soulStone: 2, voidEssence: 1 }
        },
        faeRing: {
            id: "faeRing",
            name: "Fae Ring",
            type: "ring",
            tier: 1,
            emoji: "✨",
            stats: { special: 10 },
            bonuses: { fairyDamage: 1.15 },
            description: "+10 Special, +15% Fairy damage",
            recipe: { fairyDust: 3, divineFeather: 2, starFragment: 1 }
        },
        venomRing: {
            id: "venomRing",
            name: "Venom Ring",
            type: "ring",
            tier: 1,
            emoji: "☠️",
            stats: { attack: 5, special: 5 },
            bonuses: { poisonDamage: 1.25 },
            description: "+5 Attack, +5 Special, +25% Poison damage",
            recipe: { venomSac: 3, poisonVial: 2, snakeScale: 1 }
        },
        championRing: {
            id: "championRing",
            name: "Champion Ring",
            type: "ring",
            tier: 1,
            emoji: "💪",
            stats: { attack: 8 },
            bonuses: { normalDamage: 1.15 },
            description: "+8 Attack, +15% Normal damage",
            recipe: { monsterHorn: 3, beastFur: 2, goldNugget: 1 }
        },
        ringOfProtection: {
            id: "ringOfProtection",
            name: "Ring of Protection",
            type: "ring",
            tier: 1,
            emoji: "🛡️",
            stats: { defense: 15 },
            bonuses: { damageReduction: 0.10 },
            description: "+15 Defense, +10% Damage Reduction",
            recipe: { steelIngot: 5, obsidianBlade: 2, ancientRune: 1 }
        },
        // Beginner-friendly Rings
        ringOfGathering: {
            id: "ringOfGathering",
            name: "Ring of Gathering",
            type: "ring",
            tier: 1,
            emoji: "🎒",
            stats: { speed: 5 },
            bonuses: { materialDropChance: 0.05 },
            description: "+5 Speed, +5% Material Drop Chance",
            recipe: { woodStick: 5, leather: 3, herbs: 2 }
        },
        ringOfSurvival: {
            id: "ringOfSurvival",
            name: "Ring of Survival",
            type: "ring",
            tier: 1,
            emoji: "🛡️",
            stats: { hp: 15, defense: 5 },
            bonuses: { hpRegeneration: 0.03 },
            description: "+15 HP, +5 Defense, +3% HP Regeneration",
            recipe: { leather: 5, ore: 3, crystal: 2 }
        },
        ringOfTraining: {
            id: "ringOfTraining",
            name: "Ring of Training",
            type: "ring",
            tier: 1,
            emoji: "📚",
            stats: { attack: 5, special: 5 },
            bonuses: { xpGain: 0.05 },
            description: "+5 Attack, +5 Special, +5% XP Gain",
            recipe: { woodStick: 5, herbs: 3, crystal: 2 }
        }
    },

    craftEquipment(equipmentId) {
        const equip = this.equipment[equipmentId];
        if (!equip) return { success: false, reason: "Equipment not found!" };
        if (!equip.recipe) return { success: false, reason: "Equipment has no crafting recipe!" };

        // Check if player has required materials
        for (const [material, qty] of Object.entries(equip.recipe)) {
            if ((Economy.inventory[material] || 0) < qty) {
                return { success: false, reason: `Need ${qty}x ${material}` };
            }
        }

        // Deduct materials
        for (const [material, qty] of Object.entries(equip.recipe)) {
            Economy.inventory[material] -= qty;
        }

        // Add equipment to inventory
        Economy.inventory[equipmentId] = (Economy.inventory[equipmentId] || 0) + 1;

        PlayerSystem.totalCrafts++;
        DataManager.save();
        return { success: true, equipment: equip };
    },

    canCraft(equipmentId) {
        const equip = this.equipment[equipmentId];
        if (!equip || !equip.recipe) return false;

        for (const [material, qty] of Object.entries(equip.recipe)) {
            if ((Economy.inventory[material] || 0) < qty) {
                return false;
            }
        }
        return true;
    },

    getBonus(pet, bonusId) {
        let total = 0;
        for (const slot of ["weapon", "armor", "ring"]) {
            const itemId = pet?.equipmentSlots?.[slot];
            total += this.equipment[itemId]?.bonuses?.[bonusId] || 0;
        }
        return total;
    },

    getPet(petId) {
        return PetManager.pets.find(p => String(p.id) === String(petId)) ||
               PetManager.storage.find(p => String(p.id) === String(petId));
    },

    normalizePetEquipment(pet) {
        const slots = pet.equipmentSlots && typeof pet.equipmentSlots === "object"
            ? pet.equipmentSlots
            : {};
        pet.equipmentSlots = {
            weapon: slots.weapon || null,
            armor: slots.armor || null,
            ring: slots.ring || null
        };

        const legacyItems = Array.isArray(pet.equipment) ? pet.equipment : [];
        for (const itemId of legacyItems) {
            const item = this.equipment[itemId];
            const slot = item?.type;
            if (["weapon", "armor", "ring"].includes(slot) && !pet.equipmentSlots[slot]) {
                pet.equipmentSlots[slot] = itemId;
            } else if (item) {
                Economy.inventory[itemId] = (Economy.inventory[itemId] || 0) + 1;
            }
        }
        delete pet.equipment;
    },

    updatePetStats(pet) {
        const template = PetTypes[pet.typeId];
        if (!template) return;
        pet.stats = PetManager.calculateStats(template, pet.level, pet);
        const maxHP = PetManager.calculateMaxHP(template, pet.level, pet);
        pet.currentHP = Math.min(pet.currentHP, maxHP);
    },

    equipToPet(petId, itemId) {
        const pet = this.getPet(petId);
        if (!pet) return { success: false, reason: "Pet not found!" };

        const item = this.equipment[itemId];
        if (!item || !["weapon", "armor", "ring"].includes(item.type)) {
            return { success: false, reason: "Equipment not found!" };
        }
        if (!Economy.inventory[itemId] || Economy.inventory[itemId] <= 0) {
            return { success: false, reason: "No item in inventory!" };
        }

        this.normalizePetEquipment(pet);
        const replacedItem = pet.equipmentSlots[item.type];
        Economy.inventory[itemId]--;
        if (replacedItem) {
            Economy.inventory[replacedItem] = (Economy.inventory[replacedItem] || 0) + 1;
        }
        pet.equipmentSlots[item.type] = itemId;
        this.updatePetStats(pet);
        return { success: true, pet, equipment: item };
    },

    unequipFromPet(petId, slot) {
        const pet = this.getPet(petId);
        if (!pet) return { success: false, reason: "Pet not found!" };
        if (!["weapon", "armor", "ring"].includes(slot)) {
            return { success: false, reason: "Equipment slot not found!" };
        }

        this.normalizePetEquipment(pet);
        const itemId = pet.equipmentSlots[slot];
        if (!itemId) return { success: false, reason: "No equipment in that slot!" };

        pet.equipmentSlots[slot] = null;
        Economy.inventory[itemId] = (Economy.inventory[itemId] || 0) + 1;
        this.updatePetStats(pet);
        return { success: true, pet, equipment: this.equipment[itemId] };
    },

    equip(petId, itemId) {
        return this.equipToPet(petId, itemId);
    },

    unequip(petId, itemId) {
        const pet = this.getPet(petId);
        if (!pet) return { success: false, reason: "Pet not found!" };
        const slot = Object.keys(pet.equipmentSlots || {}).find(key => pet.equipmentSlots[key] === itemId);
        if (!slot) return { success: false, reason: "Item not found!" };
        return this.unequipFromPet(petId, slot);
    }
};

// ==================== ACHIEVEMENT SYSTEM ====================
const AchievementSystem = {
    achievements: {},
    defaultAchievements: {
        firstCatch: { id: "firstCatch", name: "First Catch", description: "Catch your first pet", icon: "🎱", reward: 100, tier: "bronze" },
        defeat10: { id: "defeat10", name: "Novice Trainer", description: "Defeat 10 pets in battle", icon: "⚔️", reward: 200, tier: "bronze" },
        defeat50: { id: "defeat50", name: "Skilled Trainer", description: "Defeat 50 pets in battle", icon: "🗡️", reward: 500, tier: "silver" },
        defeat100: { id: "defeat100", name: "Master Trainer", description: "Defeat 100 pets in battle", icon: "🏆", reward: 1000, tier: "gold" },
        catch10: { id: "catch10", name: "Collector", description: "Catch 10 different pets", icon: "📦", reward: 300, tier: "bronze" },
        catch25: { id: "catch25", name: "Hoarder", description: "Catch 25 different pets", icon: "📦", reward: 500, tier: "silver" },
        catch50: { id: "catch50", name: "Archivist", description: "Catch 50 different pets", icon: "📚", reward: 1000, tier: "gold" },
        train10: { id: "train10", name: "Disciplined", description: "Train 10 times", icon: "💪", reward: 300, tier: "bronze" },
        train50: { id: "train50", name: "Dedicated", description: "Train 50 times", icon: "💪", reward: 800, tier: "silver" },
        explore10: { id: "explore10", name: "Explorer", description: "Explore 10 times", icon: "🗺️", reward: 300, tier: "bronze" },
        explore50: { id: "explore50", name: "Adventurer", description: "Explore 50 times", icon: "🗺️", reward: 800, tier: "silver" },
        craft10: { id: "craft10", name: "Craftsman", description: "Craft 10 items", icon: "🔨", reward: 300, tier: "bronze" },
        craft50: { id: "craft50", name: "Artisan", description: "Craft 50 items", icon: "🔨", reward: 800, tier: "silver" },
        streak5: { id: "streak5", name: "On Fire", description: "Achieve 5 battle streak", icon: "🔥", reward: 500, tier: "bronze" },
        streak10: { id: "streak10", name: "Unstoppable", description: "Achieve 10 battle streak", icon: "⚡", reward: 1000, tier: "gold" },
        prestige1: { id: "prestige1", name: "First Fusion", description: "Perform your first prestige fusion", icon: "✨", reward: 1000, tier: "gold" },
        bossSlayer1: { id: "bossSlayer1", name: "Boss Slayer I", description: "Defeat 5 bosses", icon: "👑", reward: 1500, tier: "silver" },
        bossSlayer2: { id: "bossSlayer2", name: "Boss Slayer II", description: "Defeat 20 bosses", icon: "👑", reward: 3000, tier: "gold" },
        dragonSlayer: { id: "dragonSlayer", name: "Dragon Slayer", description: "Defeat the Dragon Lord", icon: "🐉", reward: 5000, tier: "platinum" }
    },

    loadAchievements(data = {}) {
        this.achievements = Object.assign({}, this.defaultAchievements, data || {});
    },

    getTierMultiplier(tier) {
        switch (tier) {
            case "platinum": return 4;
            case "gold": return 2;
            case "silver": return 1.5;
            case "bronze": return 1;
            default: return 1;
        }
    },

    requirements: {
        firstCatch: () => PlayerSystem.totalCatches >= 1,
        defeat10: () => PlayerSystem.totalBattles >= 10,
        defeat50: () => PlayerSystem.totalBattles >= 50,
        defeat100: () => PlayerSystem.totalBattles >= 100,
        catch10: () => AchievementSystem.getUniquePetCount() >= 10,
        catch25: () => AchievementSystem.getUniquePetCount() >= 25,
        catch50: () => AchievementSystem.getUniquePetCount() >= 50,
        shiny: () => AchievementSystem.hasShinyPet(),
        craft10: () => PlayerSystem.totalCrafts >= 10,
        craft50: () => PlayerSystem.totalCrafts >= 50,
        level10: () => PlayerSystem.level >= 10,
        level25: () => PlayerSystem.level >= 25,
        level50: () => PlayerSystem.level >= 50,
        streak5: () => PlayerSystem.bestStreak >= 5,
        streak10: () => PlayerSystem.bestStreak >= 10,
        prestige1: () => PlayerSystem.totalPrestiges >= 1,
        explore10: () => PlayerSystem.totalExplores >= 10,
        explore50: () => PlayerSystem.totalExplores >= 50,
        explore100: () => PlayerSystem.totalExplores >= 100,
        bossSlayer1: () => PlayerSystem.totalBossesDefeated >= 5,
        bossSlayer2: () => PlayerSystem.totalBossesDefeated >= 20,
        dragonSlayer: () => PlayerSystem.dragonLordDefeated,
        win10: () => PlayerSystem.totalWins >= 10,
        win25: () => PlayerSystem.totalWins >= 25,
        win50: () => PlayerSystem.totalWins >= 50,
        rareCatch: () => PlayerSystem.lastRareCatch === true,
        shelterFull: () => PetManager.pets.length + PetManager.storage.length >= PetManager.maxTotalPets,
        dailyLogin7: () => PlayerSystem.loginStreak >= 7,
        dailyLogin30: () => PlayerSystem.loginStreak >= 30,
        explore100: () => PlayerSystem.totalExplores >= 100
    },

    checkAchievement(achievementId) {
        if (PlayerSystem.achievements.has(achievementId)) return false;

        const achievement = this.achievements[achievementId];
        if (!achievement) return false;

        const requirementFn = this.requirements[achievementId];
        const unlocked = typeof requirementFn === "function" ? requirementFn() : false;

        if (unlocked) {
            PlayerSystem.achievements.add(achievementId);
            const tierMultiplier = this.getTierMultiplier(achievement.tier || "bronze");
            const finalReward = Math.floor(achievement.reward * tierMultiplier);
            Economy.money += finalReward;
            UIManager.showToast(`🏆 Achievement Unlocked: ${achievement.icon} ${achievement.name} (+${finalReward}💰)`);
            DataManager.save();
            return true;
        }

        return false;
    },

    getUniquePetCount() {
        const uniqueTypes = new Set();
        PetManager.pets.forEach(pet => uniqueTypes.add(pet.typeId));
        PetManager.storage.forEach(pet => uniqueTypes.add(pet.typeId));
        return uniqueTypes.size;
    },

    hasShinyPet() {
        const allPets = [...PetManager.pets, ...PetManager.storage];
        return allPets.some(pet => pet.shiny);
    },

    checkAllAchievements() {
        for (const achievementId of Object.keys(this.achievements)) {
            this.checkAchievement(achievementId);
        }
    }
};

// ==================== TITLE SYSTEM ====================
const TitleSystem = {
    titles: {
        noviceTrainer: { id: "noviceTrainer", name: "Novice Trainer", description: "Defeat 10 pets", requirement: () => PlayerSystem.totalBattles >= 10 },
        skilledTrainer: { id: "skilledTrainer", name: "Skilled Trainer", description: "Defeat 50 pets", requirement: () => PlayerSystem.totalBattles >= 50 },
        masterTrainer: { id: "masterTrainer", name: "Master Trainer", description: "Defeat 100 pets", requirement: () => PlayerSystem.totalBattles >= 100 },
        collector: { id: "collector", name: "Collector", description: "Catch 10 different pets", requirement: () => AchievementSystem.getUniquePetCount() >= 10 },
        hoarder: { id: "hoarder", name: "Hoarder", description: "Catch 25 different pets", requirement: () => AchievementSystem.getUniquePetCount() >= 25 },
        explorer: { id: "explorer", name: "Explorer", description: "Explore 10 times", requirement: () => PlayerSystem.totalExplores >= 10 },
        adventurer: { id: "adventurer", name: "Adventurer", description: "Explore 50 times", requirement: () => PlayerSystem.totalExplores >= 50 },
        craftsman: { id: "craftsman", name: "Craftsman", description: "Craft 10 items", requirement: () => PlayerSystem.totalCrafts >= 10 },
        artisan: { id: "artisan", name: "Artisan", description: "Craft 50 items", requirement: () => PlayerSystem.totalCrafts >= 50 },
        onFire: { id: "onFire", name: "On Fire", description: "Achieve 5 battle streak", requirement: () => PlayerSystem.bestStreak >= 5 },
        unstoppable: { id: "unstoppable", name: "Unstoppable", description: "Achieve 10 battle streak", requirement: () => PlayerSystem.bestStreak >= 10 },
        dragonTamer: { id: "dragonTamer", name: "Dragon Tamer", description: "Own 5 dragon-type pets", requirement: () => TitleSystem.countPetType("dragon") >= 5 },
        grassGuardian: { id: "grassGuardian", name: "Grass Guardian", description: "Own 5 grass-type pets", requirement: () => TitleSystem.countPetType("grass") >= 5 },
        waterMaster: { id: "waterMaster", name: "Water Master", description: "Own 5 water-type pets", requirement: () => TitleSystem.countPetType("water") >= 5 },
        fireLord: { id: "fireLord", name: "Fire Lord", description: "Own 5 fire-type pets", requirement: () => TitleSystem.countPetType("fire") >= 5 },
        bossHunter: { id: "bossHunter", name: "Boss Hunter", description: "Defeat 5 bosses", requirement: () => PlayerSystem.totalBossesDefeated >= 5 },
        bossConqueror: { id: "bossConqueror", name: "Boss Conqueror", description: "Defeat 20 bosses", requirement: () => PlayerSystem.totalBossesDefeated >= 20 },
        dragonSlayer: { id: "dragonSlayer", name: "Dragon Slayer", description: "Defeat the Dragon Lord", requirement: () => PlayerSystem.dragonLordDefeated },
        dailyChampion: { id: "dailyChampion", name: "Daily Champion", description: "Complete a special daily battle challenge", icon: "🏅", requirement: () => false }
    },

    countPetType(type) {
        const allPets = [...PetManager.pets, ...PetManager.storage];
        return allPets.filter(pet => PetTypes[pet.typeId]?.type === type).length;
    },

    getUnlockedTitles() {
        const unlocked = [];
        for (const [id, title] of Object.entries(this.titles)) {
            if (title.requirement() || PlayerSystem.unlockedTitles.includes(id)) {
                unlocked.push(title);
            }
        }
        return unlocked;
    },

    selectTitle(titleId) {
        if (titleId && this.titles[titleId] &&
            (this.titles[titleId].requirement() || PlayerSystem.unlockedTitles.includes(titleId))) {
            PlayerSystem.selectedTitle = titleId;
            DataManager.save();
            return true;
        } else if (!titleId) {
            PlayerSystem.selectedTitle = null;
            DataManager.save();
            return true;
        }
        return false;
    },

    getSelectedTitle() {
        if (PlayerSystem.selectedTitle && this.titles[PlayerSystem.selectedTitle]) {
            return this.titles[PlayerSystem.selectedTitle];
        }
        return null;
    }
};

// ==================== DAILY QUEST SYSTEM ====================
const DailyQuestSystem = {
    questTypes: {
        gatherWood: { id: "gatherWood", name: "Gather Wood", description: "Collect 5 Wood Sticks", target: 5, material: "woodStick", reward: { gold: 100, material: "herbs", qty: 3 } },
        gatherOre: { id: "gatherOre", name: "Gather Ore", description: "Collect 5 Ore", target: 5, material: "ore", reward: { gold: 150, material: "crystal", qty: 2 } },
        gatherLeather: { id: "gatherLeather", name: "Gather Leather", description: "Collect 5 Leather", target: 5, material: "leather", reward: { gold: 100, material: "beastFur", qty: 2 } },
        defeatFirePets: { id: "defeatFirePets", name: "Fire Hunter", description: "Defeat 5 fire-type pets", target: 5, type: "fire", reward: { gold: 200, material: "fireEssence", qty: 3 } },
        defeatWaterPets: { id: "defeatWaterPets", name: "Water Hunter", description: "Defeat 5 water-type pets", target: 5, type: "water", reward: { gold: 200, material: "waterOrb", qty: 3 } },
        craftEquipment: { id: "craftEquipment", name: "Blacksmith", description: "Craft 3 pieces of equipment", target: 3, reward: { gold: 300, material: "steelIngot", qty: 2 } },
        exploreZones: { id: "exploreZones", name: "Explorer", description: "Explore 10 times", target: 10, reward: { gold: 250, material: "magicCrystal", qty: 1 } }
    },

    generateDailyQuests() {
        const today = new Date().toDateString();
        if (PlayerSystem.lastQuestReset === today && PlayerSystem.dailyQuests.length > 0) {
            return PlayerSystem.dailyQuests;
        }

        const questPool = Object.keys(this.questTypes);
        const selectedQuests = [];

        // Select 3 random quests
        while (selectedQuests.length < 3 && questPool.length > 0) {
            const randomIndex = Math.floor(Math.random() * questPool.length);
            const questId = questPool.splice(randomIndex, 1)[0];
            const questType = this.questTypes[questId];

            selectedQuests.push({
                id: questId,
                progress: 0,
                completed: false
            });
        }

        PlayerSystem.dailyQuests = selectedQuests;
        PlayerSystem.lastQuestReset = today;
        DataManager.save();
        return selectedQuests;
    },

    updateQuestProgress(questId, amount = 1) {
        const quest = PlayerSystem.dailyQuests.find(q => q.id === questId);
        if (!quest || quest.completed) return false;

        quest.progress = Math.min(quest.progress + amount, this.questTypes[questId].target);

        if (quest.progress >= this.questTypes[questId].target) {
            quest.completed = true;
            this.completeQuest(questId);
        }

        DataManager.save();
        return true;
    },

    completeQuest(questId) {
        const questType = this.questTypes[questId];
        if (!questType) return;

        const reward = questType.reward;
        Economy.money += reward.gold;
        Economy.inventory[reward.material] = (Economy.inventory[reward.material] || 0) + reward.qty;

        UIManager.showToast(`🎯 Quest Complete: ${questType.name}! +${reward.gold}💰 +${reward.qty}x ${reward.material}`);
        DataManager.save();
    },

    checkQuestCompletion() {
        for (const quest of PlayerSystem.dailyQuests) {
            if (!quest.completed && quest.progress >= this.questTypes[quest.id].target) {
                quest.completed = true;
                this.completeQuest(quest.id);
            }
        }
    }
};

function xpNeeded(level) {
    return level * 150;
}

function addXP(amount) {
    const oldLevel = PlayerSystem.level;
    PlayerSystem.xp += amount;
    let leveledUp = false;
    while (PlayerSystem.xp >= xpNeeded(PlayerSystem.level) && PlayerSystem.level < 1000) {
        PlayerSystem.xp -= xpNeeded(PlayerSystem.level);
        PlayerSystem.level++;
        leveledUp = true;
    }
    if (leveledUp && PlayerSystem.level > oldLevel) {
        applyLevelUpRewards(oldLevel, PlayerSystem.level);
    }
    return leveledUp;
}

function applyLevelUpRewards(fromLevel, toLevel) {
    const levelsGained = toLevel - fromLevel;
    PetManager.pets.forEach(pet => {
        for (const stat in pet.levelBonusStats) {
            pet.levelBonusStats[stat] += levelsGained;
        }
        const template = PetTypes[pet.typeId];
        if (template) {
            pet.stats = PetManager.calculateStats(template, pet.level, pet);
            const newMaxHP = PetManager.calculateMaxHP(template, pet.level, pet);
            pet.currentHP = Math.min(pet.currentHP, newMaxHP);
        }
    });

    const teamSlotsGained = Math.floor(toLevel / 5) - Math.floor(fromLevel / 5);
    PetManager.maxPartySize = Math.min(12, PetManager.maxPartySize + teamSlotsGained);

    // Check level achievements
    AchievementSystem.checkAchievement("level10");
    AchievementSystem.checkAchievement("level25");
    AchievementSystem.checkAchievement("level50");

    const storageSlotsGained = Math.floor(toLevel / 25) - Math.floor(fromLevel / 25);
    PetManager.maxTotalPets = Math.min(300, PetManager.maxTotalPets + storageSlotsGained);
}

function getPlayerLevelBonus() {
    return PlayerSystem.level;
}

function getExploreExplore() {
    PlayerSystem.totalExplores++;
    // Update quest progress for exploration
    DataManager.updateQuestProgress("explore", "any");
    AchievementSystem.checkAchievement("explore10");
    AchievementSystem.checkAchievement("explore50");
}

// ==================== EXPLORATION ====================
const Exploration = {
    zones: {
        forest: {
            name: "Forest",
            emoji: "🌲",
            unlockLevel: 1,
            floorSize: 5,
            maxFloor: 200,
            commonPets: ["leafBunny", "vineSnake", "mossBear", "glimmerMoth", "moonPixie"],
            rarePets: ["mindCat", "dreamOwl", "fieldDeer", "thornHog"],
            encounterRate: 1,
            ambientColor: "rgba(34, 139, 34, 0.15)"
        },
        cave: {
            name: "Cave",
            emoji: "⛰️",
            unlockLevel: 1,
            floorSize: 5,
            maxFloor: 200,
            commonPets: ["scaleLizard", "sparkDog"],
            rarePets: ["drakeWhelp", "frostPenguin", "crystalSeal", "frostBear", "crystalWyrm", "mindApe"],
            encounterRate: 1,
            ambientColor: "rgba(105, 105, 105, 0.15)"
        },
        lake: {
            name: "Lake",
            emoji: "💧",
            unlockLevel: 1,
            floorSize: 5,
            maxFloor: 200,
            commonPets: ["aquaTurtle", "mistFrog", "waveWhale"],
            rarePets: ["shockEel", "boltMouse"],
            encounterRate: 1,
            ambientColor: "rgba(30, 144, 255, 0.15)"
        },
        mountain: {
            name: "Mountain",
            emoji: "🏔️",
            unlockLevel: 5,
            floorSize: 5,
            maxFloor: 200,
            commonPets: ["flameCat", "zapBird", "scaleLizard", "frostBear", "cloudSheep", "glacierFox"],
            rarePets: ["drakeWhelp", "cosmicFox", "crystalWyrm", "voltageOx"],
            encounterRate: 1,
            ambientColor: "rgba(139, 137, 112, 0.15)"
        },
        desert: {
            name: "Desert",
            emoji: "🏜️",
            unlockLevel: 10,
            floorSize: 5,
            maxFloor: 200,
            commonPets: ["emberFox", "sparkDog", "scaleLizard", "cinderScorpion", "duneLion"],
            rarePets: ["flameCat", "drakeWhelp"],
            encounterRate: 1,
            ambientColor: "rgba(210, 180, 140, 0.15)"
        },
        ocean: {
            name: "Ocean",
            emoji: "🌊",
            unlockLevel: 15,
            floorSize: 5,
            maxFloor: 200,
            commonPets: ["waveWhale", "shockEel", "crystalSeal", "tidalCrab"],
            rarePets: ["aquaTurtle", "frostPenguin"],
            encounterRate: 1,
            ambientColor: "rgba(0, 105, 148, 0.15)"
        },
        volcano: {
            name: "Volcano",
            emoji: "🌋",
            unlockLevel: 20,
            floorSize: 5,
            maxFloor: 200,
            commonPets: ["flameCat", "emberFox", "sparkDog"],
            rarePets: ["drakeWhelp", "scaleLizard", "cinderScorpion", "cinderHawk"],
            encounterRate: 1,
            ambientColor: "rgba(178, 34, 34, 0.15)"
        },
        swamp: {
            name: "Swamp",
            emoji: "🐊",
            unlockLevel: 25,
            floorSize: 5,
            maxFloor: 200,
            commonPets: ["mistFrog", "vineSnake", "mossBear", "glimmerMoth", "marshCroc", "sunstoneBeetle"],
            rarePets: ["waveWhale", "dreamOwl", "frostBear"],
            encounterRate: 1,
            ambientColor: "rgba(85, 107, 47, 0.15)"
        },
        sky: {
            name: "Sky",
            emoji: "☁️",
            unlockLevel: 30,
            floorSize: 5,
            maxFloor: 200,
            commonPets: ["zapBird", "boltMouse", "dreamOwl", "cloudSheep"],
            rarePets: ["cosmicFox", "shockEel"],
            encounterRate: 1,
            ambientColor: "rgba(135, 206, 250, 0.15)"
        },
        toxicMarsh: {
            name: "Toxic Marsh",
            emoji: "🧪",
            unlockLevel: 35,
            floorSize: 5,
            maxFloor: 200,
            commonPets: ["venomAsp", "bogToad", "mistFrog", "vineSnake"],
            rarePets: ["cosmicFox", "moonPixie"],
            encounterRate: 1,
            ambientColor: "rgba(128, 0, 128, 0.15)"
        },
        darkforest: {
            name: "Dark Forest",
            emoji: "🌑",
            unlockLevel: 20,
            floorSize: 5,
            maxFloor: 200,
            commonPets: ["shadowWolf", "duskBat"],
            rarePets: [],
            encounterRate: 1,
            ambientColor: "rgba(47, 79, 79, 0.15)"
        }
    },
    cooldowns: {},
    cooldownTime: 1000,
    currentFloor: null,
    selectedZoneId: null,
    floorPage: 0,
    explorationEncounterCount: 0,

    explore(zoneId, floorIndex) {
        const now = Date.now();
        if (this.cooldowns[zoneId] && now < this.cooldowns[zoneId]) {
            return null;
        }

        this.cooldowns[zoneId] = now + this.cooldownTime;
        this.currentFloor = { zoneId, floorIndex };
        const zone = this.zones[zoneId];

        if (Math.random() > zone.encounterRate) {
            return null;
        }

        this.explorationEncounterCount++;
        DataManager.save();

        // Trigger a boss encounter every 100 successful exploration encounters.
        const explorationBoss = BossSystem.getScheduledExplorationBoss();
        if (explorationBoss) {
            const bossPet = PetManager.createPet(explorationBoss.typeId, explorationBoss.level, {
                tier: explorationBoss.tier,
                shiny: false
            });
            if (bossPet) {
                return { boss: explorationBoss, pet: bossPet };
            }
        }

        // Determine pet rarity
        const isRare = Math.random() < 0.25;
        const petPool = isRare ? zone.rarePets : zone.commonPets;
        let petType = petPool[Math.floor(Math.random() * petPool.length)];
        if (!petType) {
            const fallbackPool = zone.commonPets;
            if (fallbackPool.length === 0) {
                console.error("No valid pets in zone:", zoneId);
                return null;
            }
            petType = fallbackPool[Math.floor(Math.random() * fallbackPool.length)];
        }

        // Generate wild pet level from floor index
        const level = getWildPetLevelForFloor(floorIndex, zone.floorSize);
        const floorMax = floorIndex * zone.floorSize;

        // Shiny roll: 1 in 500
        const isShiny = Math.random() < 0.002;

        // Tier roll based on zone
        const tier = rollTierForZone(zoneId);

        const wildPet = PetManager.createPet(petType, level, { shiny: isShiny, tier });
        if (wildPet) {
            wildPet.isRare = isRare;
        }

        // C-tier opponent encounter based on player level
        const cTierChance = getCTierChance(PlayerSystem.level);
        if (cTierChance > 0 && Math.random() * 100 < cTierChance) {
            const cTire = rollCTire(PlayerSystem.level);
            const cTierLevelBonus = Math.min((cTire - 1) * 3, floorMax - wildPet.level);
            wildPet.level = wildPet.level + cTierLevelBonus;
            wildPet.tier = cTire >= 4 ? "C" + cTire : wildPet.tier;
            wildPet.tierBonus = PetManager.calculateTierBonus(wildPet.tier);
            wildPet.stats = PetManager.calculateStats(PetTypes[wildPet.typeId], wildPet.level, wildPet);
            wildPet.currentHP = PetManager.calculateMaxHP(PetTypes[wildPet.typeId], wildPet.level, wildPet);
        }

        return { pet: wildPet, isRare, isShiny };
    },

    getCooldownRemaining(zoneId) {
        if (!this.cooldowns[zoneId]) return 0;
        const remaining = this.cooldowns[zoneId] - Date.now();
        return Math.max(0, Math.ceil(remaining / 1000));
    },
    autoExplore: {
        active: false,
        mode: "explore",
        zoneId: null,
        floorIndex: null,
        petId: null,
        bossId: null,
        speedMultiplier: 1,
        floorPage: 0
    }
};

function getCTierChance(level) {
    if (level > 80) return 35;
    if (level > 70) return 30;
    if (level > 60) return 25;
    if (level > 50) return 20;
    if (level > 40) return 10;
    if (level >= 35) return 1;
    return 0;
}

function rollCTire(level) {
    let weights;
    if (level >= 50) {
        weights = [70, 15, 10, 5, 0];
    } else if (level >= 40) {
        weights = [80, 15, 5, 0, 0];
    } else {
        weights = [85, 10, 5, 0, 0];
    }
    const total = weights.reduce((a, b) => a + b, 0);
    const roll = Math.random() * total;
    let cumulative = 0;
    for (let i = 0; i < weights.length; i++) {
        cumulative += weights[i];
        if (roll < cumulative) return i + 1;
    }
    return 1;
}

// Tier helpers
function getWildPetLevelForFloor(floorIndex, floorSize) {
    const floorMin = (floorIndex - 1) * floorSize + 1;
    const floorMax = floorIndex * floorSize;
    return Math.floor(Math.random() * (floorMax - floorMin + 1)) + floorMin;
}

function rollTierForZone(zoneId) {
    const tierRoll = Math.random();
    let tier;
    if (tierRoll < 0.30) tier = randomTier("C");
    else tier = randomTier("D");
    return tier;
}

function randomTier(rank) {
    const roll = Math.random();
    if (roll < 0.50) return `${rank}1`;
    if (roll < 0.70) return `${rank}2`;
    if (roll < 0.85) return `${rank}3`;
    if (roll < 0.95) return `${rank}4`;
    return `${rank}5`;
}

// Tier System
const TierSystem = {
    getNextTier(tier) {
        const rank = tier.charAt(0);
        const sub = parseInt(tier.slice(1));
        if (sub >= 5) {
            const nextRank = { D: "C", C: "B", B: "A", A: "S", S: "S" }[rank];
            if (!nextRank) return tier;
            return nextRank + "1";
        }
        return `${rank}${sub + 1}`;
    },
    
    getTierIndex(tier) {
        const rank = tier.charAt(0);
        const sub = parseInt(tier.slice(1));
        const rankIndex = { D: 0, C: 1, B: 2, A: 3, S: 4 }[rank] || 0;
        return rankIndex * 5 + (sub - 1);
    },
    
    getTierSellValue(tier) {
        const tierIndex = this.getTierIndex(tier);
        const baseTierBonus = tierIndex * 100;
        const rankIncrements = { D: 0, C: 0, B: 200, A: 500, S: 1000 };
        const rankIncrement = (rankIncrements[tier.charAt(0)] || 0) * tierIndex;
        return baseTierBonus + rankIncrement;
    },

    getUpgradeCost(tier) {
        const rank = tier.charAt(0);
        const sub = parseInt(tier.slice(1));
        const costs = {
            D: [500, 1000, 2000, 4000],
            C: [8000, 16000, 32000, 64000],
            B: [100000, 150000, 200000, 250000],
            A: [300000, 400000, 500000, 600000],
            S: [700000, 800000, 900000, 1000000]
        };
        
        if (sub >= 5) {
            const nextRank = { D: "C", C: "B", B: "A", A: "S" }[rank];
            if (!nextRank || !costs[nextRank]) return Infinity;
            return costs[nextRank][0];
        }
        
        const rankCosts = costs[rank];
        if (!rankCosts || sub > rankCosts.length) return Infinity;
        return rankCosts[sub - 1];
    },

    getUpgradeStones(tier) {
        const rank = tier.charAt(0);
        const sub = parseInt(tier.slice(1));
        const stoneMap = { D: 1, C: 2, B: 3, A: 4, S: 5 };
        
        if (sub >= 5) {
            const nextRank = { D: "C", C: "B", B: "A", A: "S" }[rank];
            return stoneMap[nextRank] || 1;
        }
        
        return stoneMap[rank] || 1;
    },

    canUpgradeTier(petId) {
        const pet = PetManager.pets.find(p => String(p.id) === String(petId)) || 
                    PetManager.storage.find(p => String(p.id) === String(petId));
        if (!pet) return { valid: false, reason: "Pet not found!" };
        if (pet.tier === "S5") return { valid: false, reason: "Max tier reached!" };

        const nextTier = this.getNextTier(pet.tier);
        const cost = this.getUpgradeCost(pet.tier);
        const stones = this.getUpgradeStones(pet.tier);

        if (Economy.money < cost) return { valid: false, reason: `Need ${cost} gold!` };
        if ((Economy.inventory.tierStone || 0) < stones) return { valid: false, reason: `Need ${stones} Tier Stones!` };

        return { valid: true, nextTier, cost, stones };
    },

    upgradeTier(petId) {
        const validation = this.canUpgradeTier(petId);
        if (!validation.valid) return { success: false, reason: validation.reason };

        const pet = PetManager.pets.find(p => String(p.id) === String(petId)) || 
                    PetManager.storage.find(p => String(p.id) === String(petId));
        if (!pet) return { success: false, reason: "Pet not found!" };

        const nextTier = this.getNextTier(pet.tier);
        const cost = this.getUpgradeCost(pet.tier);
        const stones = this.getUpgradeStones(pet.tier);

        Economy.money -= cost;
        Economy.inventory.tierStone = (Economy.inventory.tierStone || 0) - stones;
        pet.tier = nextTier;
        pet.tierBonus = PetManager.calculateTierBonus(nextTier);
        pet.stats = PetManager.calculateStats(PetTypes[pet.typeId], pet.level, pet);
        const newMaxHP = PetManager.calculateMaxHP(PetTypes[pet.typeId], pet.level, pet);
        pet.currentHP = Math.min(pet.currentHP, newMaxHP);

        return { success: true, pet, nextTier };
    }
};

// ==================== passive SYSTEM ====================
const PassiveSystem = {
    getPassiveMultiplier(attacker, defender) {
        const template = PetTypes[attacker.typeId];
        if (!template || !template.passive) return 1;
        
        const passive = template.passive;
        const hpPercent = attacker.currentHP / PetManager.calculateMaxHP(template, attacker.level, attacker) * 100;
        
        // Alpha Hunter - Dark type, deals 1.5x damage if defender has higher total power
        if (attacker.type === "dark" && passive.includes("Alpha Hunter")) {
            if (defender) {
                const attackerPower = TeamPowerSystem.calculatePetPower(attacker);
                const defenderPower = TeamPowerSystem.calculatePetPower(defender);
                if (defenderPower > attackerPower) {
                    return 1.5;
                }
            }
        }
        
        // Sanguine Drain - Dark type, heals 5% of damage dealt; Dark moves amplified at low HP
        if (passive.includes("Sanguine Drain") && attacker.type === "dark") {
            // Damage amplification at low HP (below 30%)
            if (hpPercent <= 30) return 1.30;
            if (hpPercent <= 60) return 1.15;
            return 1.0;
        }
        
        // Blaze - Fire type, HP-based damage boost
        if (passive.includes("Blaze") && template.type === "fire") {
            if (hpPercent >= 70) return 1.05;
            if (hpPercent <= 20) return 1.40;
            // Linear interpolation between 70% and 20%
            const range = 70 - 20;
            const currentRange = hpPercent - 20;
            const progress = 1 - (currentRange / range);
            const boostRange = 0.40 - 0.05;
            return 1.05 + (progress * boostRange);
        }
        
        // Overgrow - Grass type, HP-based damage boost
        if (passive.includes("Overgrow") && template.type === "grass") {
            if (hpPercent >= 70) return 1.05;
            if (hpPercent <= 20) return 1.40;
            const range = 70 - 20;
            const currentRange = hpPercent - 20;
            const progress = 1 - (currentRange / range);
            const boostRange = 0.40 - 0.05;
            return 1.05 + (progress * boostRange);
        }
        
        // Torrent - Water type, HP-based damage boost
        if (passive.includes("Torrent") && template.type === "water") {
            if (hpPercent >= 70) return 1.05;
            if (hpPercent <= 20) return 1.40;
            const range = 70 - 20;
            const currentRange = hpPercent - 20;
            const progress = 1 - (currentRange / range);
            const boostRange = 0.40 - 0.05;
            return 1.05 + (progress * boostRange);
        }
        
        return 1;
    },
    
    triggerSwitchPassive(switchingPet, enemyPet, battleSystem) {
        const template = PetTypes[switchingPet.typeId];
        if (!template || !template.passive) return;
        
        const passive = template.passive;
        
        // Intimidate - Lowers enemy attack by 1 stage
        if (passive.includes("Intimidate")) {
            battleSystem.enemyStatMods.attack = Math.min(6, battleSystem.enemyStatMods.attack - 1);
            battleSystem.addLog(`${template.name}'s Intimidate lowered enemy's attack!`);
        }
        
        // Flash Fire - Immune to Fire, boosts Fire damage when hit by Fire
        // (This would be triggered when hit by Fire, not on switch)
        
        // Water Absorb - Heals from Water moves
        // (This would be triggered when hit by Water, not on switch)
        
        // Volt Absorb - Heals from Electric moves
        // (This would be triggered when hit by Electric, not on switch)
    }
};

// ==================== TRAINING SYSTEM ====================
const TrainingSystem = {
    running: false,
    markerPos: 0,
    direction: 1,
    animId: null,
    sessionXP: 0,
    missCount: 0,
    speed: 0.7,
    maxMisses: 3,
    guaranteedPerfectNextStop: false,
    extraMissesNextSession: false,

    startTraining() {
        this.sessionXP = 0;
        this.missCount = 0;
        this.speed = 0.7;
        this.running = true;
        this.markerPos = 0;
        this.direction = 1;
        this.maxMisses = this.extraMissesNextSession ? 5 : 3;
        this.extraMissesNextSession = false;

        UIManager.updateTrainingScreen();
        this.startLoop();
    },

    startLoop() {
        this.running = true;
        const marker = document.getElementById("marker");
        
        const loop = () => {
            if (!this.running) return;
            
            this.markerPos += this.direction * this.speed;
            
            if (this.markerPos >= 100) { this.markerPos = 100; this.direction = -1; }
            if (this.markerPos <= 0) { this.markerPos = 0; this.direction = 1; }
            
            marker.style.left = this.markerPos + "%";
            this.animId = requestAnimationFrame(loop);
        };
        
        loop();
    },

    stop() {
        if (!this.running) return;
        
        this.running = false;
        cancelAnimationFrame(this.animId);
        
        let xp = 0;
        let text = "";
        
        if (this.guaranteedPerfectNextStop || (this.markerPos >= 47 && this.markerPos <= 53)) {
            if (this.guaranteedPerfectNextStop) {
                this.guaranteedPerfectNextStop = false;
                text = "🌟 PERFECT +50 (Guaranteed!)";
            } else {
                text = "🌟 PERFECT +50";
            }
            xp = 50;
            this.speed += 0.08;
        } else if (this.markerPos >= 32 && this.markerPos <= 68) {
            xp = 20;
            text = "✅ GOOD +20";
            this.speed += 0.05;
        } else {
            xp = 0;
            this.missCount++;
            text = `❌ MISS (${this.missCount}/${this.maxMisses})`;
            this.speed = Math.max(0.5, this.speed - 0.03);
        }
        
        this.sessionXP += xp;
        
        UIManager.updateTrainingScreen(text);
        
        if (this.missCount >= this.maxMisses) {
            this.completeTraining();
        } else {
            setTimeout(() => this.startLoop(), 200);
        }
    },

    completeTraining() {
        const pet = PetManager.selectedPet;
        if (!pet) return;
        
        const message = `Training Complete!\nXP Earned: ${this.sessionXP}`;
        
        PetManager.gainXP(pet, this.sessionXP);
        pet.lastTraining = Date.now();
        
        // Award player XP (half of training session XP)
        const playerXP = Math.floor(this.sessionXP * 0.5);
        if (playerXP > 0) {
            addXP(playerXP);
        }
        
        PlayerSystem.totalTrainings++;
        // Update quest progress for training
        DataManager.updateQuestProgress("train", "any");

        DataManager.save();
        
        setTimeout(() => {
            UIManager.showToast(message);
            UIManager.showScreen("petScreen");
            UIManager.updatePetScreen();
            UIManager.renderPets();
            UIManager.updatePlayerLevelDisplay();
        }, 300);
    },

    canTrain(pet) {
        if (!pet.lastTraining) return true;
        const cooldown = 1 * 60 * 1000; // 1 minute
        return Date.now() - pet.lastTraining > cooldown;
    },

    getCooldownRemaining(pet) {
        if (!pet.lastTraining) return 0;
        const cooldown = 1 * 60 * 1000;
        const remaining = cooldown - (Date.now() - pet.lastTraining);
        return Math.max(0, Math.ceil(remaining / 1000));
    }
};

// ==================== GAME STATE ====================
const Game = {
    hasStarter: false,

    async init() {
        const dataFiles = await DataLoader.loadAllData({ equipment: EquipmentSystem.equipment });
        EquipmentSystem.equipment = dataFiles.equipment;
        CraftingSystem.loadEquipmentRecipes(EquipmentSystem.equipment);
        AchievementSystem.loadAchievements(dataFiles.achievements);
        DataManager.load();
        DataManager.checkDailyQuests();
        UIManager.init();
        UIManager.updateCurrency();
        UIManager.updateTeamPower();
        
        if (!this.hasStarter) {
            UIManager.renderStarterSelection();
            UIManager.showScreen("starterScreen");
        } else {
            UIManager.showScreen("mainScreen");
            UIManager.renderPets();
            UIManager.updateTeamPower();
        }
    },

    selectStarter(typeId) {
        const pet = PetManager.createPet(typeId, 1);
        PetManager.pets.push(pet);
        PetManager.selectedPet = pet;
        this.hasStarter = true;
        DataManager.save();
        
        UIManager.showScreen("mainScreen");
        UIManager.renderPets();
        UIManager.updateTeamPower();
    }
};

// ==================== TEAM POWER ====================
const TeamPowerSystem = {
    calculatePetPower(pet) {
        const template = PetTypes[pet.typeId];
        if (!template || !pet.stats) return 0;
        const maxHP = PetManager.calculateMaxHP(template, pet.level, pet);
        return maxHP + pet.stats.attack + pet.stats.defense + pet.stats.speed + pet.stats.special + (pet.level * 5);
    },

    getTotalPower() {
        let total = 0;
        PetManager.pets.forEach(pet => total += this.calculatePetPower(pet));
        PetManager.storage.forEach(pet => total += this.calculatePetPower(pet));
        return total;
    },

    getPartyPower() {
        let total = 0;
        PetManager.pets.forEach(pet => total += this.calculatePetPower(pet));
        return total;
    }
};

// ==================== CRAFTING SYSTEM ====================
const CraftingSystem = {
    recipes: {
        basicBall:    { name: "Basic Ball",    outputQty: 1, cost: { woodStick: 5, rock: 2 } },
        greatBall:    { name: "Great Ball",    outputQty: 1, cost: { woodStick: 8, ore: 4, rock: 3 } },
        ultraBall:    { name: "Ultra Ball",    outputQty: 1, cost: { woodStick: 10, ore: 6, rock: 4 } },
        potion:       { name: "Potion",        outputQty: 1, cost: { herbs: 3, woodStick: 2 } },
        superPotion:  { name: "Super Potion",  outputQty: 1, cost: { herbs: 8, leather: 4, ore: 3 } },
        hyperPotion:  { name: "Hyper Potion",  outputQty: 1, cost: { herbs: 15, leather: 8, crystal: 3 } },
        xpOrb:        { name: "XP Orb",        outputQty: 1, cost: { herbs: 5, crystal: 3 } },
        rareXpOrb:    { name: "Rare XP Orb",   outputQty: 1, cost: { crystal: 8, darkRock: 5 } },
        tierStone:    { name: "Tier Stone",    outputQty: 1, cost: { rock: 3, darkRock: 2 } },
        focusIncense: { name: "Focus Incense", outputQty: 1, cost: { ore: 4, darkRock: 2, crystal: 1 } },
        precisionGuide: { name: "Precision Guide", outputQty: 1, cost: { herbs: 5, crystal: 2 } },
        // Equipment Recipes
        flameSword:   { name: "Flame Sword",   outputQty: 1, cost: { woodStick: 5, fireEssence: 3, ore: 2 }, type: "equipment" },
        waterStaff:   { name: "Water Staff",   outputQty: 1, cost: { woodStick: 5, waterOrb: 3, crystal: 2 }, type: "equipment" },
        thunderDagger: { name: "Thunder Dagger", outputQty: 1, cost: { electricSpark: 3, steelIngot: 2, thunderShard: 1 }, type: "equipment" },
        leatherVest:  { name: "Leather Vest",  outputQty: 1, cost: { leather: 5, beastFur: 3 }, type: "equipment" },
        scaleArmor:   { name: "Scale Armor",   outputQty: 1, cost: { snakeScale: 5, turtleShell: 3 }, type: "equipment" },
        ironPlate:    { name: "Iron Plate",    outputQty: 1, cost: { ore: 5, steelIngot: 2 }, type: "equipment" },
        ringOfGathering: { name: "Ring of Gathering", outputQty: 1, cost: { woodStick: 5, leather: 3, herbs: 2 }, type: "equipment" },
        ringOfSurvival:   { name: "Ring of Survival",   outputQty: 1, cost: { leather: 5, ore: 3, crystal: 2 }, type: "equipment" },
        ringOfTraining:   { name: "Ring of Training",   outputQty: 1, cost: { woodStick: 5, herbs: 3, crystal: 2 }, type: "equipment" },
        ringOfSwiftness:  { name: "Ring of Swiftness",  outputQty: 1, cost: { flyingFeather: 5, electricSpark: 2, timeCrystal: 1 }, type: "equipment" },
        ringOfPower:      { name: "Ring of Power",      outputQty: 1, cost: { monsterHorn: 5, dragonScale: 2, chaosOrb: 1 }, type: "equipment" },
        ringOfVitality:   { name: "Ring of Vitality",   outputQty: 1, cost: { turtleShell: 5, soulStone: 2, divineFeather: 1 }, type: "equipment" },
        ringOfElements:   { name: "Ring of Elements",   outputQty: 1, cost: { magicCrystal: 5, mysticRune: 2, starFragment: 1 }, type: "equipment" },
        ringOfProtection: { name: "Ring of Protection", outputQty: 1, cost: { steelIngot: 5, obsidianBlade: 2, ancientRune: 1 }, type: "equipment" }
    },

    loadEquipmentRecipes(equipment) {
        for (const [recipeId, recipe] of Object.entries(this.recipes)) {
            if (recipe.type === "equipment") delete this.recipes[recipeId];
        }
        for (const [equipmentId, item] of Object.entries(equipment)) {
            if (!item.recipe) continue;
            this.recipes[equipmentId] = {
                name: item.name,
                outputQty: 1,
                cost: item.recipe,
                type: "equipment"
            };
        }
    },

    canCraft(recipeId) {
        const recipe = this.recipes[recipeId];
        if (!recipe) return false;
        for (const [itemId, qty] of Object.entries(recipe.cost)) {
            if ((Economy.inventory[itemId] || 0) < qty) return false;
        }
        return true;
    },

    craft(recipeId) {
        const recipe = this.recipes[recipeId];
        if (!recipe || !this.canCraft(recipeId)) return false;
        
        // If this is an equipment recipe, use EquipmentSystem
        if (recipe.type === "equipment") {
            const result = EquipmentSystem.craftEquipment(recipeId);
            if (result.success) {
                UIManager.showToast(`🔨 Crafted ${result.equipment.name}!`);
            }
            return result.success;
        }
        
        // Otherwise use normal crafting
        for (const [itemId, qty] of Object.entries(recipe.cost)) {
            Economy.inventory[itemId] -= qty;
        }
        Economy.inventory[recipeId] = (Economy.inventory[recipeId] || 0) + recipe.outputQty;
        return true;
    }
};

// ==================== BOSS SYSTEM ====================
const BossSystem = {
    bosses: {
        infernoEmperor: {
            id: "infernoEmperor",
            name: "Inferno Emperor",
            typeId: "infernoEmperor",
            type: "fire",
            keyCost: 1,
            level: 50,
            tier: "A3",
            emoji: "🔥",
            abilities: ["magmaShield", "infernoRage"],
            rewards: {
                gold: [5000, 6000],
                materials: { dragonScale: 1, phoenixEmber: 1 },
                common: { woodStick: 5, rock: 3, ore: 2 }
            }
        },
        tidalTitan: {
            id: "tidalTitan",
            name: "Tidal Titan",
            typeId: "tidalTitan",
            type: "water",
            keyCost: 1,
            level: 50,
            tier: "A3",
            emoji: "🌊",
            abilities: ["tidalWave", "pressure"],
            rewards: {
                gold: [5000, 6000],
                materials: { abyssalPearl: 1, tidalGem: 1 },
                common: { herbs: 5, leather: 3, crystal: 2 }
            }
        },
        forestGuardian: {
            id: "forestGuardian",
            name: "Forest Guardian",
            typeId: "forestGuardian",
            type: "grass",
            keyCost: 2,
            level: 60,
            tier: "A4",
            emoji: "🌳",
            abilities: ["thornArmor", "regrowth"],
            rewards: {
                gold: [7000, 8000],
                materials: { ancientRoot: 1, natureEssence: 1 },
                common: { woodStick: 8, herbs: 5, crystal: 3 }
            }
        },
        stormSovereign: {
            id: "stormSovereign",
            name: "Storm Sovereign",
            typeId: "stormSovereign",
            type: "electric",
            keyCost: 2,
            level: 60,
            tier: "A4",
            emoji: "⚡",
            abilities: ["chainLightning", "staticField"],
            rewards: {
                gold: [7000, 8000],
                materials: { stormEssence: 1, stormCore: 1 },
                common: { ore: 8, thunderShard: 2, crystal: 3 }
            }
        },
        shadowMonarch: {
            id: "shadowMonarch",
            name: "Shadow Monarch",
            typeId: "shadowMonarch",
            type: "dark",
            keyCost: 3,
            level: 70,
            tier: "S1",
            emoji: "👑",
            abilities: ["shadowClone", "soulDrain"],
            rewards: {
                gold: [10000, 12000],
                materials: { shadowEssence: 1, shadowCloth: 1, abyssalStone: 1 },
                common: { darkRock: 8, shadowEssence: 2, gem: 3 }
            }
        },
        crystalEmpress: {
            id: "crystalEmpress",
            name: "Crystal Empress",
            typeId: "crystalEmpress",
            type: "ice",
            keyCost: 3,
            level: 70,
            tier: "S1",
            emoji: "❄️",
            abilities: ["crystalPrison", "prismBeam"],
            rewards: {
                gold: [10000, 12000],
                materials: { prismShard: 1, frostCrystal: 1, prismLens: 1 },
                common: { crystal: 8, frostCrystal: 2, gem: 3 }
            }
        },
        venomKing: {
            id: "venomKing",
            name: "Venom King",
            typeId: "venomKing",
            type: "poison",
            keyCost: 4,
            level: 80,
            tier: "S2",
            emoji: "☠️",
            abilities: ["toxicCloud", "venomousBite"],
            rewards: {
                gold: [15000, 20000],
                materials: { venomSac: 1, toxicFang: 1, shadowEssence: 1 },
                common: { herbs: 10, venomSac: 2, darkRock: 4 }
            }
        },
        dragonLord: {
            id: "dragonLord",
            name: "Dragon Lord",
            typeId: "dragonLord",
            type: "dragon",
            keyCost: 5,
            level: 100,
            tier: "S3",
            emoji: "🐉",
            abilities: ["dragonBreath", "ancientPower"],
            rewards: {
                gold: [25000, 35000],
                materials: { dragonScale: 2, eternalEssence: 1, voidCrystal: 1 },
                common: { dragonScale: 3, starMetal: 2, celestialDust: 1 }
            }
        }
    },

    explorationBossIds: [
        "infernoEmperor",
        "tidalTitan",
        "forestGuardian",
        "stormSovereign"
    ],

    dropBossKey() {
        // 5% chance to drop a boss key when defeating a wild pet
        if (Math.random() < 0.05) {
            Economy.inventory.bossKey = (Economy.inventory.bossKey || 0) + 1;
            UIManager.showToast("🔑 Boss Key dropped!");
            DataManager.save();
        }
    },

    getScheduledExplorationBoss() {
        if (Exploration.explorationEncounterCount % 100 !== 0) return null;

        const bossIds = this.explorationBossIds;
        const randomBossId = bossIds[Math.floor(Math.random() * bossIds.length)];
        return this.bosses[randomBossId] || null;
    },

    canFightBoss(bossId) {
        const boss = this.bosses[bossId];
        if (!boss) return false;
        return (Economy.inventory.bossKey || 0) >= boss.keyCost;
    },

    startBossFight(bossId, playerPet = PetManager.selectedPet || PetManager.pets[0]) {
        const boss = this.bosses[bossId];
        if (!boss) {
            UIManager.showToast("Boss not found!");
            return false;
        }
        if (!playerPet || playerPet.currentHP <= 0) {
            UIManager.showToast("Select a healthy pet before starting a boss fight!");
            return false;
        }
        if (!this.canFightBoss(bossId)) {
            UIManager.showToast("Not enough Boss Keys!");
            return false;
        }

        // Create boss pet
        const bossPet = PetManager.createPet(boss.typeId, boss.level, {
            tier: boss.tier,
            shiny: false
        });
        if (!bossPet) {
            console.error(`Unable to create boss pet for ${boss.name}.`);
            UIManager.showToast(`Could not start the ${boss.name} fight.`);
            return false;
        }

        Economy.inventory.bossKey -= boss.keyCost;
        DataManager.save();

        // Start battle
        BattleSystem.playerPet = { ...playerPet };
        BattleSystem.enemyPet = bossPet;
        BattleSystem.isBossBattle = true;
        BattleSystem.currentBoss = boss;
        BattleSystem.startBattle(BattleSystem.playerPet, BattleSystem.enemyPet);
        if (!BattleSystem.active) {
            Economy.inventory.bossKey += boss.keyCost;
            DataManager.save();
            return false;
        }
        UIManager.showScreen("battleScreen");

        return true;
    },

    giveBossRewards(boss) {
        // Increment boss defeat counter
        PlayerSystem.totalBossesDefeated++;

        // Check if Dragon Lord was defeated
        if (boss.id === "dragonLord") {
            PlayerSystem.dragonLordDefeated = true;
        }

        // Gold reward
        const goldReward = Math.floor(Math.random() * (boss.rewards.gold[1] - boss.rewards.gold[0] + 1)) + boss.rewards.gold[0];
        Economy.money += goldReward;

        // Boss-specific materials
        for (const [material, qty] of Object.entries(boss.rewards.materials)) {
            Economy.inventory[material] = (Economy.inventory[material] || 0) + qty;
        }

        // Common materials
        for (const [material, qty] of Object.entries(boss.rewards.common)) {
            Economy.inventory[material] = (Economy.inventory[material] || 0) + qty;
        }

        const bonusBossDrops = [
            { item: "poisonVial", bossId: "venomKing", chance: 0.2 },
            { item: "phoenixFeather", bossId: "infernoEmperor", chance: 0.05 },
            { item: "darkFragment", bossId: "venomKing", chance: 0.4 },
            { item: "ruby", chance: 0.6 },
            { item: "sapphire", chance: 0.6 },
            { item: "titaniumPlate", chance: 0.6 },
            { item: "mithrilThread", chance: 0.6 },
            { item: "goldNugget", chance: 0.6 }
        ];
        const bonusDropNames = [];
        for (const drop of bonusBossDrops) {
            if ((!drop.bossId || drop.bossId === boss.id) && Math.random() < drop.chance) {
                Economy.inventory[drop.item] = (Economy.inventory[drop.item] || 0) + 1;
                bonusDropNames.push(drop.item.replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/^./, c => c.toUpperCase()));
            }
        }

        // Check boss achievements
        AchievementSystem.checkAchievement("bossSlayer1");
        AchievementSystem.checkAchievement("bossSlayer2");
        AchievementSystem.checkAchievement("dragonSlayer");

        DataManager.save();
        const bonusRewards = bonusDropNames.length ? ` Bonus drops: ${bonusDropNames.join(", ")}!` : "";
        UIManager.showToast(`🎉 Defeated ${boss.name}! Rewards: ${goldReward}💰 + materials!${bonusRewards}`);
    },

    renderBossScreen() {
        const grid = document.getElementById("bossGrid");
        grid.innerHTML = "";
        document.getElementById("bossKeyCount").innerText = Economy.inventory.bossKey || 0;

        for (const [bossId, boss] of Object.entries(this.bosses)) {
            const canFight = this.canFightBoss(bossId);
            const card = document.createElement("div");
            card.className = `bg-white/10 rounded-2xl p-5 cursor-pointer transition-all duration-200 ${canFight ? "hover:bg-white/12 hover:-translate-y-1" : "opacity-50 cursor-not-allowed"}`;
            card.innerHTML = `
                <div class="text-5xl">${boss.emoji}</div>
                <h3>${boss.name}</h3>
                <p class="text-xs">Level: ${boss.level} | Tier: ${boss.tier}</p>
                <p class="text-xs">Type: ${boss.type.toUpperCase()}</p>
                <p class="text-xs">Key Cost: ${boss.keyCost} 🔑</p>
                ${canFight ? `<p class="text-green-400 text-xs mt-1">Ready to fight!</p>` : `<p class="text-red-400 text-xs mt-1">Need ${boss.keyCost} keys</p>`}
            `;

            if (canFight) {
                card.onclick = () => this.startBossFight(bossId);
            }

            grid.appendChild(card);
        }
    }
};

// ==================== UI MANAGER ====================
// === SCREEN MANAGEMENT ===
const UIManager = {
    craftingCategory: "all",

    init() {
        // Setup event listeners
        document.getElementById("stopBtn").addEventListener("click", () => TrainingSystem.stop());
    },

    showScreen(screenId) {
        // Hide all screens
        const screens = document.querySelectorAll('.screen');
        screens.forEach(screen => {
            screen.classList.remove('active');
            screen.classList.add('hidden');
        });

        // Apply fade-out to current screen if any
        const currentScreen = document.querySelector('.screen:not(.hidden)');
        if (currentScreen) {
            currentScreen.classList.add('screen-transition-out');
            setTimeout(() => {
                currentScreen.classList.add('hidden');
                currentScreen.classList.remove('screen-transition-out');
            }, 200);
        }

        // Apply fade-in to new screen
        setTimeout(() => {
            const newScreen = document.getElementById(screenId);
            if (newScreen) {
                newScreen.classList.remove("hidden");
                newScreen.classList.add("screen-transition");
                setTimeout(() => newScreen.classList.remove("screen-transition"), 300);
            }
        }, 200);

        // Stop auto-explore when leaving battle screen
        if (screenId !== "battleScreen") {
            Exploration.autoExplore.active = false;
            BattleSystem.autoExploreActive = false;
            BattleSystem.autoExplorePetId = null;
            const floatingBtn = document.getElementById("autoExploreFloatingStop");
            if (floatingBtn) floatingBtn.classList.add("hidden");
            const notifContainer = document.getElementById("autoExploreNotifications");
            if (notifContainer) notifContainer.classList.add("hidden");
        }

    // Reset visuals when leaving battle or exploration
        if (screenId !== "battleScreen" && screenId !== "explorationScreen") {
            this.resetBackground();
            this.clearWeather();
        }

        // Render screen-specific content
        if (screenId === "mainScreen") {
            this.renderPets();
        }
        if (screenId === "storageScreen") {
            this.renderStorage();
        }
        if (screenId === "collectionScreen") {
            this.renderCollection();
        }
        if (screenId === "shopScreen") {
            this.renderShop();
        }
        if (screenId === "inventoryScreen") {
            this.renderInventory();
        }
        if (screenId === "craftingScreen") {
            this.renderCrafting();
        }
        if (screenId === "explorationScreen") {
            this.renderExploration();
        }
        if (screenId === "bossScreen") {
            BossSystem.renderBossScreen();
        }
        this.updatePlayerLevelDisplay();

        const footer = document.getElementById("footerNav");
        if (footer) {
            footer.classList.toggle("hidden", screenId === "battleScreen");
        }
    },

    // === DISPLAY UPDATES ===
    updateCurrency() {
        document.getElementById("currencyDisplay").innerHTML = `💰 <span>${Economy.money}</span>`;
    },

    updateTeamPower() {
        const total = TeamPowerSystem.getTotalPower();
        const party = TeamPowerSystem.getPartyPower();
        document.getElementById("teamPowerDisplay").innerHTML = `⚔️ Total: <span>${total}</span>`;
        document.getElementById("partyPowerDisplay").innerHTML = `🛡️ Party: <span>${party}</span>`;
    },

    updatePlayerLevelDisplay() {
        const levelDisplay = document.getElementById("playerLevelDisplay");
        const xpBarDisplay = document.getElementById("playerXpBar");
        const xpTextDisplay = document.getElementById("playerXpText");
        const profileBtn = document.getElementById("profileBtn");
        const autoBtn = document.getElementById("autoExploreFooterBtn");
        if (levelDisplay) {
            levelDisplay.innerText = `Lv ${PlayerSystem.level}`;
        }
        if (profileBtn) {
            profileBtn.innerText = PlayerSystem.level;
        }
        if (autoBtn) {
            autoBtn.classList.toggle("hidden", PlayerSystem.level < 50);
        }
        if (xpBarDisplay) {
            const needed = xpNeeded(PlayerSystem.level);
            const xpPercent = (PlayerSystem.xp / needed) * 100;
            xpBarDisplay.style.width = xpPercent + "%";
            if (xpTextDisplay) {
                xpTextDisplay.innerText = `${PlayerSystem.xp}/${needed}`;
            }
        }
    },

    // === PROFILE MANAGEMENT ===
    toggleProfile() {
        const overlay = document.getElementById("profileOverlay");
        if (!overlay) return;
        const isHidden = overlay.classList.contains("hidden");
        if (isHidden) {
            this.updateProfileStats();
            this.updateProfileAchievements();
            this.updateProfileTitles();
            this.updateProfileCollection();
            this.showProfileTab('stats');
            overlay.classList.remove("hidden");
        } else {
            overlay.classList.add("hidden");
        }
    },

    showProfileTab(tabName) {
        // Hide all tab content
        document.querySelectorAll('.profile-tab-content').forEach(el => el.classList.add('hidden'));
        
        // Show selected tab content
        const selectedTab = document.getElementById(`profile-${tabName}`);
        if (selectedTab) {
            selectedTab.classList.remove('hidden');
        }
        
        // Update button styles
        document.querySelectorAll('.profile-tab-btn').forEach(btn => {
            if (btn.dataset.tab === tabName) {
                btn.classList.remove('bg-gray-700');
                btn.classList.add('bg-blue-600');
            } else {
                btn.classList.remove('bg-blue-600');
                btn.classList.add('bg-gray-700');
            }
        });
        if (tabName === "battles") this.updateProfileBattleHistory();
    },

    updateProfileStats() {
        const container = document.getElementById("profileStats");
        if (!container) return;

        const partyCount = PetManager.pets.length;
        const totalCount = PetManager.pets.length + PetManager.storage.length;
        const totalPower = TeamPowerSystem.getTotalPower();
        const partyPower = TeamPowerSystem.getPartyPower();
        const zonesUnlocked = PlayerSystem.unlockedZones.length;
        const achievementsUnlocked = PlayerSystem.achievements.size;
        const totalAchievements = Object.keys(AchievementSystem.achievements).length;
        const selectedTitle = TitleSystem.getSelectedTitle();
        const battleStats = PlayerSystem.battleStats;

        const stats = [
            { label: "Level", value: PlayerSystem.level, color: "" },
            { label: "XP", value: `${PlayerSystem.xp} / ${xpNeeded(PlayerSystem.level)}`, color: "" },
            { label: "Title", value: selectedTitle ? selectedTitle.name : "None", color: "text-yellow-400" },
            { label: "Party Pets", value: `${partyCount} / ${PetManager.maxPartySize}`, color: "" },
            { label: "Total Pets", value: `${totalCount} / ${PetManager.maxTotalPets}`, color: "" },
            { label: "Total Catches", value: PlayerSystem.totalCatches, color: "" },
            { label: "Total Battles", value: battleStats.totalBattles, color: "" },
            { label: "Battle Wins", value: battleStats.wins, color: "text-green-400" },
            { label: "Battle Losses", value: battleStats.losses, color: "text-red-400" },
            { label: "Win Rate", value: `${battleStats.totalBattles ? Math.round((battleStats.wins / battleStats.totalBattles) * 100) : 0}%`, color: "" },
            { label: "Best Streak", value: PlayerSystem.bestStreak, color: "" },
            { label: "Total Trainings", value: PlayerSystem.totalTrainings, color: "" },
            { label: "Total Explores", value: PlayerSystem.totalExplores, color: "" },
            { label: "Zones Unlocked", value: `${zonesUnlocked} / ${Object.keys(Exploration.zones).length}`, color: "" },
            { label: "Achievements", value: `${achievementsUnlocked} / ${totalAchievements}`, color: "text-purple-400" },
            { label: "Total Power", value: totalPower, color: "text-yellow-400" },
            { label: "Party Power", value: partyPower, color: "text-blue-400" },
        ];

        container.innerHTML = stats
            .map(s => `<div class="flex justify-between"><span>${s.label}</span><span class="${s.color} font-bold">${s.value}</span></div>`)
            .join("");
    },

    updateProfileBattleHistory() {
        const statsContainer = document.getElementById("battleHistoryStats");
        const historyContainer = document.getElementById("battleHistoryList");
        if (!statsContainer || !historyContainer) return;

        const stats = PlayerSystem.battleStats;
        const winRate = stats.totalBattles
            ? Math.round((stats.wins / stats.totalBattles) * 100)
            : 0;
        const summary = [
            { label: "Battles", value: stats.totalBattles },
            { label: "Wins", value: stats.wins },
            { label: "Losses", value: stats.losses },
            { label: "Win Rate", value: `${winRate}%` },
            { label: "Boss Wins", value: `${stats.bossWins}/${stats.bossBattles}` },
            { label: "Wild Wins", value: `${stats.wildWins}/${stats.wildBattles}` },
            { label: "Turns Played", value: stats.totalTurns }
        ];
        statsContainer.innerHTML = summary.map(item => `
            <div class="bg-white/10 rounded-lg p-3 text-center">
                <div class="text-xs opacity-70">${item.label}</div>
                <div class="text-lg font-bold">${item.value}</div>
            </div>
        `).join("");

        historyContainer.replaceChildren();
        if (PlayerSystem.battleHistory.length === 0) {
            const emptyMessage = document.createElement("p");
            emptyMessage.className = "text-center opacity-70 py-6";
            emptyMessage.textContent = "No completed battles yet. Your battle record will appear here.";
            historyContainer.appendChild(emptyMessage);
            return;
        }

        PlayerSystem.battleHistory.forEach(battle => {
            const row = document.createElement("article");
            row.className = "bg-white/10 rounded-xl p-4";
            const heading = document.createElement("div");
            heading.className = "flex flex-wrap justify-between gap-2 font-bold";
            const result = document.createElement("span");
            result.className = battle.won ? "text-green-400" : "text-red-400";
            result.textContent = battle.won ? "Victory" : "Defeat";
            const timestamp = document.createElement("time");
            timestamp.className = "text-xs opacity-70 font-normal";
            timestamp.dateTime = battle.date;
            timestamp.textContent = new Date(battle.date).toLocaleString();
            heading.append(result, timestamp);

            const matchup = document.createElement("p");
            matchup.className = "mt-2";
            const playerShiny = battle.player.shiny ? " ✨" : "";
            const opponentShiny = battle.opponent.shiny ? " ✨" : "";
            matchup.textContent = `${battle.player.name}${playerShiny} (Lv ${battle.player.level}, ${battle.player.tier}) vs ${battle.opponent.name}${opponentShiny} (Lv ${battle.opponent.level}, ${battle.opponent.tier})`;

            const details = document.createElement("p");
            details.className = "text-sm opacity-75 mt-1";
            const location = battle.zoneName
                ? ` · ${battle.zoneName}${battle.floor ? ` Floor ${battle.floor}` : ""}`
                : "";
            const bossLabel = battle.bossName ? ` · ${battle.bossName}` : "";
            details.textContent = `${battle.battleType} battle${bossLabel} · ${battle.turns} turns · HP ${battle.player.currentHP}/${battle.player.maxHP}${location}`;

            row.append(heading, matchup, details);
            historyContainer.appendChild(row);
        });
    },

    updateProfileAchievements() {
        const container = document.getElementById("profileAchievements");
        if (!container) return;

        container.innerHTML = "";
        for (const [id, achievement] of Object.entries(AchievementSystem.achievements)) {
            const isUnlocked = PlayerSystem.achievements.has(id);
            const tier = achievement.tier || "bronze";
            const tierColors = {
                bronze: "border-amber-600 bg-amber-900/30",
                silver: "border-gray-400 bg-gray-700/30",
                gold: "border-yellow-400 bg-yellow-600/30",
                platinum: "border-cyan-400 bg-cyan-700/30"
            };
            const badge = document.createElement("div");
            badge.className = `inline-block m-1 p-3 rounded-lg text-center border-2 ${isUnlocked ? tierColors[tier] : "bg-gray-700/50 border-gray-600 opacity-50"}`;
            badge.title = `${achievement.name} (${tier.charAt(0).toUpperCase() + tier.slice(1)}): ${achievement.description}${isUnlocked ? ` (+${Math.floor(achievement.reward * AchievementSystem.getTierMultiplier(tier))}💰)` : ""}`;
            badge.innerHTML = `
                <div class="text-2xl">${achievement.icon}</div>
                <div class="text-xs mt-1">${achievement.name}</div>
            `;
            container.appendChild(badge);
        }
    },

    updateProfileTitles() {
        const container = document.getElementById("profileTitles");
        if (!container) return;

        const selectedTitle = TitleSystem.getSelectedTitle();
        const unlockedTitles = TitleSystem.getUnlockedTitles();
        
        container.innerHTML = "";
        
        const noneBtn = document.createElement("button");
        noneBtn.className = `m-1 p-3 rounded-lg border-2 w-full text-left ${!selectedTitle ? "bg-yellow-600/50 border-yellow-400" : "bg-gray-700/50 border-gray-600"}`;
        noneBtn.innerHTML = `<div class="font-bold">None</div><div class="text-xs opacity-70">No title selected</div>`;
        noneBtn.onclick = () => {
            TitleSystem.selectTitle(null);
            this.updateProfileTitles();
            this.updateProfileStats();
        };
        container.appendChild(noneBtn);

        unlockedTitles.forEach(title => {
            const btn = document.createElement("button");
            const isSelected = selectedTitle && selectedTitle.id === title.id;
            btn.className = `m-1 p-3 rounded-lg border-2 w-full text-left ${isSelected ? "bg-yellow-600/50 border-yellow-400" : "bg-gray-700/50 border-gray-600"}`;
            btn.innerHTML = `
                <div class="font-bold">${title.icon || "🏷️"} ${title.name}</div>
                <div class="text-xs opacity-70">${title.description}</div>
            `;
            btn.onclick = () => {
                TitleSystem.selectTitle(title.id);
                this.updateProfileTitles();
                this.updateProfileStats();
            };
            container.appendChild(btn);
        });
    },

    updateProfileCollection() {
        const container = document.getElementById("profileCollection");
        if (!container) return;

        // Get all unique pet types owned
        const ownedTypes = new Set();
        PetManager.pets.forEach(pet => ownedTypes.add(pet.typeId));
        PetManager.storage.forEach(pet => ownedTypes.add(pet.typeId));
        
        const totalTypes = Object.keys(PetTypes).length;
        const ownedCount = ownedTypes.size;
        const percentage = Math.round((ownedCount / totalTypes) * 100);

        container.innerHTML = `
            <div class="bg-white/10 rounded-xl p-4 mb-4">
                <div class="text-2xl font-bold">${ownedCount} / ${totalTypes}</div>
                <div class="text-sm opacity-70">Pets Collected (${percentage}%)</div>
                <div class="w-full h-3 bg-gray-800 rounded-full overflow-hidden mt-2">
                    <div class="h-full bg-gradient-to-r from-green-400 to-blue-400 transition-all duration-300" style="width: ${percentage}%"></div>
                </div>
            </div>
            <div class="grid grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2">
                ${Object.entries(PetTypes).map(([typeId, template]) => {
                    const owned = ownedTypes.has(typeId);
                    return `
                        <div class="p-2 rounded-lg text-center border-2 ${owned ? "bg-green-900/30 border-green-600" : "bg-gray-700/50 border-gray-600 opacity-50"}" title="${template.name} - ${template.type}">
                            <div class="text-xl">${template.emoji}</div>
                            <div class="text-xs mt-1">${owned ? "✓" : "?"}</div>
                        </div>
                    `;
                }).join("")}
            </div>
        `;
    },

    // === PET RENDERING ===
    // Starter Screen
    renderStarterSelection() {
        const grid = document.getElementById("starterGrid");
        grid.innerHTML = "";
        
        Starters.forEach(typeId => {
            const template = PetTypes[typeId];
            const card = document.createElement("div");
            card.className = "bg-white/10 rounded-2xl p-5 cursor-pointer transition-all duration-200 border-2 border-transparent hover:bg-white/12 hover:-translate-y-1";
            card.innerHTML = `
                <div class="text-5xl">${template.emoji}</div>
                <h3>${template.name}</h3>
                <span class="inline-block px-2.5 py-1 rounded-full text-xs m-0.5 ${this.getTypeColorClass(template.type)}">${template.type.toUpperCase()}</span>
                <p class="text-xs mt-2.5">${template.passive}</p>
            `;
            card.onclick = () => Game.selectStarter(typeId);
            grid.appendChild(card);
        });
    },

    // Pet Search/Filter Functions
    filterPets() {
        const searchInput = document.getElementById("petSearchInput");
        if (!searchInput) return;
        const searchTerm = searchInput.value.toLowerCase();
        this.renderPets(searchTerm);
    },

    filterStorage() {
        const searchInput = document.getElementById("storageSearchInput");
        if (!searchInput) return;
        const searchTerm = searchInput.value.toLowerCase();
        this.renderStorage(searchTerm);
    },

    // === VISUAL EFFECTS ===
    // Dynamic Backgrounds
    setZoneBackground(zoneId) {
        document.body.className = "";
        if (zoneId) {
            document.body.classList.add(`zone-${zoneId}`);
        }
    },

    resetBackground() {
        document.body.className = "";
    },

    // Screen Shake Effect
    triggerScreenShake() {
        document.body.classList.add("screen-shake");
        setTimeout(() => {
            document.body.classList.remove("screen-shake");
        }, 500);
    },

    // Victory/Defeat Cinematics
    triggerVictoryCinematic() {
        const battleScreen = document.getElementById("battleScreen");
        if (battleScreen) {
            battleScreen.classList.add("victory-cinematic");
            setTimeout(() => {
                battleScreen.classList.remove("victory-cinematic");
            }, 6000);
        }
    },

    triggerDefeatCinematic() {
        const battleScreen = document.getElementById("battleScreen");
        if (battleScreen) {
            battleScreen.classList.add("defeat-cinematic");
            setTimeout(() => {
                battleScreen.classList.remove("defeat-cinematic");
            }, 1500);
        }
    },

    // Weather Effects
    weatherInterval: null,

    setWeather(weatherType) {
        this.clearWeather();
        const container = document.getElementById("weatherContainer");
        if (!container) return;

        container.classList.remove("hidden");

        if (weatherType === "rain") {
            this.createRain(container);
        } else if (weatherType === "snow") {
            this.createSnow(container);
        } else if (weatherType === "fog") {
            this.createFog(container);
        }
    },

    clearWeather() {
        const container = document.getElementById("weatherContainer");
        if (container) {
            container.innerHTML = "";
            container.classList.add("hidden");
        }
        if (this.weatherInterval) {
            clearInterval(this.weatherInterval);
            this.weatherInterval = null;
        }
    },

    createRain(container) {
        const createDrop = () => {
            const drop = document.createElement("div");
            drop.className = "rain-drop";
            drop.style.left = Math.random() * 100 + "%";
            drop.style.animationDuration = (Math.random() * 0.5 + 0.5) + "s";
            container.appendChild(drop);
            setTimeout(() => drop.remove(), 1000);
        };

        this.weatherInterval = setInterval(createDrop, 50);
    },

    createSnow(container) {
        const createFlake = () => {
            const flake = document.createElement("div");
            flake.className = "snow-flake";
            flake.style.left = Math.random() * 100 + "%";
            flake.style.animationDuration = (Math.random() * 3 + 2) + "s";
            flake.style.width = (Math.random() * 6 + 4) + "px";
            flake.style.height = flake.style.width;
            container.appendChild(flake);
            setTimeout(() => flake.remove(), 5000);
        };

        this.weatherInterval = setInterval(createFlake, 200);
    },

    createFog(container) {
        const createLayer = () => {
            const layer = document.createElement("div");
            layer.className = "fog-layer";
            layer.style.top = Math.random() * 100 + "%";
            layer.style.animationDuration = (Math.random() * 10 + 10) + "s";
            container.appendChild(layer);
            setTimeout(() => layer.remove(), 20000);
        };

        for (let i = 0; i < 3; i++) {
            createLayer();
        }
        this.weatherInterval = setInterval(createLayer, 5000);
    },

    // === PARTY PRESETS ===
    openPresetOverlay() {
        this.renderPresets();
        document.getElementById("presetOverlay").classList.remove("hidden");
    },

    closePresetOverlay() {
        document.getElementById("presetOverlay").classList.add("hidden");
    },

    savePreset() {
        const nameInput = document.getElementById("presetNameInput");
        const name = nameInput.value.trim();

        if (!name) {
            this.showToast("Please enter a preset name!");
            return;
        }

        if (PetManager.pets.length === 0) {
            this.showToast("No pets in party to save!");
            return;
        }

        const preset = {
            name: name,
            petIds: PetManager.pets.map(p => p.id),
            timestamp: Date.now()
        };

        PlayerSystem.partyPresets[name] = preset;
        DataManager.save();
        nameInput.value = "";
        this.renderPresets();
        this.showToast(`Preset "${name}" saved!`);
    },

    loadPreset(name) {
        const preset = PlayerSystem.partyPresets[name];
        if (!preset) {
            this.showToast("Preset not found!");
            return;
        }

        // Move current party to storage
        PetManager.pets.forEach(pet => {
            if (PetManager.storage.length < PetManager.maxTotalPets) {
                PetManager.storage.push(pet);
            }
        });

        // Load preset pets from storage
        PetManager.pets = [];
        preset.petIds.forEach(petId => {
            const pet = PetManager.storage.find(p => String(p.id) === String(petId));
            if (pet) {
                PetManager.pets.push(pet);
                PetManager.storage = PetManager.storage.filter(p => String(p.id) !== String(petId));
            }
        });

        DataManager.save();
        this.renderPresets();
        this.renderPets();
        this.updateTeamPower();
        this.showToast(`Preset "${name}" loaded!`);
    },

    deletePreset(name) {
        if (confirm(`Delete preset "${name}"?`)) {
            delete PlayerSystem.partyPresets[name];
            DataManager.save();
            this.renderPresets();
            this.showToast(`Preset "${name}" deleted!`);
        }
    },

    renderPresets() {
        const list = document.getElementById("presetList");
        list.innerHTML = "";

        const presetNames = Object.keys(PlayerSystem.partyPresets);

        if (presetNames.length === 0) {
            list.innerHTML = "<p>No saved presets yet.</p>";
            return;
        }

        presetNames.forEach(name => {
            const preset = PlayerSystem.partyPresets[name];
            const card = document.createElement("div");
            card.className = "bg-white/10 rounded-xl p-4 text-center";

            const petCount = preset.petIds.length;
            const date = new Date(preset.timestamp).toLocaleDateString();

            card.innerHTML = `
                <h3>${name}</h3>
                <p class="text-sm opacity-80">${petCount} pets</p>
                <p class="text-xs opacity-60">Saved: ${date}</p>
                <div class="mt-2">
                    <button onclick="UIManager.loadPreset('${name}')" class="border-none rounded-xl px-3 py-1.5 cursor-pointer text-white bg-green-700 text-xs">Load</button>
                    <button onclick="UIManager.deletePreset('${name}')" class="border-none rounded-xl px-3 py-1.5 cursor-pointer text-white bg-red-500 text-xs">Delete</button>
                </div>
            `;
            list.appendChild(card);
        });
    },

    // === DAILY QUESTS ===
    openQuestOverlay() {
        this.renderQuests();
        document.getElementById("questOverlay").classList.remove("hidden");
    },

    closeQuestOverlay() {
        document.getElementById("questOverlay").classList.add("hidden");
    },

    renderQuests() {
        const list = document.getElementById("questList");
        list.innerHTML = "";

        if (PlayerSystem.dailyQuests.length === 0) {
            list.innerHTML = "<p>No quests available today.</p>";
            return;
        }

        PlayerSystem.dailyQuests.forEach(quest => {
            const card = document.createElement("div");
            card.className = `bg-white/10 rounded-xl p-4 ${quest.completed ? "opacity-50" : ""}`;

            const questCount = quest.count || 1;
            const rewardGold = typeof quest.reward === "number" ? quest.reward : quest.reward?.gold || 0;
            const rewardMaterial = quest.rewardMaterial || quest.reward?.material;
            const rewardQty = quest.rewardQty || quest.reward?.qty || 0;
            const rewardTitle = quest.rewardTitle ? TitleSystem.titles[quest.rewardTitle]?.name : null;
            const rewardDetails = [
                `${rewardGold}💰`,
                rewardMaterial && rewardQty > 0
                    ? `${rewardQty}x ${rewardMaterial.replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/^./, c => c.toUpperCase())}`
                    : null,
                rewardTitle ? `Title: ${rewardTitle}` : null
            ].filter(Boolean).join(" + ");
            const progressPercent = Math.min(100, (quest.progress / questCount) * 100);
            const completedText = quest.completed ? '<p class="text-green-400">✓ Complete</p>' : '';

            card.innerHTML = `
                <div class="flex justify-between items-center">
                    <div>
                        <h3 class="${quest.completed ? "line-through" : ""}">${quest.description}</h3>
                        <p class="text-sm opacity-70">Reward: ${rewardDetails}</p>
                    </div>
                    <div class="text-right">
                        <p class="font-bold">${quest.progress}/${questCount}</p>
                        ${completedText}
                    </div>
                </div>
                <div class="w-full h-2 bg-gray-800 rounded-full mt-2">
                    <div class="h-full bg-green-500 rounded-full transition-all" style="width: ${progressPercent}%"></div>
                </div>
            `;
            list.appendChild(card);
        });
    },

    // === PET COMPARISON ===
    comparePet1Id: null,
    comparePet2Id: null,

    openCompareOverlay() {
        this.comparePet1Id = null;
        this.comparePet2Id = null;
        const pet1El = document.getElementById("comparePet1");
        const pet2El = document.getElementById("comparePet2");
        const overlay = document.getElementById("compareOverlay");
        const comparisonSection = document.getElementById("comparisonSection");
        const allPets = [...PetManager.pets, ...PetManager.storage];

        [1, 2].forEach(slot => {
            const selector = document.getElementById(`comparePetSelect${slot}`);
            if (!selector) return;

            selector.innerHTML = "";
            const placeholder = document.createElement("option");
            placeholder.value = "";
            placeholder.textContent = allPets.length ? "Select a pet" : "No pets available";
            selector.appendChild(placeholder);

            allPets.forEach(pet => {
                const template = PetTypes[pet.typeId];
                const option = document.createElement("option");
                option.value = pet.id;
                option.textContent = `${template?.emoji || "🐾"} ${PetManager.getEvolution(pet)} (Lv ${pet.level}, ${pet.tier || "?"})${pet.shiny ? " - Shiny" : ""}`;
                selector.appendChild(option);
            });
        });

        const emptyMessage = allPets.length ? "Select a pet above to compare" : "No pets available to compare.";
        if (pet1El) pet1El.textContent = emptyMessage;
        if (pet2El) pet2El.textContent = emptyMessage;
        if (comparisonSection) comparisonSection.classList.add("hidden");
        if (overlay) overlay.classList.remove("hidden");
    },

    closeCompareOverlay() {
        const overlay = document.getElementById("compareOverlay");
        if (overlay) overlay.classList.add("hidden");
    },

    selectComparePet(petId, slot) {
        const allPets = [...PetManager.pets, ...PetManager.storage];
        const pet = allPets.find(p => String(p.id) === String(petId));

        if (!pet || (slot !== 1 && slot !== 2)) return;

        if (slot === 1) {
            this.comparePet1Id = petId;
        } else {
            this.comparePet2Id = petId;
        }

        this.renderComparePet(pet, slot);
        const selector = document.getElementById(`comparePetSelect${slot}`);
        if (selector) selector.value = pet.id;

        if (this.comparePet1Id && this.comparePet2Id) {
            this.showComparison();
        } else {
            document.getElementById("comparisonSection")?.classList.add("hidden");
        }
    },

    handleCompareSelection(slot, petId) {
        if (!petId) {
            if (slot === 1) this.comparePet1Id = null;
            else if (slot === 2) this.comparePet2Id = null;
            else return;

            const petEl = document.getElementById(slot === 1 ? "comparePet1" : "comparePet2");
            if (petEl) petEl.textContent = "Select a pet to compare";
            document.getElementById("comparisonSection")?.classList.add("hidden");
            return;
        }

        this.selectComparePet(petId, slot);
    },

    renderComparePet(pet, slot) {
        const container = document.getElementById(slot === 1 ? "comparePet1" : "comparePet2");
        const template = PetTypes[pet.typeId];
        if (!container) return;
        if (!template) {
            container.textContent = "Pet data is unavailable.";
            return;
        }

        const evolution = PetManager.getEvolution(pet);
        const maxHP = PetManager.calculateMaxHP(template, pet.level, pet);
        const stats = PetManager.calculateStats(template, pet.level, pet);

        container.innerHTML = `
            <div class="text-4xl mb-2">${template.emoji}</div>
            <h4>${evolution}</h4>
            <p class="text-sm opacity-80">Level ${pet.level} ${pet.tier}</p>
            <p class="text-sm opacity-80">${template.type.toUpperCase()}</p>
            ${pet.shiny ? '<p class="text-yellow-300 text-sm font-bold">Shiny</p>' : ""}
            <div class="mt-4 space-y-1 text-sm">
                <div class="flex justify-between"><span>HP:</span><span>${maxHP}</span></div>
                <div class="flex justify-between"><span>ATK:</span><span>${stats.attack}</span></div>
                <div class="flex justify-between"><span>DEF:</span><span>${stats.defense}</span></div>
                <div class="flex justify-between"><span>SPD:</span><span>${stats.speed}</span></div>
                <div class="flex justify-between"><span>SPC:</span><span>${stats.special}</span></div>
            </div>
        `;
    },

    showComparison() {
        const pet1 = [...PetManager.pets, ...PetManager.storage].find(p => String(p.id) === String(this.comparePet1Id));
        const pet2 = [...PetManager.pets, ...PetManager.storage].find(p => String(p.id) === String(this.comparePet2Id));

        if (!pet1 || !pet2) return;

        const template1 = PetTypes[pet1.typeId];
        const template2 = PetTypes[pet2.typeId];
        if (!template1 || !template2) return;

        const maxHP1 = PetManager.calculateMaxHP(template1, pet1.level, pet1);
        const maxHP2 = PetManager.calculateMaxHP(template2, pet2.level, pet2);
        const stats1 = PetManager.calculateStats(template1, pet1.level, pet1);
        const stats2 = PetManager.calculateStats(template2, pet2.level, pet2);

        const stats = [
            { name: "HP", val1: maxHP1, val2: maxHP2 },
            { name: "ATK", val1: stats1.attack, val2: stats2.attack },
            { name: "DEF", val1: stats1.defense, val2: stats2.defense },
            { name: "SPD", val1: stats1.speed, val2: stats2.speed },
            { name: "SPC", val1: stats1.special, val2: stats2.special },
        ];

        const comparisonHTML = stats.map(stat => {
            const diff = stat.val2 - stat.val1;
            const diffClass = diff > 0 ? "text-green-400" : diff < 0 ? "text-red-400" : "text-gray-400";
            const diffText = diff !== 0 ? `(${diff > 0 ? "+" : ""}${diff})` : "";
            return `<div class="flex justify-between items-center text-sm">
                <span>${stat.name}:</span>
                <span class="w-1/4 text-center">${stat.val1}</span>
                <span class="${diffClass}">${diffText}</span>
                <span class="w-1/4 text-center">${stat.val2}</span>
            </div>`;
        }).join("");

        const comparisonSection = document.getElementById("comparisonSection");
        const comparisonStats = document.getElementById("comparisonStats");
        if (comparisonSection && comparisonStats) {
            const pet1Name = `${PetManager.getEvolution(pet1)} (Lv ${pet1.level})`;
            const pet2Name = `${PetManager.getEvolution(pet2)} (Lv ${pet2.level})`;
            comparisonStats.innerHTML = `
                <div class="flex justify-between items-center text-xs opacity-75 mb-2">
                    <span></span>
                    <span class="w-1/4 text-center">${pet1Name}</span>
                    <span></span>
                    <span class="w-1/4 text-center">${pet2Name}</span>
                </div>
                ${comparisonHTML}
            `;
            comparisonSection.classList.remove("hidden");
        }
    },

    // === SAVE DATA MANAGEMENT ===
    exportSave() {
        const saveData = localStorage.getItem("petSimulator");
        if (!saveData) {
            this.showToast("No save data to export!");
            return;
        }

        const blob = new Blob([saveData], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `pet_simulator_save_${new Date().toISOString().slice(0, 10)}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        this.showToast("Save data exported successfully!");
    },

    importSave() {
        const input = document.createElement("input");
        input.type = "file";
        input.accept = ".json";

        input.onchange = (e) => {
            const file = e.target.files[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = (event) => {
                try {
                    const saveData = JSON.parse(event.target.result);

                    if (!saveData.pets || !saveData.money) {
                        this.showToast("Invalid save file format!");
                        return;
                    }

                    if (confirm("This will overwrite your current save. Are you sure?")) {
                        localStorage.setItem("petSimulator", JSON.stringify(saveData));
                        location.reload();
                    }
                } catch (error) {
                    this.showToast("Failed to parse save file!");
                    console.error("Import error:", error);
                }
            };
            reader.readAsText(file);
        };

        input.click();
    },

    // === UTILITY FUNCTIONS ===
    getTypeColorClass(type) {
        const colors = {
            fire: "bg-red-400",
            water: "bg-blue-400",
            grass: "bg-green-400",
            electric: "bg-yellow-400 text-gray-900",
            psychic: "bg-purple-400",
            ice: "bg-sky-400",
            dragon: "bg-violet-400",
            dark: "bg-gray-600",
            fairy: "bg-pink-400",
            poison: "bg-fuchsia-700",
            normal: "bg-gray-400 text-gray-900"
        };
        return colors[type] || "bg-gray-400 text-gray-900";
    },

    getTierColorClass(tier) {
        const rank = tier.charAt(0);
        const colors = {
            D: "bg-gray-500",
            C: "bg-green-500",
            B: "bg-blue-500",
            A: "bg-purple-500",
            S: "bg-yellow-400 text-gray-900"
        };
        return colors[rank] || "bg-gray-500";
    },

    toRoman(num) {
        const roman = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X",
            "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX"];
        return roman[num] || `[${num}]`;
    },

    // === SCREEN RENDERING ===
    // Main Screen
    renderPets(searchTerm = "") {
        const list = document.getElementById("petList");
        list.innerHTML = "";

        document.getElementById("partyCount").innerText = PetManager.pets.length;
        document.getElementById("maxPartySize").innerText = PetManager.maxPartySize;

        const filteredPets = PetManager.pets.filter(pet => {
            if (!searchTerm) return true;
            const template = PetTypes[pet.typeId];
            const evolution = PetManager.getEvolution(pet);
            const searchLower = searchTerm.toLowerCase();
            return template.name.toLowerCase().includes(searchLower) ||
                   template.type.toLowerCase().includes(searchLower) ||
                   evolution.toLowerCase().includes(searchLower);
        });

        filteredPets.forEach(pet => {
            const template = PetTypes[pet.typeId];
            const evolution = PetManager.getEvolution(pet);
            const maxHP = PetManager.calculateMaxHP(template, pet.level, pet);
            const hpPercent = (pet.currentHP / maxHP) * 100;
            const xpNeeded = PetManager.xpNeeded(pet.level);
            const xpPercent = (pet.xp / xpNeeded) * 100;
            
            const prestigeSuffix = pet.prestigeLevel > 0 ? (pet.prestigeLevel >= 10 ? ` [P${pet.prestigeLevel}]` : ` ${this.toRoman(pet.prestigeLevel)}`) : "";
            const prestigeBorder = pet.prestigeLevel > 0 ? (pet.prestigeLevel === 1 ? "border-2 border-yellow-400 shadow-[0_0_10px_rgba(250,204,21,0.5)]" : "border-2 border-yellow-300 shadow-[0_0_15px_rgba(250,204,21,0.7)]") : "";
            const shinySuffix = pet.shiny ? " ✨" : "";
            const shinyBorder = pet.shiny ? "border-2 border-yellow-300 shadow-[0_0_15px_rgba(250,204,21,0.7)]" : "";
            const tierBadge = `<span class="inline-block px-2.5 py-1 rounded-full text-xs m-0.5 ${this.getTierColorClass(pet.tier)}">${pet.tier}</span>`;
            const tierBorder = pet.tier.startsWith("S") ? "border-2 border-yellow-300 shadow-[0_0_15px_rgba(250,204,21,0.7)]" :
                               pet.tier.startsWith("A") ? "border-2 border-purple-400" :
                               pet.tier.startsWith("B") ? "border-2 border-blue-400" :
                               pet.tier.startsWith("C") ? "border-2 border-green-400" :
                               "border-2 border-gray-500";
            
            const card = document.createElement("div");
            card.className = `w-[280px] bg-white/10 rounded-2xl p-3.5 mx-2 my-2 ${prestigeBorder} ${shinyBorder} ${tierBorder}`;
            card.innerHTML = `
                <h3>${template.emoji} ${evolution}${shinySuffix}${prestigeSuffix}</h3>
                ${tierBadge}
                <span class="inline-block px-2.5 py-1 rounded-full text-xs m-0.5 ${this.getTypeColorClass(template.type)}">${template.type.toUpperCase()}</span>
                ${pet.prestigeLevel > 0 ? `<div class="text-purple-300 text-sm font-bold">⭐ Prestige ${pet.prestigeLevel}</div>` : ""}
                ${pet.shiny ? `<div class="text-yellow-300 text-sm font-bold">✨ Shiny</div>` : ""}
                ${pet.equipmentSlots ? `
                    ${pet.equipmentSlots.weapon ? `<div class="text-green-300 text-sm font-bold">⚔️ ${EquipmentSystem.equipment[pet.equipmentSlots.weapon]?.name || "Unknown"}</div>` : ""}
                    ${pet.equipmentSlots.armor ? `<div class="text-green-300 text-sm font-bold">🛡️ ${EquipmentSystem.equipment[pet.equipmentSlots.armor]?.name || "Unknown"}</div>` : ""}
                    ${pet.equipmentSlots.ring ? `<div class="text-green-300 text-sm font-bold">💍 ${EquipmentSystem.equipment[pet.equipmentSlots.ring]?.name || "Unknown"}</div>` : ""}
                ` : ""}
                <div class="opacity-90 text-sm">Tier: ${pet.tier} (+${pet.tierBonus} all stats)</div>
                <div class="opacity-90 text-sm">Level ${pet.level}</div>
                
                <div class="w-full h-5 bg-gray-800 rounded-full overflow-hidden">
                    <div class="h-full bg-gradient-to-r from-red-400 to-red-500 transition-all duration-300" style="width: ${hpPercent}%"></div>
                </div>
                <div class="opacity-90 text-sm">HP ${pet.currentHP}/${maxHP}</div>
                
                <div class="w-full h-4.5 bg-gray-800 rounded-full overflow-hidden">
                    <div class="h-full bg-gradient-to-r from-green-400 to-blue-400 transition-all duration-300" style="width: ${xpPercent}%"></div>
                </div>
                <div class="opacity-90 text-sm">XP ${pet.xp}/${xpNeeded}</div>
                
                <button onclick="UIManager.selectPet('${pet.id}')" class="border-none rounded-xl px-4 py-2.5 cursor-pointer text-white bg-blue-800 m-1 transition-all duration-150 text-sm hover:-translate-y-0.5">Select</button>
                <button onclick="UIManager.sellPet('${pet.id}')" class="border-none rounded-xl px-4 py-2.5 cursor-pointer text-white bg-blue-800 m-1 transition-all duration-150 text-sm hover:-translate-y-0.5">Sell (${pet.level * 25 + (pet.prestigeLevel || 0) * 1000 + (pet.shiny ? 5000 : 0) + TierSystem.getTierSellValue(pet.tier)}💰)</button>
            `;
            list.appendChild(card);
        });
        this.updateTeamPower();
    },

    // === PET MANAGEMENT ===
    selectPet(id) {
        PetManager.selectPet(id);
        this.updatePetScreen();
        this.showScreen("petScreen");
    },

    sellPet(id) {
        const pet = PetManager.pets.find(p => String(p.id) === String(id)) ||
                    PetManager.storage.find(p => String(p.id) === String(id));
        if (!pet) return;
        const sellValue = pet.level * 25 + (pet.prestigeLevel || 0) * 1000 + (pet.shiny ? 5000 : 0) + TierSystem.getTierSellValue(pet.tier);
        if (confirm(`Sell ${PetTypes[pet.typeId].name} for ${sellValue} gold?`)) {
            Economy.sellPet(pet);
            DataManager.save();
            this.renderPets();
            this.renderStorage();
            this.updateCurrency();
            this.updateTeamPower();
        }
    },

    // Pet Detail Screen
    updatePetScreen() {
        const pet = PetManager.selectedPet;
        if (!pet) return;
        
        const template = PetTypes[pet.typeId];
        const evolution = PetManager.getEvolution(pet);
        const maxHP = PetManager.calculateMaxHP(template, pet.level, pet);
        const xpNeeded = PetManager.xpNeeded(pet.level);
        
        document.getElementById("petTitle").innerText = template.name;
        document.getElementById("petEvolution").innerText = `${template.emoji} ${evolution}${pet.prestigeLevel > 0 ? ` ${this.toRoman(pet.prestigeLevel)}` : ""}${pet.shiny ? " ✨" : ""}`;
        document.getElementById("petLevel").innerText = `Level ${pet.level}`;
        document.getElementById("petXP").innerText = `XP ${pet.xp}/${xpNeeded}`;
        document.getElementById("petXPFill").style.width = (pet.xp / xpNeeded) * 100 + "%";
        
        const abilities = template.abilities || (template.ability ? [template.ability] : []);
        const abilitiesHtml = abilities.length ? `
            <div class="opacity-90 text-xs mt-2">abilities:</div>
            ${abilities.map(a => `<div class="opacity-90 text-xs">✨ ${a.name} (${a.type})${a.cooldown ? ` - CD ${a.cooldown}` : ""}: ${a.description || ""}</div>`).join("")}
        ` : "";

        document.getElementById("petStats").innerHTML = `
            <span class="inline-block px-2.5 py-1 rounded-full text-xs m-0.5 ${this.getTypeColorClass(template.type)}">${template.type.toUpperCase()}</span>
            <span class="inline-block px-2.5 py-1 rounded-full text-xs m-0.5 ${this.getTierColorClass(pet.tier)}">${pet.tier}</span>
            <br><br>
            ${pet.prestigeLevel > 0 ? `<div class="text-purple-300 font-bold">⭐ Prestige ${pet.prestigeLevel}</div><div class="text-purple-300 text-xs">+${pet.bonusStats.hp} HP | +${pet.bonusStats.attack} ATK | +${pet.bonusStats.defense} DEF | +${pet.bonusStats.speed} SPD | +${pet.bonusStats.special} SPC</div><br>` : ""}
            ${pet.shiny ? `<div class="text-yellow-300 font-bold">✨ Shiny</div><div class="text-yellow-300 text-xs">+${pet.shinyBonus.hp} HP | +${pet.shinyBonus.attack} ATK | +${pet.shinyBonus.defense} DEF | +${pet.shinyBonus.speed} SPD | +${pet.shinyBonus.special} SPC</div><br>` : ""}
            <div class="opacity-90 text-sm">Tier Bonus: +${pet.tierBonus || 0}%</div>
            ${pet.equipmentSlots && (pet.equipmentSlots.weapon || pet.equipmentSlots.armor || pet.equipmentSlots.ring) ? `<div class="opacity-90 text-sm mt-2">Equipment:</div>` : ""}
            ${pet.equipmentSlots ? `
                ${pet.equipmentSlots.weapon ? `<div class="opacity-90 text-sm">⚔️ ${EquipmentSystem.equipment[pet.equipmentSlots.weapon]?.name || "Unknown"} <button onclick="UIManager.unequipPetSlot('weapon')" class="text-red-400 text-xs ml-2">[Unequip]</button></div>` : ""}
                ${pet.equipmentSlots.armor ? `<div class="opacity-90 text-sm">🛡️ ${EquipmentSystem.equipment[pet.equipmentSlots.armor]?.name || "Unknown"} <button onclick="UIManager.unequipPetSlot('armor')" class="text-red-400 text-xs ml-2">[Unequip]</button></div>` : ""}
                ${pet.equipmentSlots.ring ? `<div class="opacity-90 text-sm">💍 ${EquipmentSystem.equipment[pet.equipmentSlots.ring]?.name || "Unknown"} <button onclick="UIManager.unequipPetSlot('ring')" class="text-red-400 text-xs ml-2">[Unequip]</button></div>` : ""}
            ` : ""}
            <div class="opacity-90 text-sm mt-2">HP: ${pet.currentHP}/${maxHP}</div>
            <div class="opacity-90 text-sm">Attack: ${pet.stats.attack}</div>
            <div class="opacity-90 text-sm">Defense: ${pet.stats.defense}</div>
            <div class="opacity-90 text-sm">Speed: ${pet.stats.speed}</div>
            <div class="opacity-90 text-sm">Special: ${pet.stats.special}</div>
            <br>
            <div class="opacity-90 text-xs">passive: ${template.passive}</div>
            ${abilitiesHtml}
        `;
        
        const hasSameRaceAlive = PetManager.pets.some(p => String(p.id) !== String(pet.id) && p.typeId === pet.typeId && p.currentHP > 0) ||
                                 PetManager.storage.some(p => p.typeId === pet.typeId && p.currentHP > 0);
        const prestigeBtn = document.getElementById("prestigeBtn");
        if (prestigeBtn) {
            prestigeBtn.style.display = (hasSameRaceAlive) ? "inline-block" : "none";
        }
        
        const upgradeBtn = document.getElementById("upgradeTierBtn");
        if (upgradeBtn) {
            const nextTier = TierSystem.getNextTier(pet.tier);
            const cost = TierSystem.getUpgradeCost(pet.tier);
            const stones = TierSystem.getUpgradeStones(pet.tier);
            upgradeBtn.style.display = (pet.tier !== "S5") ? "inline-block" : "none";
            upgradeBtn.innerText = pet.tier !== "S5" ? `⬆ Upgrade Tier (${cost}💰 + ${stones} stones)` : "Max Tier";
            upgradeBtn.onclick = () => this.upgradeTier(pet.id);
        }
        
        const equipBtn = document.getElementById("equipBtn");
        if (equipBtn) {
            const hasEquipmentInInventory = Object.keys(EquipmentSystem.equipment).some(equipId => (Economy.inventory[equipId] || 0) > 0);
            equipBtn.style.display = hasEquipmentInInventory ? "inline-block" : "none";
        }
        const unequipBtn = document.getElementById("unequipBtn");
        if (unequipBtn) {
            const hasEquipment = pet.equipmentSlots && (pet.equipmentSlots.weapon || pet.equipmentSlots.armor || pet.equipmentSlots.ring);
            unequipBtn.style.display = hasEquipment ? "inline-block" : "none";
        }
        
        const canTrain = TrainingSystem.canTrain(pet);
        const cooldown = TrainingSystem.getCooldownRemaining(pet);
        const trainBtn = document.getElementById("trainBtn");
        trainBtn.disabled = !canTrain;
        trainBtn.innerText = canTrain ? "🎯 Train" : `⏳ ${cooldown}s`;
        
const useXPOrb = document.getElementById("useXPOrb");
if (useXPOrb) {
useXPOrb.style.display = (Economy.inventory.xpOrb > 0) ? "inline-block" : "none";
}
const useRareXpOrb = document.getElementById("useRareXpOrb");
if (useRareXpOrb) {
useRareXpOrb.style.display = (Economy.inventory.rareXpOrb > 0) ? "inline-block" : "none";
}
        const usePrecision = document.getElementById("usePrecision");
        if (usePrecision) {
            usePrecision.style.display = (Economy.inventory.precisionGuide > 0) ? "inline-block" : "none";
        }
        const useFocusIncense = document.getElementById("useFocusIncense");
        if (useFocusIncense) {
            useFocusIncense.style.display = (Economy.inventory.focusIncense > 0) ? "inline-block" : "none";
        }
        
        this.updateTeamPower();
    },
    
    upgradeTier(petId) {
        const validation = TierSystem.canUpgradeTier(petId);
        if (!validation.valid) {
            alert(validation.reason);
            return;
        }
        
        if (!confirm(`Upgrade to ${validation.nextTier}?\nCost: ${validation.cost} gold + ${validation.stones} Tier Stones`)) {
            return;
        }
        
        const result = TierSystem.upgradeTier(petId);
        if (result.success) {
            DataManager.save();
            this.updatePetScreen();
            this.renderPets();
            this.updateTeamPower();
            this.showToast(`✨ Upgraded to ${result.nextTier}!`);
        }
    },

    // === TRAINING ===
    // Training Screen
    openTraining() {
        TrainingSystem.startTraining();
        this.showScreen("trainingScreen");
    },

    updateTrainingScreen(resultText = "") {
        document.getElementById("sessionXP").innerText = `Session XP: ${TrainingSystem.sessionXP}`;
        document.getElementById("misses").innerText = `Misses: ${TrainingSystem.missCount}/${TrainingSystem.maxMisses}`;
        if (resultText) {
            document.getElementById("trainResult").innerText = resultText;
        }
    },

    // === EXPLORATION ===
    // Exploration Screen
    renderExploration() {
        Exploration.cooldowns = {};
        const grid = document.getElementById("zoneGrid");
        grid.innerHTML = "";
        
        for (const [zoneId, zone] of Object.entries(Exploration.zones)) {
            const cooldown = Exploration.getCooldownRemaining(zoneId);
            const isLocked = PlayerSystem.level < zone.unlockLevel;
            const card = document.createElement("div");
            card.className = `bg-white/10 rounded-2xl p-5 cursor-pointer transition-all duration-200 ${cooldown > 0 || isLocked ? "opacity-50 cursor-not-allowed" : "hover:bg-white/12 hover:-translate-y-1"}`;
            card.innerHTML = `
                <div class="text-5xl">${zone.emoji}</div>
                <h3>${zone.name}</h3>
                <p class="text-xs">Encounter Rate: ${(zone.encounterRate * 100).toFixed(0)}%</p>
                ${cooldown > 0 ? `<p class="text-red-400">Cooldown: ${cooldown}s</p>` : ""}
                ${isLocked ? `<p class="text-red-400 text-xs mt-1">🔒 Unlock at Lv ${zone.unlockLevel}</p>` : ""}
                ${!isLocked && cooldown === 0 ? `<p class="text-green-400 text-xs mt-1">Tap to select floor</p>` : ""}
            `;
            
            if (cooldown === 0 && !isLocked) {
                card.onclick = () => this.showFloorOverlay(zoneId);
            }
            
            grid.appendChild(card);
        }
    },

    exploreZone(zoneId) {
        if (!PetManager.selectedPet) {
            this.showToast("Select a pet first!");
            return;
        }
        
        const zone = Exploration.zones[zoneId];
        if (PlayerSystem.level < zone.unlockLevel) {
            this.showToast(`Reach player level ${zone.unlockLevel} to unlock ${zone.name}!`);
            return;
        }
        
        // Open floor overlay for zone selection
        this.showFloorOverlay(zoneId);
    },

    showFloorOverlay(zoneId) {
        Exploration.selectedZoneId = zoneId;
        Exploration.floorPage = 0;
        this.applyZoneVisuals(zoneId);
        this.renderFloorOverlay();
        document.getElementById("floorOverlay").classList.remove("hidden");
    },

    applyZoneVisuals(zoneId) {
        // Set dynamic background
        UIManager.setZoneBackground(zoneId);

        // Set weather effects based on zone
        const zoneWeather = {
            lake: "rain",
            ocean: "rain",
            swamp: "fog",
            darkforest: "fog",
            sky: "rain",
            cave: "fog",
            mountain: "snow"
        };

        const weather = zoneWeather[zoneId];
        if (weather) {
            UIManager.setWeather(weather);
        } else {
            UIManager.clearWeather();
        }
    },

    removeZoneVisuals() {
        UIManager.resetBackground();
        UIManager.clearWeather();
    },

    closeFloorOverlay() {
        document.getElementById("floorOverlay").classList.add("hidden");
        this.removeZoneVisuals();
    },

    // === COLLECTION ===
    // Collection Book Screen
    collectionFilter: 'all',

    filterCollection(filter) {
        this.collectionFilter = filter;
        this.renderCollection();
    },

    renderCollection() {
        const grid = document.getElementById("collectionGrid");
        grid.innerHTML = "";

        // Get all pet types the player has collected
        const collectedTypes = new Set();
        PetManager.pets.forEach(pet => collectedTypes.add(pet.typeId));
        PetManager.storage.forEach(pet => collectedTypes.add(pet.typeId));

        const totalTypes = Object.keys(PetTypes).length;
        const collectedCount = collectedTypes.size;

        document.getElementById("collectionCount").innerText = collectedCount;
        document.getElementById("totalPetTypes").innerText = totalTypes;

        // Render each pet type
        for (const [typeId, template] of Object.entries(PetTypes)) {
            const isCollected = collectedTypes.has(typeId);

            // Apply filter
            if (this.collectionFilter === 'collected' && !isCollected) continue;
            if (this.collectionFilter === 'missing' && isCollected) continue;

            const card = document.createElement("div");
            card.className = `bg-white/10 rounded-xl p-4 text-center ${isCollected ? 'border-2 border-green-400' : 'border-2 border-gray-600 opacity-60'}`;
            
            const bestPet = this.getBestPetOfType(typeId);
            const bestStats = bestPet ? this.getBestPetStats(bestPet, template) : null;

            card.innerHTML = `
                <div class="text-4xl mb-2">${isCollected ? template.emoji : '❓'}</div>
                <h3 class="font-bold">${template.name}</h3>
                <span class="inline-block px-2.5 py-1 rounded-full text-xs m-0.5 ${this.getTypeColorClass(template.type)}">${template.type.toUpperCase()}</span>
                ${isCollected ? '<div class="text-green-400 text-sm font-bold mt-2">✓ Collected</div>' : '<div class="text-red-400 text-sm font-bold mt-2">✗ Not Found</div>'}
                ${bestStats ? `
                    <div class="mt-2 text-xs opacity-80">
                        <div>Best: Lv ${bestPet.level} ${bestPet.tier}</div>
                        <div>HP: ${bestStats.hp} | ATK: ${bestStats.attack}</div>
                        <div>DEF: ${bestStats.defense} | SPD: ${bestStats.speed}</div>
                        <div>SPC: ${bestStats.special}</div>
                    </div>
                ` : ''}
                <div class="mt-2 text-xs opacity-60">${template.passive}</div>
            `;
            grid.appendChild(card);
        }
    },

    getBestPetOfType(typeId) {
        let bestPet = null;
        let bestPower = 0;

        const allPets = [...PetManager.pets, ...PetManager.storage];
        for (const pet of allPets) {
            if (pet.typeId === typeId) {
                const power = TeamPowerSystem.calculatePetPower(pet);
                if (power > bestPower) {
                    bestPower = power;
                    bestPet = pet;
                }
            }
        }
        return bestPet;
    },

    getBestPetStats(pet, template) {
        return {
            hp: PetManager.calculateMaxHP(template, pet.level, pet),
            attack: pet.stats.attack,
            defense: pet.stats.defense,
            speed: pet.stats.speed,
            special: pet.stats.special
        };
    },

    // === TOAST NOTIFICATIONS ===
    showToast(message, duration = 3000) {
        const container = document.getElementById("toastContainer");
        if (!container) return;

        const toast = document.createElement("div");
        toast.className = "bg-gray-800/95 border border-white/20 rounded-xl px-4 py-3 text-white text-sm shadow-lg transform transition-all duration-300 translate-x-full";
        toast.innerHTML = message;

        container.appendChild(toast);

        // Animate in
        requestAnimationFrame(() => {
            toast.classList.remove("translate-x-full");
        });

        // Remove after duration
        setTimeout(() => {
            toast.classList.add("translate-x-full", "opacity-0");
            setTimeout(() => {
                if (container.contains(toast)) {
                    container.removeChild(toast);
                }
            }, 300);
        }, duration);
    },

    renderFloorOverlay() {
        const zoneId = Exploration.selectedZoneId;
        const zone = Exploration.zones[zoneId];
        const grid = document.getElementById("floorGrid");
        grid.innerHTML = "";
        
        const floorsPerPage = 10;
        const totalPages = Math.ceil(zone.maxFloor / floorsPerPage);
        const startFloor = Exploration.floorPage * floorsPerPage + 1;
        const endFloor = Math.min(startFloor + floorsPerPage - 1, zone.maxFloor);
        
        for (let i = startFloor; i <= endFloor; i++) {
            const floorMin = (i - 1) * zone.floorSize + 1;
            const floorMax = i * zone.floorSize;
            const isLocked = PlayerSystem.level < floorMin;
            const isRecommended = PlayerSystem.level >= floorMin && PlayerSystem.level <= floorMax;
            
            const card = document.createElement("div");
            card.className = `bg-white/10 rounded-xl p-3 text-center cursor-pointer transition-all duration-150 ${isLocked ? "opacity-40 cursor-not-allowed" : "hover:bg-white/12 hover:-translate-y-0.5"} ${isRecommended ? "border-2 border-green-400" : ""}`;
            card.innerHTML = `
                <div class="text-lg font-bold">Floor ${i}</div>
                <div class="text-xs opacity-70">Levels ${floorMin}-${floorMax}</div>
                ${isLocked ? `<div class="text-red-400 text-xs mt-1">🔒 Requires Lv ${floorMin}</div>` : ""}
                ${isRecommended ? `<div class="text-green-400 text-xs mt-1">⭐ Recommended</div>` : ""}
            `;
            
            if (!isLocked) {
                card.onclick = () => {
                    document.getElementById("floorOverlay").classList.add("hidden");
                    this.doExploreWithFloor(zoneId, i);
                };
            }
            
            grid.appendChild(card);
        }
        
        // Update page info
        document.getElementById("floorPageInfo").innerText = `Page ${Exploration.floorPage + 1}/${totalPages}`;
        document.getElementById("floorPrevBtn").disabled = Exploration.floorPage === 0;
        document.getElementById("floorNextBtn").disabled = Exploration.floorPage >= totalPages - 1;
        document.getElementById("floorZoneName").innerText = `Floors — ${zone.emoji} ${zone.name}`;
    },

    floorPrevPage() {
        if (Exploration.floorPage > 0) {
            Exploration.floorPage--;
            this.renderFloorOverlay();
        }
    },

    floorNextPage() {
        const zone = Exploration.zones[Exploration.selectedZoneId];
        if (zone) {
            const totalPages = Math.ceil(zone.maxFloor / 10);
            if (Exploration.floorPage < totalPages - 1) {
                Exploration.floorPage++;
                this.renderFloorOverlay();
            }
        }
    },

    doExploreWithFloor(zoneId, floorIndex) {
        const result = Exploration.explore(zoneId, floorIndex);
        this.renderExploration();

        if (result && result.pet && result.pet.stats) {
            // Check if it's a boss encounter
            if (result.boss) {
                BattleSystem.enemyPet = result.pet;
                BattleSystem.isBossBattle = true;
                BattleSystem.currentBoss = result.boss;
                if (Exploration.autoExplore.active && Exploration.autoExplore.petId) {
                    const autoPet = PetManager.pets.find(p => String(p.id) === String(Exploration.autoExplore.petId));
                    BattleSystem.playerPet = autoPet ? { ...autoPet } : { ...PetManager.selectedPet };
                } else {
                    BattleSystem.playerPet = { ...PetManager.selectedPet };
                }
                UIManager.showToast(`⚠️ BOSS ENCOUNTER: ${result.boss.name}!`);
                BattleSystem.startBattle(BattleSystem.playerPet, BattleSystem.enemyPet);
                return;
            }

            // Normal pet encounter
            BattleSystem.isBossBattle = false;
            BattleSystem.currentBoss = null;
            BattleSystem.enemyPet = result.pet;
            if (Exploration.autoExplore.active && Exploration.autoExplore.petId) {
                const autoPet = PetManager.pets.find(p => String(p.id) === String(Exploration.autoExplore.petId));
                BattleSystem.playerPet = autoPet ? { ...autoPet } : { ...PetManager.selectedPet };
            } else {
                BattleSystem.playerPet = { ...PetManager.selectedPet };
            }
            BattleSystem.startBattle(BattleSystem.playerPet, BattleSystem.enemyPet);
            this.showScreen("battleScreen");
        } else if (Exploration.autoExplore.active) {
            const speed = Math.min(5, Math.max(1, Number(Exploration.autoExplore.speedMultiplier) || 1));
            setTimeout(() => {
                if (Exploration.autoExplore.active) this.startNextAutoExplore();
            }, 1000 / speed);
        } else {
            this.showToast("Nothing found this time...");
        }
    },

    showAutoExploreNotification(message, type = "info") {
        const container = document.getElementById("autoExploreNotifications");
        if (!container) return;
        const colors = {
            info: "bg-blue-800",
            success: "bg-green-800",
            error: "bg-red-800",
            warning: "bg-yellow-800"
        };
        const div = document.createElement("div");
        div.className = `${colors[type] || colors.info} text-white rounded-xl px-4 py-3 text-sm shadow-lg transition-all duration-300 opacity-0 translate-x-4`;
        div.innerText = message;
        container.appendChild(div);
        requestAnimationFrame(() => {
            div.classList.remove("opacity-0", "translate-x-4");
        });
        setTimeout(() => {
            div.classList.add("opacity-0", "translate-x-4");
            setTimeout(() => div.remove(), 300);
        }, 3000);
    },

    // === BATTLE SCREEN ===
    updateBattleScreen() {
        const player = BattleSystem.playerPet;
        const enemy = BattleSystem.enemyPet;
        
        if (!player || !enemy) return;
        
        const playerTemplate = PetTypes[player.typeId];
        const enemyTemplate = PetTypes[enemy.typeId];
        const playerMaxHP = PetManager.calculateMaxHP(playerTemplate, player.level, player);
        const enemyMaxHP = PetManager.calculateMaxHP(enemyTemplate, enemy.level, enemy);
        
        const playerSprite = document.getElementById("playerPetSprite");
        const enemySprite = document.getElementById("enemyPetSprite");
        const playerName = document.getElementById("playerPetName");
        const enemyName = document.getElementById("enemyPetName");
        const playerTier = document.getElementById("playerTier");
        const enemyTier = document.getElementById("enemyTier");
        const enemyLevel = document.getElementById("enemyPetLevel");
        const playerHPFill = document.getElementById("playerHPFill");
        const enemyHPFill = document.getElementById("enemyHPFill");
        const playerHPText = document.getElementById("playerHPText");
        const enemyHPText = document.getElementById("enemyHPText");
        const log = document.getElementById("battleLog");
        const attackBtn = document.getElementById("attackBtn");
        const abilityButtons = document.getElementById("abilityButtons");
        const switchBtn = document.getElementById("switchBtn");
        const catchBtn = document.getElementById("catchBtn");
        const autoStopBtn = document.getElementById("autoExploreStopBtn");
        
        if (playerSprite) playerSprite.innerText = playerTemplate.emoji;
        if (enemySprite) enemySprite.innerText = enemyTemplate.emoji;
        if (playerName) playerName.innerText = PetManager.getEvolution(player) + (BattleSystem.bleeding === "player" ? " 🩸" : "") + (BattleSystem.burning === "player" ? " 🔥" + (BattleSystem.burnDuration.player > 0 && BattleSystem.burnDuration.player < 9999 ? BattleSystem.burnDuration.player : "") : "") + (BattleSystem.confused === "player" ? " 🧠" : "") + (BattleSystem.shield.player.turns > 0 ? " 🛡️" : "") + (BattleSystem.poisoned === "player" ? " ☠️" : "");
        if (playerTier) playerTier.innerText = `Tier: ${player.tier || "D1"}`;
        if (enemyName) enemyName.innerText = (enemy.shiny ? "✨ " : "") + PetManager.getEvolution(enemy) + (BattleSystem.bleeding === "enemy" ? " 🩸" : "") + (BattleSystem.burning === "enemy" ? " 🔥" + (BattleSystem.burnDuration.enemy > 0 && BattleSystem.burnDuration.enemy < 9999 ? BattleSystem.burnDuration.enemy : "") : "") + (BattleSystem.confused === "enemy" ? " 🧠" : "") + (BattleSystem.shield.enemy.turns > 0 ? " 🛡️" : "") + (BattleSystem.poisoned === "enemy" ? " ☠️" : "");
        if (enemyTier) enemyTier.innerText = `Tier: ${enemy.tier || "D1"}` + (enemy.shiny ? " ✨" : "");
        if (enemyLevel) enemyLevel.innerText = `Level ${enemy.level}`;

        // Update type effectiveness display
        const typeEffectiveness = BattleSystem.getTypeEffectiveness(playerTemplate.type, enemyTemplate.type);
        const typeEffectivenessDisplay = document.getElementById("typeEffectivenessDisplay");
        if (typeEffectivenessDisplay) {
            if (typeEffectiveness > 1) {
                typeEffectivenessDisplay.innerHTML = `<span class="text-green-400">⚡ Super Effective (${typeEffectiveness.toFixed(1)}x)</span>`;
            } else if (typeEffectiveness < 1) {
                typeEffectivenessDisplay.innerHTML = `<span class="text-red-400">🛡️ Not Very Effective (${typeEffectiveness.toFixed(1)}x)</span>`;
            } else {
                typeEffectivenessDisplay.innerHTML = `<span class="text-gray-400">⚔️ Neutral (1.0x)</span>`;
            }
        }
        
        if (enemySprite) {
            if (enemy.shiny) {
                enemySprite.className = "text-6xl my-2.5 animate-pulse";
            } else {
                enemySprite.className = "text-6xl my-2.5";
            }
        }
        
        if (playerHPFill) playerHPFill.style.width = (player.currentHP / playerMaxHP) * 100 + "%";
        if (enemyHPFill) enemyHPFill.style.width = (enemy.currentHP / enemyMaxHP) * 100 + "%";
        if (playerHPText) playerHPText.innerText = `${player.currentHP}/${playerMaxHP}`;
        if (enemyHPText) enemyHPText.innerText = `${enemy.currentHP}/${enemyMaxHP}`;
        
        // Update battle log
        if (log) {
            log.innerHTML = BattleSystem.battleLog.map(entry => 
                `<div class="py-1 border-b border-white/10">${entry.text}</div>`
            ).join("");
        }
        
        // Update buttons based on turn
        if (!Exploration.autoExplore.active) {
            const abilities = playerTemplate ? BattleSystem.getPetAbilities() : [];
            
            if (abilityButtons) {
                if (abilities.length && BattleSystem.isPlayerTurn) {
                    abilityButtons.innerHTML = abilities.map(a => {
                        const cooldown = BattleSystem.getAbilityCooldown(a);
                        const onCooldown = cooldown > 0;
                        const label = onCooldown ? `⏳ ${a.name} (${cooldown})` : `✨ ${a.name}`;
                        return `<button onclick="BattleSystem.useAbility('${a.name}')" ${onCooldown ? "disabled" : ""} class="border-none rounded-xl px-4 py-2.5 ${onCooldown ? "cursor-not-allowed text-white bg-purple-900 opacity-60" : "cursor-pointer text-white bg-purple-800 hover:-translate-y-0.5"} m-1 transition-all duration-150 text-sm">${label}</button>`;
                    }).join("");
                    abilityButtons.style.display = "inline-flex";
                } else {
                    abilityButtons.innerHTML = "";
                    abilityButtons.style.display = "none";
                }
            }
            
            if (attackBtn) {
                attackBtn.disabled = !BattleSystem.isPlayerTurn;
                attackBtn.style.opacity = BattleSystem.isPlayerTurn ? "1" : "0.5";
            }
            if (switchBtn) {
                switchBtn.disabled = !BattleSystem.isPlayerTurn;
                switchBtn.style.opacity = BattleSystem.isPlayerTurn ? "1" : "0.5";
            }
            if (catchBtn) {
                catchBtn.style.display = BattleSystem.active && !BattleSystem.isBossBattle
                    ? "inline-block"
                    : "none";
            }
            if (autoStopBtn) {
                autoStopBtn.classList.add("hidden");
            }
        } else {
            if (attackBtn) {
                attackBtn.disabled = true;
                attackBtn.style.opacity = "0.5";
            }
            if (abilityButtons) {
                abilityButtons.innerHTML = "";
                abilityButtons.style.display = "none";
            }
            if (switchBtn) {
                switchBtn.disabled = true;
                switchBtn.style.opacity = "0.5";
            }
            if (catchBtn) {
                catchBtn.style.display = "none";
            }
            if (autoStopBtn) {
                autoStopBtn.classList.remove("hidden");
            }
        }
    },

    playerAttack() {
        if (!BattleSystem.active) return;
        BattleSystem.playerTurn();
    },

    openSwitchOverlay() {
        if (!BattleSystem.active || !BattleSystem.isPlayerTurn) {
            this.showToast("Can only switch during your turn!");
            return;
        }
        
        const grid = document.getElementById("switchGrid");
        grid.innerHTML = "";
        
        PetManager.pets.forEach(pet => {
            if (String(pet.id) === String(BattleSystem.playerPet.id)) return; // Don't show current pet
            if (pet.currentHP <= 0) return; // Don't show fainted pets
            
            const template = PetTypes[pet.typeId];
            const evolution = PetManager.getEvolution(pet);
            const maxHP = PetManager.calculateMaxHP(template, pet.level, pet);
            const hpPercent = (pet.currentHP / maxHP) * 100;
            
            const prestigeSuffix = pet.prestigeLevel > 0 ? (pet.prestigeLevel >= 10 ? ` [P${pet.prestigeLevel}]` : ` ${this.toRoman(pet.prestigeLevel)}`) : "";
            const prestigeBorder = pet.prestigeLevel > 0 ? (pet.prestigeLevel === 1 ? "border-2 border-yellow-400 shadow-[0_0_10px_rgba(250,204,21,0.5)]" : "border-2 border-yellow-300 shadow-[0_0_15px_rgba(250,204,21,0.7)]") : "";
            const shinySuffix = pet.shiny ? " ✨" : "";
            const shinyBorder = pet.shiny ? "border-2 border-yellow-300 shadow-[0_0_15px_rgba(250,204,21,0.7)]" : "";
            const tierBadge = `<span class="inline-block px-2.5 py-1 rounded-full text-xs m-0.5 ${this.getTierColorClass(pet.tier)}">${pet.tier}</span>`;
            
            const card = document.createElement("div");
            card.className = `bg-white/10 rounded-xl p-4 text-center cursor-pointer hover:bg-white/20 transition-all ${prestigeBorder} ${shinyBorder}`;
            card.innerHTML = `
                <h3>${template.emoji} ${evolution}${shinySuffix}${prestigeSuffix}</h3>
                ${tierBadge}
                <span class="inline-block px-2.5 py-1 rounded-full text-xs m-0.5 ${this.getTypeColorClass(template.type)}">${template.type.toUpperCase()}</span>
                ${pet.prestigeLevel > 0 ? `<div class="text-purple-300 text-sm font-bold">⭐ Prestige ${pet.prestigeLevel}</div>` : ""}
                ${pet.shiny ? `<div class="text-yellow-300 text-sm font-bold">✨ Shiny</div>` : ""}
                ${pet.equipmentSlots ? `
                    ${pet.equipmentSlots.weapon ? `<div class="text-green-300 text-sm font-bold">⚔️ ${EquipmentSystem.equipment[pet.equipmentSlots.weapon]?.name || "Unknown"}</div>` : ""}
                    ${pet.equipmentSlots.armor ? `<div class="text-green-300 text-sm font-bold">🛡️ ${EquipmentSystem.equipment[pet.equipmentSlots.armor]?.name || "Unknown"}</div>` : ""}
                    ${pet.equipmentSlots.ring ? `<div class="text-green-300 text-sm font-bold">💍 ${EquipmentSystem.equipment[pet.equipmentSlots.ring]?.name || "Unknown"}</div>` : ""}
                ` : ""}
                <div class="opacity-90 text-sm">Level ${pet.level}</div>
                <div class="w-full h-5 bg-gray-800 rounded-full overflow-hidden">
                    <div class="h-full bg-gradient-to-r from-red-400 to-red-500 transition-all duration-300" style="width: ${hpPercent}%"></div>
                </div>
                <div class="opacity-90 text-sm">HP ${pet.currentHP}/${maxHP}</div>
            `;
            card.onclick = () => {
                if (BattleSystem.switchPet(pet)) {
                    this.closeSwitchOverlay();
                }
            };
            grid.appendChild(card);
        });

        if (grid.children.length === 0) {
            grid.innerHTML = "<p class='col-span-full opacity-70'>No other healthy pets are available to switch in.</p>";
        }
        
        document.getElementById("switchOverlay").classList.remove("hidden");
    },

    closeSwitchOverlay() {
        document.getElementById("switchOverlay").classList.add("hidden");
    },

    tryCatch() {
        if (BattleSystem.isBossBattle) {
            this.showToast("Bosses cannot be caught!");
            return;
        }
        if (!BattleSystem.active || !BattleSystem.isPlayerTurn) {
            this.showToast("Can only catch during your turn!");
            return;
        }
        
        const result = BattleSystem.tryCatch(BattleSystem.enemyPet);
        this.showToast(result.reason);
        
        if (result.success) {
            BattleSystem.active = false;
            this.showScreen("mainScreen");
            this.renderPets();
            this.updateTeamPower();
        }
    },

    fleeBattle() {
        if (!BattleSystem.active) return;
        
        BattleSystem.active = false;
        
        // Update actual pet HP
        const actualPet = PetManager.pets.find(p => String(p.id) === String(BattleSystem.playerPet.id));
        if (actualPet) {
            actualPet.currentHP = BattleSystem.playerPet.currentHP;
        }
        
        DataManager.save();
        this.showScreen("mainScreen");
        this.updateTeamPower();
    },

    // === SHOP ===
    renderShop() {
        const grid = document.getElementById("shopGrid");
        grid.innerHTML = "";
        
        const typeLabels = {
            catch: "Catch Item",
            heal: "Healing Item",
            upgrade: "Upgrade Item",
            xp: "Training Item",
            training: "Training Item",
            equipment: "Equipment",
            resource: "Resource",
            currency: "Currency"
        };
        
        for (const [itemId, item] of Object.entries(Economy.shopItems)) {
            if (item.type === "resource") continue;
            const card = document.createElement("div");
            card.className = "bg-white/10 rounded-xl p-4 text-center";
            card.innerHTML = `
                <h3>${item.name}</h3>
                <p class="text-xs">${typeLabels[item.type] || item.type}</p>
                <div class="text-yellow-400 font-bold my-2.5">${item.price} 💰</div>
                <div>Owned: ${Economy.inventory[itemId] || 0}</div>
                <input type="number" id="qty-${itemId}" value="1" min="1" class="w-16 text-center rounded px-1 py-1 mb-2 text-black">
                <button onclick="UIManager.buyItem('${itemId}')" class="border-none rounded-xl px-4 py-2.5 cursor-pointer text-white bg-blue-800 m-1 transition-all duration-150 text-sm hover:-translate-y-0.5">Buy</button>
                <button onclick="UIManager.buyItemMax('${itemId}')" class="border-none rounded-xl px-4 py-2.5 cursor-pointer text-white bg-green-800 m-1 transition-all duration-150 text-sm hover:-translate-y-0.5">Buy Max</button>
            `;
            grid.appendChild(card);
        }
    },

    buyItem(itemId) {
        const qtyInput = document.getElementById(`qty-${itemId}`);
        const qty = qtyInput ? parseInt(qtyInput.value) || 1 : 1;
        if (qty <= 0) return;
        
        if (Economy.buyItem(itemId, qty)) {
            DataManager.save();
            this.renderShop();
            this.updateCurrency();
            this.updateTeamPower();
        } else {
            this.showToast("Not enough money!");
        }
    },

    buyItemMax(itemId) {
        const item = Economy.shopItems[itemId];
        if (!item) return;
        
        const maxAffordable = Math.floor(Economy.money / item.price);
        if (maxAffordable <= 0) {
            this.showToast("Not enough money!");
            return;
        }
        
        if (confirm(`Buy max ${maxAffordable} ${item.name} for ${maxAffordable * item.price} gold?`)) {
            if (Economy.buyItem(itemId, maxAffordable)) {
                DataManager.save();
                this.renderShop();
                this.updateCurrency();
                this.updateTeamPower();
            } else {
                this.showToast("Not enough money!");
            }
        }
    },

    // === INVENTORY ===
    renderInventory() {
        const grid = document.getElementById("inventoryGrid");
        grid.innerHTML = "";
        
        for (const [itemId, count] of Object.entries(Economy.inventory)) {
            if (count <= 0) continue;
            
            const item = Economy.getItem(itemId);
            if (!item) continue; // Skip invalid items
            
            const card = document.createElement("div");
            card.className = "bg-white/10 rounded-xl p-4 text-center relative";
            card.innerHTML = `
                <div class="absolute top-1 right-1 bg-red-400 rounded-full w-6 h-6 text-xs leading-6">${count}</div>
                <h4>${item.name}</h4>
                ${item.type === "heal" || item.type === "xp" || item.type === "training" ? `<button onclick="UIManager.useItemForPet('${itemId}')" class="border-none rounded-xl px-4 py-2.5 cursor-pointer text-white bg-blue-800 m-1 transition-all duration-150 text-sm hover:-translate-y-0.5">Use</button>` : ""}
                ${Economy.isEquipment(itemId) ? `<button onclick="UIManager.equipPet('${itemId}')" class="border-none rounded-xl px-4 py-2.5 cursor-pointer text-white bg-green-800 m-1 transition-all duration-150 text-sm hover:-translate-y-0.5">Equip</button>` : ""}
            `;
            grid.appendChild(card);
        }
    },

    useItem(itemId) {
        const pet = PetManager.selectedPet;
        if (!pet) {
            this.showToast("Select a pet first!");
            return;
        }
        
        if (Economy.useItem(itemId, pet)) {
            DataManager.save();
            this.renderInventory();
            this.updatePetScreen();
        }
    },

    useItemForPet(itemId) {
        const pet = PetManager.selectedPet;
        if (!pet) {
            this.showToast("Select a pet first!");
            return;
        }

        const item = Economy.getItem(itemId);
        if (!item) {
            this.showToast("Unknown item!");
            return;
        }

        let qty = 1;
        if (item.type === "xp" || item.type === "heal" || item.type === "training") {
            const owned = Economy.inventory[itemId] || 0;
            const input = prompt(`How many ${item.name}(s) to use? (You have ${owned})`, "1");
            if (input === null) return; // Cancelled
            qty = parseInt(input, 10);
            if (isNaN(qty) || qty < 1) {
                this.showToast("Invalid quantity!");
                return;
            }
            if (qty > owned) {
                this.showToast(`You only have ${owned} ${item.name}(s)!`);
                return;
            }
        }

        if (Economy.useItem(itemId, pet, qty)) {
            DataManager.save();
            this.updatePetScreen();
            this.renderInventory();
            this.updateTeamPower();
        } else {
            this.showToast("Can't use that item!");
        }
    },

    equipPet(itemId) {
        const pet = PetManager.selectedPet;
        if (!pet) return;
        const result = EquipmentSystem.equipToPet(pet.id, itemId);
        if (result.success) {
            DataManager.save();
            this.closeEquipOverlay();
            this.updatePetScreen();
            this.renderPets();
            this.updateTeamPower();
            this.showToast(`Equipped ${result.equipment.name}!`);
        } else {
            this.showToast(result.reason);
        }
    },

    unequipPet(itemId) {
        // This function is deprecated - use unequipPetSlot instead
        this.showToast("Use the unequip buttons on the pet screen instead!");
    },

    unequipPetSlot(slot) {
        const pet = PetManager.selectedPet;
        if (!pet) return;
        const result = EquipmentSystem.unequipFromPet(pet.id, slot);
        if (result.success) {
            DataManager.save();
            this.updatePetScreen();
            this.renderPets();
            this.updateTeamPower();
            this.showToast(`Unequipped ${slot}!`);
        } else {
            this.showToast(result.reason);
        }
    },

    openEquipOverlay() {
        const pet = PetManager.selectedPet;
        if (!pet) {
            this.showToast("Select a pet first!");
            return;
        }
        
        this.equipPetId = pet.id;
        document.getElementById("equipPetInfo").innerText = `Equip equipment on ${PetTypes[pet.typeId].emoji} ${PetManager.getEvolution(pet)}`;
        
        const grid = document.getElementById("equipGrid");
        grid.innerHTML = "";
        
        for (const [equipId, equip] of Object.entries(EquipmentSystem.equipment)) {
            const count = Economy.inventory[equipId] || 0;
            if (count <= 0) continue;
            
            const card = document.createElement("div");
            card.className = "bg-white/10 rounded-xl p-4 text-center cursor-pointer hover:bg-white/20 transition-all";
            const statsText = equip.stats ? Object.entries(equip.stats).map(([k, v]) => `+${v} ${k.toUpperCase()}`).join(" | ") : "";
            const bonusesText = equip.bonuses ? Object.entries(equip.bonuses).map(([k, v]) => {
                const isDamageMultiplier = k.endsWith("Damage") && k !== "elementalDamage";
                const percent = isDamageMultiplier ? (v - 1) * 100 : v * 100;
                const bonusName = k.endsWith("Damage")
                    ? `${k.slice(0, -"Damage".length)} Damage`
                    : k;
                return `+${Math.round(percent)}% ${bonusName}`;
            }).join(" | ") : "";
            card.innerHTML = `
                <h4>${equip.emoji} ${equip.name}</h4>
                <p class="text-xs opacity-70">${equip.type.toUpperCase()} | Tier ${equip.tier}</p>
                <p class="text-xs">${statsText}</p>
                <p class="text-xs opacity-70">${bonusesText}</p>
                <p class="text-xs opacity-70">${equip.description}</p>
                <button onclick="UIManager.equipPet('${equipId}')" class="border-none rounded-xl px-4 py-2.5 cursor-pointer text-white bg-green-800 m-1 transition-all duration-150 text-sm hover:-translate-y-0.5">Equip</button>
            `;
            card.onclick = (e) => {
                if (e.target.tagName !== "BUTTON") {
                    UIManager.equipPet(equipId);
                }
            };
            grid.appendChild(card);
        }
        
        if (grid.children.length === 0) {
            grid.innerHTML = "<p>No equipment in inventory. Craft some first!</p>";
        }
        
        document.getElementById("equipOverlay").classList.remove("hidden");
    },

    closeEquipOverlay() {
        document.getElementById("equipOverlay").classList.add("hidden");
    },

    openNewsOverlay() {
        document.getElementById("newsOverlay").classList.remove("hidden");
    },

    closeNewsOverlay() {
        document.getElementById("newsOverlay").classList.add("hidden");
    },

    openInformation() {
        const materialSources = new Map();
        const addSource = (materialId, source) => {
            if (!materialSources.has(materialId)) materialSources.set(materialId, []);
            materialSources.get(materialId).push(source);
        };

        for (const [element, materialId] of Object.entries(BattleSystem.primaryMaterialDrops)) {
            addSource(materialId, `Win a battle against a ${element}-type pet (60% chance, 1–2 materials).`);
        }
        for (const [element, materials] of Object.entries(BattleSystem.specialMaterialDrops)) {
            for (const materialId of materials) {
                const chance = BattleSystem.specialMaterialDropChances[materialId] ?? 0.05;
                addSource(
                    materialId,
                    `Win a battle against a ${element}-type pet (${Math.round(chance * 100)}% base chance; equipment can increase it).`
                );
            }
        }
        for (const [zoneId, materialId] of Object.entries(BattleSystem.zoneMaterialDrops)) {
            const zoneName = Exploration.zones[zoneId]?.name || zoneId;
            addSource(materialId, `Win a battle in ${zoneName} (40% chance).`);
        }
        for (const boss of Object.values(BossSystem.bosses)) {
            for (const [materialId, quantity] of Object.entries(boss.rewards.materials)) {
                addSource(materialId, `Defeat ${boss.name} (boss reward: ${quantity}x).`);
            }
            for (const [materialId, quantity] of Object.entries(boss.rewards.common)) {
                addSource(materialId, `Defeat ${boss.name} (common reward: ${quantity}x).`);
            }
        }
        addSource("poisonVial", "Defeat the Venom King (20% chance).");
        addSource("phoenixFeather", "Defeat the Inferno Emperor (5% chance).");
        addSource("darkFragment", "Defeat the Venom King (40% chance).");
        for (const materialId of ["ruby", "sapphire", "titaniumPlate", "mithrilThread", "goldNugget"]) {
            addSource(materialId, "Defeat any boss (60% chance each).");
        }
        for (const quest of Object.values(DailyQuestSystem.questTypes)) {
            if (quest.reward.material) {
                addSource(
                    quest.reward.material,
                    `Complete the ${quest.name} daily quest (${quest.reward.qty}x reward).`
                );
            }
        }
        addSource("bossKey", "Win a battle against a wild pet (5% chance).");

        const excludedItems = new Set([
            ...Object.entries(Economy.shopItems)
                .filter(([, item]) => !["resource", "evolution"].includes(item.type))
                .map(([itemId]) => itemId),
            ...Object.keys(EquipmentSystem.equipment),
            ...Object.keys(CraftingSystem.recipes),
            ...Object.keys(BossSystem.bosses).map(bossId => `${bossId}Key`)
        ]);
        const materialIds = Object.keys(Economy.inventory)
            .filter(itemId => !excludedItems.has(itemId))
            .sort((a, b) => {
                const nameA = Economy.getItem(a)?.name || a;
                const nameB = Economy.getItem(b)?.name || b;
                return nameA.localeCompare(nameB);
            });

        const list = document.getElementById("materialInformationList");
        list.innerHTML = "";
        for (const materialId of materialIds) {
            const item = Economy.getItem(materialId);
            const sources = materialSources.get(materialId) || [];
            const shopItem = Economy.shopItems[materialId];
            if (shopItem && ["resource", "evolution"].includes(shopItem.type)) {
                sources.push(`Buy from the shop for ${shopItem.price} gold.`);
            }

            const card = document.createElement("div");
            card.className = "bg-white/10 rounded-xl p-4";
            const heading = document.createElement("h3");
            heading.className = "font-bold";
            heading.textContent = item?.name || materialId;
            card.appendChild(heading);

            const sourceList = document.createElement("ul");
            sourceList.className = "mt-2 text-sm opacity-85 list-disc list-inside";
            const displayedSources = sources.length
                ? sources
                : ["No drop, quest, boss reward, or shop source is currently configured."];
            for (const source of displayedSources) {
                const sourceItem = document.createElement("li");
                sourceItem.textContent = source;
                sourceList.appendChild(sourceItem);
            }
            card.appendChild(sourceList);
            list.appendChild(card);
        }

        document.getElementById("informationOverlay").classList.remove("hidden");
    },

    closeInformation() {
        document.getElementById("informationOverlay").classList.add("hidden");
    },

    // === STORAGE ===
    // Pet Storage Screen
    renderStorage(searchTerm = "") {
        const grid = document.getElementById("storageGrid");
        grid.innerHTML = "";
        document.getElementById("storageCount").innerText = PetManager.storage.length;

        // Count D1 pets in storage
        const d1Pets = PetManager.storage.filter(pet => pet.tier === "D1");
        const d1Count = d1Pets.length;

        // Filter storage pets based on search term
        const filteredStorage = PetManager.storage.filter(pet => {
            if (!searchTerm) return true;
            const template = PetTypes[pet.typeId];
            const evolution = PetManager.getEvolution(pet);
            const searchLower = searchTerm.toLowerCase();
            return template.name.toLowerCase().includes(searchLower) ||
                   template.type.toLowerCase().includes(searchLower) ||
                   evolution.toLowerCase().includes(searchLower);
        });

        if (filteredStorage.length === 0) {
            grid.innerHTML = searchTerm ? "<p>No pets match your search.</p>" : "<p>No pets in storage yet. Catch more to fill it up!</p>";
            return;
        }

        // Add auto-sell button if there are D1 pets (only when not filtering)
        if (d1Count > 0 && !searchTerm) {
            const autoSellBtn = document.createElement("button");
            autoSellBtn.className = "border-none rounded-xl px-4 py-2.5 cursor-pointer text-white bg-red-600 m-1 transition-all duration-150 text-sm hover:-translate-y-0.5";
            autoSellBtn.innerText = `🗑️ Auto-Sell D1 Pets (${d1Count})`;
            autoSellBtn.onclick = () => this.autoSellD1Pets();
            grid.appendChild(autoSellBtn);
        }

        filteredStorage.forEach(pet => {
            const template = PetTypes[pet.typeId];
            const evolution = PetManager.getEvolution(pet);
            const maxHP = PetManager.calculateMaxHP(template, pet.level, pet);
            const hpPercent = (pet.currentHP / maxHP) * 100;
            const xpNeeded = PetManager.xpNeeded(pet.level);
            const xpPercent = (pet.xp / xpNeeded) * 100;
            
            const prestigeSuffix = pet.prestigeLevel > 0 ? (pet.prestigeLevel >= 10 ? ` [P${pet.prestigeLevel}]` : ` ${this.toRoman(pet.prestigeLevel)}`) : "";
            const prestigeBorder = pet.prestigeLevel > 0 ? (pet.prestigeLevel === 1 ? "border-2 border-yellow-400 shadow-[0_0_10px_rgba(250,204,21,0.5)]" : "border-2 border-yellow-300 shadow-[0_0_15px_rgba(250,204,21,0.7)]") : "";
            const shinySuffix = pet.shiny ? " ✨" : "";
            const shinyBorder = pet.shiny ? "border-2 border-yellow-300 shadow-[0_0_15px_rgba(250,204,21,0.7)]" : "";
            const tierBadge = `<span class="inline-block px-2.5 py-1 rounded-full text-xs m-0.5 ${this.getTierColorClass(pet.tier)}">${pet.tier}</span>`;
            const tierBorder = pet.tier.startsWith("S") ? "border-2 border-yellow-300 shadow-[0_0_15px_rgba(250,204,21,0.7)]" :
                               pet.tier.startsWith("A") ? "border-2 border-purple-400" :
                               pet.tier.startsWith("B") ? "border-2 border-blue-400" :
                               pet.tier.startsWith("C") ? "border-2 border-green-400" :
                               "border-2 border-gray-500";
            
            const card = document.createElement("div");
            card.className = `bg-white/10 rounded-xl p-4 text-center ${prestigeBorder} ${shinyBorder} ${tierBorder}`;
            card.innerHTML = `
                <h3>${template.emoji} ${evolution}${shinySuffix}${prestigeSuffix}</h3>
                ${tierBadge}
                <span class="inline-block px-2.5 py-1 rounded-full text-xs m-0.5 ${this.getTypeColorClass(template.type)}">${template.type.toUpperCase()}</span>
                ${pet.prestigeLevel > 0 ? `<div class="text-purple-300 text-sm font-bold">⭐ Prestige ${pet.prestigeLevel}</div>` : ""}
                ${pet.shiny ? `<div class="text-yellow-300 text-sm font-bold">✨ Shiny</div>` : ""}
                ${pet.equipmentSlots ? `
                    ${pet.equipmentSlots.weapon ? `<div class="text-green-300 text-sm font-bold">⚔️ ${EquipmentSystem.equipment[pet.equipmentSlots.weapon]?.name || "Unknown"}</div>` : ""}
                    ${pet.equipmentSlots.armor ? `<div class="text-green-300 text-sm font-bold">🛡️ ${EquipmentSystem.equipment[pet.equipmentSlots.armor]?.name || "Unknown"}</div>` : ""}
                    ${pet.equipmentSlots.ring ? `<div class="text-green-300 text-sm font-bold">💍 ${EquipmentSystem.equipment[pet.equipmentSlots.ring]?.name || "Unknown"}</div>` : ""}
                ` : ""}
                <div class="opacity-90 text-sm">Tier: ${pet.tier} (+${pet.tierBonus} all stats)</div>
                <div class="opacity-90 text-sm">Level ${pet.level}</div>
                <div class="w-full h-5 bg-gray-800 rounded-full overflow-hidden"><div class="h-full bg-gradient-to-r from-red-400 to-red-500 transition-all duration-300" style="width: ${hpPercent}%"></div></div>
                <div class="opacity-90 text-sm">HP ${pet.currentHP}/${maxHP}</div>
                <div class="w-full h-4.5 bg-gray-800 rounded-full overflow-hidden"><div class="h-full bg-gradient-to-r from-green-400 to-blue-400 transition-all duration-300" style="width: ${xpPercent}%"></div></div>
                <div class="opacity-90 text-sm">XP ${pet.xp}/${xpNeeded}</div>
                <button onclick="UIManager.withdrawPet('${pet.id}')" class="border-none rounded-xl px-4 py-2.5 cursor-pointer text-white bg-blue-800 m-1 transition-all duration-150 text-sm hover:-translate-y-0.5">↩ Withdraw</button>
                <button onclick="UIManager.sellPet('${pet.id}')" class="border-none rounded-xl px-4 py-2.5 cursor-pointer text-white bg-blue-800 m-1 transition-all duration-150 text-sm hover:-translate-y-0.5">Sell (${pet.level * 25 + (pet.prestigeLevel || 0) * 1000 + (pet.shiny ? 5000 : 0) + TierSystem.getTierSellValue(pet.tier)}💰)</button>
            `;
            grid.appendChild(card);
        });
        this.updateTeamPower();
    },

    withdrawPet(id) {
        if (PetManager.pets.length >= PetManager.maxPartySize) {
            const names = PetManager.pets.map(p => {
                const t = PetTypes[p.typeId];
                return `${t.emoji} ${PetManager.getEvolution(p)} (Lv ${p.level})`;
            });
            const choice = prompt(
                "Your party is full! Choose a pet to swap out (enter its number):\n" +
                PetManager.pets.map((p, i) => `${i + 1}. ${names[i]}`).join("\n")
            );
            const idx = parseInt(choice, 10) - 1;
            if (isNaN(idx) || idx < 0 || idx >= PetManager.pets.length) {
                this.showToast("Withdraw cancelled.");
                return;
            }
            const swapId = PetManager.pets[idx].id;
            PetManager.withdrawPet(id, swapId);
        } else {
            PetManager.withdrawPet(id);
        }
        DataManager.save();
        this.renderStorage();
        this.renderPets();
        this.updateTeamPower();
    },

    depositSelectedPet() {
        const pet = PetManager.selectedPet;
        if (!pet) return;
        if (PetManager.pets.length <= 1) {
            this.showToast("You can't deposit your last party member!");
            return;
        }
        if (confirm(`Deposit ${PetTypes[pet.typeId].name} to storage?`)) {
            PetManager.depositPet(pet.id);
            DataManager.save();
            this.showScreen("mainScreen");
            this.renderPets();
            this.updateTeamPower();
        }
    },

    autoSellD1Pets() {
        const d1Pets = PetManager.storage.filter(pet => pet.tier === "D1");
        if (d1Pets.length === 0) {
            this.showToast("No D1 pets in storage to sell!");
            return;
        }

        const totalValue = d1Pets.reduce((sum, pet) => {
            return sum + pet.level * 25 + (pet.prestigeLevel || 0) * 1000 + (pet.shiny ? 5000 : 0) + TierSystem.getTierSellValue(pet.tier);
        }, 0);

        const petList = d1Pets.map(pet => {
            const template = PetTypes[pet.typeId];
            return `${template.emoji} ${PetManager.getEvolution(pet)} (Lv ${pet.level}${pet.shiny ? ' ✨' : ''})`;
        }).join('\n');

        if (confirm(`Sell ${d1Pets.length} D1 pets from storage?\n\nTotal Value: ${totalValue} 💰\n\nPets to sell:\n${petList}`)) {
            d1Pets.forEach(pet => {
                Economy.sellPet(pet);
            });
            DataManager.save();
            this.renderStorage();
            this.updateTeamPower();
            this.updateCurrency();
            this.showToast(`Sold ${d1Pets.length} D1 pets for ${totalValue} 💰!`);
        }
    },

    // === PRESTIGE FUSION ===
    // Prestige Fusion
    openPrestige() {
        this.prestigePetId = null;
        this.prestigeStep = 1;
        document.getElementById("prestigeGrid").innerHTML = "";
        document.getElementById("prestigeInfo").classList.add("hidden");
        document.getElementById("prestigeButtons").classList.add("hidden");
        document.getElementById("prestigeStep").innerText = "Step 1: Select the pet to prestige";
        const fuseBtn = document.querySelector('#prestigeButtons button');
        if (fuseBtn) fuseBtn.disabled = false;
        document.getElementById("prestigeOverlay").classList.remove("hidden");
        this.renderPrestigeStep1();
    },

    openPrestigeForSelectedPet() {
        const pet = PetManager.selectedPet;
        if (!pet) {
            this.showToast("Select a pet first!");
            return;
        }
        this.openPrestige();
        this.selectPrestigePet(pet.id);
    },

    openPrestigeForPet(petId) {
        this.openPrestige();
        this.selectPrestigePet(petId);
    },

    renderPrestigeStep1() {
        const grid = document.getElementById("prestigeGrid");
        grid.innerHTML = "";
        
        PetManager.pets.forEach(pet => {
            if (pet.currentHP <= 0) return;
            
            const template = PetTypes[pet.typeId];
            const maxHP = PetManager.calculateMaxHP(template, pet.level, pet);
            const hpPercent = (pet.currentHP / maxHP) * 100;
            
            const shinySuffix = pet.shiny ? " ✨" : "";
            const tierBadge = `<span class="inline-block px-2.5 py-1 rounded-full text-xs m-0.5 ${this.getTierColorClass(pet.tier)}">${pet.tier}</span>`;
            
            const card = document.createElement("div");
            card.className = "bg-white/10 rounded-xl p-4 text-center cursor-pointer hover:bg-white/20 transition-all";
            card.innerHTML = `
                <h3>${template.emoji} ${PetManager.getEvolution(pet)}${shinySuffix}</h3>
                ${tierBadge}
                <span class="inline-block px-2.5 py-1 rounded-full text-xs m-0.5 ${this.getTypeColorClass(template.type)}">${template.type.toUpperCase()}</span>
                <div class="opacity-90 text-sm">Level ${pet.level}</div>
                ${pet.prestigeLevel > 0 ? `<div class="text-purple-300 font-bold">Prestige ${pet.prestigeLevel}</div>` : ""}
                ${pet.shiny ? `<div class="text-yellow-300 font-bold">✨ Shiny</div>` : ""}
                <div class="w-full h-5 bg-gray-800 rounded-full overflow-hidden">
                    <div class="h-full bg-gradient-to-r from-red-400 to-red-500 transition-all duration-300" style="width: ${hpPercent}%"></div>
                </div>
                <div class="opacity-90 text-sm">HP ${pet.currentHP}/${maxHP}</div>
            `;
            card.onclick = () => this.selectPrestigePet(pet.id);
            grid.appendChild(card);
        });
    },

    selectPrestigePet(petId) {
        this.prestigePetId = petId;
        this.prestigeStep = 2;
        const pet = PetManager.pets.find(p => String(p.id) === String(petId)) || 
                    PetManager.storage.find(p => String(p.id) === String(petId));
        if (!pet) return;
        
        const template = PetTypes[pet.typeId];
        document.getElementById("prestigeStep").innerText = "Step 2: Select the material pet to consume (same race, same prestige level)";
        document.getElementById("prestigeInfo").innerHTML = `
            <h3>${template.emoji} ${PetManager.getEvolution(pet)}${pet.prestigeLevel > 0 ? ` ${this.toRoman(pet.prestigeLevel)}` : ""}</h3>
            <p>Level ${pet.level} | ${template.type.toUpperCase()}</p>
            ${pet.prestigeLevel > 0 ? `<p class="text-purple-300">Prestige ${pet.prestigeLevel}</p>` : "<p>No prestige yet</p>"}
        `;
        document.getElementById("prestigeInfo").classList.remove("hidden");
        document.getElementById("prestigeButtons").classList.remove("hidden");
        this.renderPrestigeStep2();
    },

    renderPrestigeStep2() {
        const grid = document.getElementById("prestigeGrid");
        grid.innerHTML = "";
        
        const pet1 = PetManager.pets.find(p => String(p.id) === String(this.prestigePetId)) || 
                     PetManager.storage.find(p => String(p.id) === String(this.prestigePetId));
        if (!pet1) return;
        
        const candidateIds = new Set();
        PetManager.pets.forEach(p => candidateIds.add(p.id));
        PetManager.storage.forEach(p => candidateIds.add(p.id));
        candidateIds.delete(this.prestigePetId);
        
        const template1 = PetTypes[pet1.typeId];
        const maxHP1 = PetManager.calculateMaxHP(template1, pet1.level, pet1);
        const hpPercent1 = (pet1.currentHP / maxHP1) * 100;
        
        Array.from(candidateIds).forEach(id => {
            const pet2 = PetManager.pets.find(p => String(p.id) === String(id)) || 
                         PetManager.storage.find(p => String(p.id) === String(id));
            if (!pet2 || pet2.typeId !== pet1.typeId) return;
            if (pet2.prestigeLevel !== pet1.prestigeLevel) return;
            if (pet2.currentHP <= 0) return;
            
            const template2 = PetTypes[pet2.typeId];
            const maxHP2 = PetManager.calculateMaxHP(template2, pet2.level, pet2);
            const hpPercent2 = (pet2.currentHP / maxHP2) * 100;
            
            const shinySuffix = pet2.shiny ? " ✨" : "";
            const tierBadge = `<span class="inline-block px-2.5 py-1 rounded-full text-xs m-0.5 ${this.getTierColorClass(pet2.tier)}">${pet2.tier}</span>`;
            
            const card = document.createElement("div");
            card.className = "bg-white/10 rounded-xl p-4 text-center cursor-pointer hover:bg-white/20 transition-all";
            card.innerHTML = `
                <h3>${template2.emoji} ${PetManager.getEvolution(pet2)}${shinySuffix} ${pet2.prestigeLevel > 0 ? this.toRoman(pet2.prestigeLevel) : ""}</h3>
                ${tierBadge}
                <span class="inline-block px-2.5 py-1 rounded-full text-xs m-0.5 ${this.getTypeColorClass(template2.type)}">${template2.type.toUpperCase()}</span>
                <div class="opacity-90 text-sm">Level ${pet2.level}</div>
                ${pet2.prestigeLevel > 0 ? `<div class="text-purple-300 font-bold">Prestige ${pet2.prestigeLevel}</div>` : ""}
                ${pet2.shiny ? `<div class="text-yellow-300 font-bold">✨ Shiny</div>` : ""}
                <div class="w-full h-5 bg-gray-800 rounded-full overflow-hidden">
                    <div class="h-full bg-gradient-to-r from-red-400 to-red-500 transition-all duration-300" style="width: ${hpPercent2}%"></div>
                </div>
                <div class="opacity-90 text-sm">HP ${pet2.currentHP}/${maxHP2}</div>
                <p class="text-xs text-red-300 mt-2">Will be consumed</p>
            `;
            card.onclick = () => this.selectMaterialPet(pet2.id);
            grid.appendChild(card);
        });
    },

    selectMaterialPet(petId) {
        this.prestigeMaterialId = petId;
        document.getElementById("prestigeStep").innerText = "Ready to fuse!";
        document.getElementById("prestigeInfo").classList.add("hidden");
        document.getElementById("prestigeGrid").innerHTML = "";
    },

    confirmPrestige() {
        if (!this.prestigePetId || !this.prestigeMaterialId) {
            this.showToast("Please select both pets!");
            return;
        }

        const validation = PetManager.canPrestige(this.prestigePetId, this.prestigeMaterialId);
        if (!validation.valid) {
            this.showToast(validation.reason);
            return;
        }
        
        const fuseBtn = document.querySelector('#prestigeButtons button');
        if (fuseBtn) fuseBtn.disabled = true;
        
        const result = PetManager.prestigeFuse(this.prestigePetId, this.prestigeMaterialId);
        
        if (fuseBtn) fuseBtn.disabled = false;
        
        if (result.success) {
            const pet = result.pet;
            const template = PetTypes[pet.typeId];
            this.showToast(`✨ Prestige ${pet.prestigeLevel} achieved! ${template.name} gained: +${pet.bonusStats.hp} HP | +${pet.bonusStats.attack} ATK | +${pet.bonusStats.defense} DEF | +${pet.bonusStats.speed} SPD | +${pet.bonusStats.special} SPC`);
            DataManager.save();
            this.closePrestigeOverlay();
            this.showScreen("mainScreen");
            this.renderPets();
            this.updateTeamPower();
        } else {
            this.showToast(result.reason);
        }
    },

    closePrestigeOverlay() {
        document.getElementById("prestigeOverlay").classList.add("hidden");
        this.prestigePetId = null;
        this.prestigeMaterialId = null;
        this.prestigeStep = 1;
    },

    // === CRAFTING ===
    setCraftingCategory(category) {
        if (!["all", "weapon", "armor", "ring", "item"].includes(category)) return;
        this.craftingCategory = category;
        this.renderCrafting();
    },

    renderCrafting() {
        const resourceGrid = document.getElementById("craftingResources");
        resourceGrid.innerHTML = "";
        const resourceItems = new Set([
            "woodStick", "rock", "leather", "ore", "herbs", "crystal", "darkRock", "fireEssence", "waterOrb", "electricSpark", "iceShard", "poisonVial", "darkFragment", "fairyDust", "psychicGem", "groundStone", "flyingFeather", "ghostEssence", "bugShell", "steelIngot", "fightingBand", "magicCrystal", "ancientScroll", "mysticRune", "starFragment", "moonStone", "sunStone", "thunderStone", "waterStone", "fireStone", "leafStone", "monsterHorn", "beastFur", "snakeScale", "birdWing", "wolfFang", "bearClaw", "spiderSilk", "turtleShell", "goldNugget", "silverOre", "platinumBar", "diamond", "ruby", "sapphire", "emerald", "topaz", "amethyst", "chaosOrb", "timeCrystal", "soulStone", "divineFeather", "voidEssence",
            ...Object.values(CraftingSystem.recipes).flatMap(recipe => Object.keys(recipe.cost)),
            ...Object.values(BossSystem.bosses).flatMap(boss => [
                ...Object.keys(boss.rewards.materials),
                ...Object.keys(boss.rewards.common)
            ])
        ]);
        const resourceEmojis = {
            woodStick: "🪵", rock: "🪨", leather: "🥾", ore: "⛏️",
            herbs: "🌿", crystal: "💎", darkRock: "🟣", fireEssence: "🔥",
            waterOrb: "💧", electricSpark: "⚡", iceShard: "❄️", poisonVial: "☠️",
            darkFragment: "🌑", fairyDust: "✨", psychicGem: "🔮", groundStone: "🏔️",
            flyingFeather: "🪶", ghostEssence: "👻", bugShell: "🐛", steelIngot: "🔩",
            fightingBand: "🥊", magicCrystal: "🌟", ancientScroll: "📜", mysticRune: "🔱",
            starFragment: "⭐", moonStone: "🌙", sunStone: "☀️", thunderStone: "⚡",
            waterStone: "💧", fireStone: "🔥", leafStone: "🍃", monsterHorn: "🦴",
            beastFur: "🐾", snakeScale: "🐍", birdWing: "🪶", wolfFang: "🐺",
            bearClaw: "🐻", spiderSilk: "🕸️", turtleShell: "🐢", goldNugget: "🥇",
            silverOre: "🥈", platinumBar: "⚪", diamond: "💎", ruby: "❤️",
            sapphire: "💙", emerald: "💚", topaz: "💛", amethyst: "💜",
            chaosOrb: "🌀", timeCrystal: "⏰", soulStone: "👻", divineFeather: "🕊️",
            voidEssence: "⬛"
        };
        resourceItems.forEach(itemId => {
            const count = Economy.inventory[itemId] || 0;
            if (count === 0) return;
            const card = document.createElement("div");
            card.className = "bg-white/10 rounded-xl p-2.5 text-center";
            card.innerHTML = `
                <div class="text-2xl">${resourceEmojis[itemId] || "📦"}</div>
                <div class="text-xs mt-1">${Economy.getItem(itemId)?.name || itemId}</div>
                <div class="text-yellow-400 font-bold text-sm">${count}</div>
            `;
            resourceGrid.appendChild(card);
        });

        const recipeGrid = document.getElementById("craftingRecipes");
        recipeGrid.innerHTML = "";
        document.querySelectorAll(".crafting-category-btn").forEach(button => {
            const isSelected = button.dataset.category === this.craftingCategory;
            button.classList.toggle("bg-blue-700", isSelected);
            button.classList.toggle("bg-gray-700", !isSelected);
            button.setAttribute("aria-selected", String(isSelected));
        });

        for (const [recipeId, recipe] of Object.entries(CraftingSystem.recipes)) {
            const equipment = EquipmentSystem.equipment[recipeId];
            const category = equipment?.type || "item";
            if (this.craftingCategory !== "all" && category !== this.craftingCategory) continue;

            const canCraft = CraftingSystem.canCraft(recipeId);
            const costText = Object.entries(recipe.cost).map(([itemId, qty]) => {
                const owned = Economy.inventory[itemId] || 0;
                const has = owned >= qty;
                const emojis = { woodStick: "🪵", rock: "🪨", leather: "🥾", ore: "⛏️", herbs: "🌿", crystal: "💎", darkRock: "🟣", fireEssence: "🔥", waterOrb: "💧", electricSpark: "⚡", iceShard: "❄️", poisonVial: "☠️", darkFragment: "🌑", fairyDust: "✨", psychicGem: "🔮", groundStone: "🏔️", flyingFeather: "🪶", ghostEssence: "👻", bugShell: "🐛", steelIngot: "🔩", fightingBand: "🥊", magicCrystal: "🌟", ancientScroll: "📜", mysticRune: "🔱", starFragment: "⭐", moonStone: "🌙", sunStone: "☀️", thunderStone: "⚡", waterStone: "💧", fireStone: "🔥", leafStone: "🍃", monsterHorn: "🦴", beastFur: "🐾", snakeScale: "🐍", birdWing: "🪶", wolfFang: "🐺", bearClaw: "🐻", spiderSilk: "🕸️", turtleShell: "🐢", goldNugget: "🥇", silverOre: "🥈", platinumBar: "⚪", diamond: "💎", ruby: "❤️", sapphire: "💙", emerald: "💚", topaz: "💛", amethyst: "💜", chaosOrb: "🌀", timeCrystal: "⏰", soulStone: "👻", divineFeather: "🕊️", voidEssence: "⬛" };
                return `<span class="${has ? "text-green-400" : "text-red-400"}">${emojis[itemId] || "📦"} ${qty}/${owned}</span>`;
            }).join(" ");

            const card = document.createElement("div");
            card.className = "bg-white/10 rounded-xl p-4 text-center";
            const typeLabel = equipment
                ? `${{ weapon: "⚔️ Weapon", armor: "🛡️ Armor", ring: "💍 Ring" }[equipment.type] || "Equipment"} | Tier ${equipment.tier}`
                : "📦 Item";
            const equipmentDetails = equipment
                ? `<p class="text-xs mt-2">${Object.entries(equipment.stats || {}).map(([stat, value]) => `+${value} ${stat.toUpperCase()}`).join(" | ")}</p>
                   <p class="text-xs opacity-70">${equipment.description}</p>`
                : "";
            card.innerHTML = `
                <h4>${recipe.name} <span class="text-xs opacity-60">${typeLabel}</span></h4>
                ${equipmentDetails}
                <div class="text-xs my-2 opacity-80">${costText}</div>
                <button onclick="UIManager.craftItem('${recipeId}')" ${canCraft ? "" : "disabled"} class="border-none rounded-xl px-4 py-2.5 cursor-pointer text-white m-1 transition-all duration-150 text-sm hover:-translate-y-0.5 ${canCraft ? "bg-yellow-800" : "bg-gray-600 opacity-50 cursor-not-allowed"}">Craft</button>
            `;
            recipeGrid.appendChild(card);
        }

        if (recipeGrid.children.length === 0) {
            recipeGrid.innerHTML = `<p class="col-span-full opacity-70">No ${this.craftingCategory === "item" ? "other item" : this.craftingCategory} recipes available.</p>`;
        }
    },

    craftItem(recipeId) {
        if (EquipmentSystem.equipment[recipeId]) {
            const result = EquipmentSystem.craftEquipment(recipeId);
            if (!result.success) {
                this.showToast(result.reason);
                return;
            }
            DataManager.updateQuestProgress("craft", recipeId);
            AchievementSystem.checkAchievement("craft10");
            AchievementSystem.checkAchievement("craft50");
            DataManager.save();
            this.renderCrafting();
            this.updateCurrency();
            return;
        }

        if (!CraftingSystem.canCraft(recipeId)) {
            this.showToast("Not enough resources!");
            return;
        }
        CraftingSystem.craft(recipeId);
        PlayerSystem.totalCrafts++;
        // Update quest progress for crafting
        DataManager.updateQuestProgress("craft", recipeId);
        AchievementSystem.checkAchievement("craft10");
        AchievementSystem.checkAchievement("craft50");
        DataManager.save();
        this.renderCrafting();
        this.updateCurrency();
    },

    // === AUTO EXPLORE ===
    openAutoExploreSetup() {
        if (PlayerSystem.level < 50) {
            this.showToast("Reach player level 50 to unlock Auto Explore!");
            return;
        }
        Exploration.autoExplore.active = false;
        Exploration.autoExplore.mode = "explore";
        Exploration.autoExplore.zoneId = null;
        Exploration.autoExplore.floorIndex = null;
        Exploration.autoExplore.petId = null;
        Exploration.autoExplore.bossId = null;
        Exploration.autoExplore.floorPage = 0;
        document.getElementById("autoExploreMode").value = "explore";
        document.getElementById("autoExploreWildSetup").classList.remove("hidden");
        document.getElementById("autoBossSetup").classList.add("hidden");
        document.getElementById("autoExplorePetSetup").classList.add("hidden");
        document.getElementById("autoExplorePetHeading").textContent = "Select Pet";
        document.getElementById("autoExploreStartBtn").textContent = "▶ Start Auto Explore";
        document.getElementById("autoExploreStartBtn").disabled = true;
        document.getElementById("autoExploreSpeed").value = String(Exploration.autoExplore.speedMultiplier || 1);
        document.getElementById("autoExploreOverlay").classList.remove("hidden");
        this.renderAutoExploreZones();
        document.getElementById("autoExploreInfo").innerHTML = "<p class='text-center opacity-80'>Step 1: Select a zone</p>";
    },

    setAutoExploreMode(mode) {
        if (mode !== "explore" && mode !== "boss") return;
        Exploration.autoExplore.mode = mode;
        Exploration.autoExplore.zoneId = null;
        Exploration.autoExplore.floorIndex = null;
        Exploration.autoExplore.petId = null;
        Exploration.autoExplore.bossId = null;
        document.getElementById("autoExploreStartBtn").disabled = true;
        document.getElementById("autoExplorePetSetup").classList.add("hidden");
        document.getElementById("autoExploreWildSetup").classList.toggle("hidden", mode === "boss");
        document.getElementById("autoBossSetup").classList.toggle("hidden", mode !== "boss");
        document.getElementById("autoExploreFloorNav").classList.add("hidden");
        document.getElementById("autoExploreFloorGrid").replaceChildren();
        if (mode === "boss") {
            this.renderAutoBosses();
            document.getElementById("autoExploreInfo").innerHTML = "<p class='text-center opacity-80'>Step 1: Select a boss to farm</p>";
        } else {
            this.renderAutoExploreZones();
            document.getElementById("autoExploreInfo").innerHTML = "<p class='text-center opacity-80'>Step 1: Select a zone</p>";
        }
    },

    renderAutoBosses() {
        const grid = document.getElementById("autoBossGrid");
        grid.replaceChildren();
        const bossKeys = Economy.inventory.bossKey || 0;

        for (const [bossId, boss] of Object.entries(BossSystem.bosses)) {
            const card = document.createElement("button");
            card.type = "button";
            card.className = `bg-white/10 rounded-xl p-4 text-center text-white cursor-pointer transition-all duration-150 hover:bg-white/20 ${bossKeys < boss.keyCost ? "opacity-70" : ""}`;
            card.innerHTML = `
                <div class="text-3xl">${boss.emoji}</div>
                <h4 class="font-bold">${boss.name}</h4>
                <p class="text-xs opacity-75">Lv ${boss.level} · Tier ${boss.tier}</p>
                <p class="text-xs ${bossKeys >= boss.keyCost ? "text-green-400" : "text-red-400"}">Costs ${boss.keyCost} 🔑 · You have ${bossKeys}</p>
            `;
            card.onclick = () => {
                Exploration.autoExplore.bossId = bossId;
                Exploration.autoExplore.petId = null;
                document.getElementById("autoExplorePetSetup").classList.remove("hidden");
                document.getElementById("autoExplorePetHeading").textContent = `Select a pet for ${boss.name}`;
                document.getElementById("autoExplorePetInfo").textContent = "";
                document.getElementById("autoExploreStartBtn").textContent = `▶ Farm ${boss.name}`;
                document.getElementById("autoExploreStartBtn").disabled = true;
                this.renderAutoExplorePets();
                document.getElementById("autoExploreInfo").innerHTML = `<p class='text-center opacity-80'>Step 2: Select a healthy pet for ${boss.name}</p>`;
            };
            grid.appendChild(card);
        }
    },

    renderAutoExploreZones() {
        const grid = document.getElementById("autoExploreZoneGrid");
        grid.innerHTML = "";
        for (const [zoneId, zone] of Object.entries(Exploration.zones)) {
            const isLocked = PlayerSystem.level < zone.unlockLevel;
            const card = document.createElement("div");
            card.className = `bg-white/10 rounded-xl p-4 text-center cursor-pointer transition-all duration-150 ${isLocked ? "opacity-50 cursor-not-allowed" : "hover:bg-white/12 hover:-translate-y-0.5"}`;
            card.innerHTML = `
                <div class="text-3xl">${zone.emoji}</div>
                <h4>${zone.name}</h4>
                <p class="text-xs opacity-70">Floors 1-${zone.maxFloor}</p>
                ${isLocked ? `<p class="text-red-400 text-xs">🔒 Lv ${zone.unlockLevel}</p>` : ""}
            `;
            if (!isLocked) {
                card.onclick = () => {
                    Exploration.autoExplore.zoneId = zoneId;
                    Exploration.autoExplore.floorPage = 0;
                    this.renderAutoExploreFloors(zoneId);
                    document.getElementById("autoExploreInfo").innerHTML = `<p class='text-center opacity-80'>Step 2: Select a floor in ${zone.emoji} ${zone.name}</p>`;
                };
            }
            grid.appendChild(card);
        }
    },

    renderAutoExploreFloors(zoneId) {
        const zone = Exploration.zones[zoneId];
        const grid = document.getElementById("autoExploreFloorGrid");
        grid.innerHTML = "";
        const floorsPerPage = 10;
        const totalPages = Math.ceil(zone.maxFloor / floorsPerPage);
        const page = Exploration.autoExplore.floorPage || 0;
        const startFloor = page * floorsPerPage + 1;
        const endFloor = Math.min(startFloor + floorsPerPage - 1, zone.maxFloor);
        for (let i = startFloor; i <= endFloor; i++) {
            const floorMin = (i - 1) * zone.floorSize + 1;
            const floorMax = i * zone.floorSize;
            const isLocked = PlayerSystem.level < floorMin;
            const isRecommended = PlayerSystem.level >= floorMin && PlayerSystem.level <= floorMax;
            const card = document.createElement("div");
            card.className = `bg-white/10 rounded-xl p-3 text-center cursor-pointer transition-all duration-150 ${isLocked ? "opacity-40 cursor-not-allowed" : "hover:bg-white/12 hover:-translate-y-0.5"} ${isRecommended ? "border-2 border-green-400" : ""}`;
            card.innerHTML = `
                <div class="font-bold">Floor ${i}</div>
                <div class="text-xs opacity-70">Lv ${floorMin}-${floorMax}</div>
                ${isLocked ? `<div class="text-red-400 text-xs">🔒 Lv ${floorMin}</div>` : ""}
                ${isRecommended ? `<div class="text-green-400 text-xs">⭐ Recommended</div>` : ""}
            `;
            if (!isLocked) {
                card.onclick = () => {
                    Exploration.autoExplore.floorIndex = i;
                    document.getElementById("autoExplorePetSetup").classList.remove("hidden");
                    this.renderAutoExplorePets();
                    document.getElementById("autoExploreInfo").innerHTML = `<p class='text-center opacity-80'>Step 3: Select a pet for ${zone.emoji} ${zone.name} Floor ${i} (Lv ${floorMin}-${floorMax})</p>`;
                };
            }
            grid.appendChild(card);
        }
        document.getElementById("autoExploreFloorNav").classList.remove("hidden");
        document.getElementById("autoExploreFloorPrev").disabled = page === 0;
        document.getElementById("autoExploreFloorNext").disabled = page >= totalPages - 1;
        document.getElementById("autoExploreFloorInfo").innerText = `Page ${page + 1}/${totalPages}`;
    },

    renderAutoExplorePets() {
        const grid = document.getElementById("autoExplorePetGrid");
        grid.replaceChildren();
        const zone = Exploration.zones[Exploration.autoExplore.zoneId];
        const selectedFloor = Exploration.autoExplore.floorIndex;
        const isBossMode = Exploration.autoExplore.mode === "boss";
        const floorMinLevel = !isBossMode && zone && selectedFloor
            ? (selectedFloor - 1) * zone.floorSize + 1
            : 1;
        PetManager.pets.forEach(pet => {
            if (pet.currentHP <= 0 || pet.level < floorMinLevel) return;
            const template = PetTypes[pet.typeId];
            const evolution = PetManager.getEvolution(pet);
            const maxHP = PetManager.calculateMaxHP(template, pet.level, pet);
            const hpPercent = (pet.currentHP / maxHP) * 100;
            const prestigeSuffix = pet.prestigeLevel > 0 ? (pet.prestigeLevel >= 10 ? ` [P${pet.prestigeLevel}]` : ` ${this.toRoman(pet.prestigeLevel)}`) : "";
            const tierBadge = `<span class="inline-block px-2.5 py-1 rounded-full text-xs m-0.5 ${this.getTierColorClass(pet.tier)}">${pet.tier}</span>`;
            const card = document.createElement("div");
            card.className = "bg-white/10 rounded-xl p-4 text-center cursor-pointer hover:bg-white/20 transition-all";
            card.innerHTML = `
                <h4>${template.emoji} ${evolution}${prestigeSuffix}</h4>
                ${tierBadge}
                <div class="text-sm">Level ${pet.level}</div>
                <div class="w-full h-3 bg-gray-800 rounded-full overflow-hidden">
                    <div class="h-full bg-gradient-to-r from-red-400 to-red-500" style="width: ${hpPercent}%"></div>
                </div>
                <div class="text-xs opacity-80">HP ${pet.currentHP}/${maxHP}</div>
            `;
            card.onclick = () => {
                Exploration.autoExplore.petId = pet.id;
                document.getElementById("autoExploreStartBtn").disabled = false;
                document.getElementById("autoExplorePetInfo").innerHTML = `<p class='text-center'>Selected: ${template.emoji} ${evolution}${prestigeSuffix} (Lv ${pet.level})</p>`;
            };
            grid.appendChild(card);
        });

        if (grid.children.length === 0) {
            grid.innerHTML = isBossMode
                ? `<p class="col-span-full opacity-75">No healthy pets are available to farm this boss.</p>`
                : `<p class="col-span-full opacity-75">No healthy pets are level ${floorMinLevel} or higher. Choose a lower floor or level up a pet first.</p>`;
        }
    },

    startAutoExplore() {
        if (Exploration.autoExplore.mode === "boss") {
            this.startAutoBossFarm();
            return;
        }
        if (!Exploration.autoExplore.zoneId || !Exploration.autoExplore.floorIndex || !Exploration.autoExplore.petId) {
            this.showToast("Please select zone, floor, and pet!");
            return;
        }
        const pet = PetManager.pets.find(p => String(p.id) === String(Exploration.autoExplore.petId));
        if (!pet || pet.currentHP <= 0) {
            this.showToast("Selected pet not found or has no HP!");
            return;
        }
        const zone = Exploration.zones[Exploration.autoExplore.zoneId];
        const floorMinLevel = zone
            ? (Exploration.autoExplore.floorIndex - 1) * zone.floorSize + 1
            : Infinity;
        if (pet.level < floorMinLevel) {
            this.showToast(`This floor requires a pet at least level ${floorMinLevel}. Choose a lower floor or level up this pet.`);
            return;
        }
        Exploration.autoExplore.active = true;
        document.getElementById("autoExploreOverlay").classList.add("hidden");
        const floatingBtn = document.getElementById("autoExploreFloatingStop");
        if (floatingBtn) floatingBtn.classList.remove("hidden");
        this.doExploreWithFloor(Exploration.autoExplore.zoneId, Exploration.autoExplore.floorIndex);
    },

    startAutoBossFarm() {
        const bossId = Exploration.autoExplore.bossId;
        const pet = PetManager.pets.find(p => String(p.id) === String(Exploration.autoExplore.petId));
        if (!bossId || !pet) {
            this.showToast("Please select a boss and a pet!");
            return;
        }
        if (pet.currentHP <= 0) {
            this.showToast("Selected pet has no HP!");
            return;
        }
        if (!BossSystem.canFightBoss(bossId)) {
            this.showToast("Not enough Boss Keys to start farming this boss!");
            return;
        }

        Exploration.autoExplore.active = true;
        this.setAutoExploreRunningUI(true);
        if (!BossSystem.startBossFight(bossId, pet)) {
            Exploration.autoExplore.active = false;
            BattleSystem.autoExploreActive = false;
            BattleSystem.autoExplorePetId = null;
            this.setAutoExploreRunningUI(false);
        }
    },

    setAutoExploreRunningUI(isRunning) {
        const overlay = document.getElementById("autoExploreOverlay");
        const floatingBtn = document.getElementById("autoExploreFloatingStop");
        if (overlay) overlay.classList.toggle("hidden", isRunning);
        if (floatingBtn) floatingBtn.classList.toggle("hidden", !isRunning);
    },

    startNextAutoBoss() {
        if (!Exploration.autoExplore.active || Exploration.autoExplore.mode !== "boss") return;

        const boss = BossSystem.bosses[Exploration.autoExplore.bossId];
        const pet = PetManager.pets.find(p => String(p.id) === String(Exploration.autoExplore.petId));
        if (!boss || !pet || pet.currentHP <= 0 || !BossSystem.canFightBoss(boss.id)) {
            const reason = !boss
                ? "Auto boss farming stopped: boss not found."
                : !pet || pet.currentHP <= 0
                    ? "Auto boss farming stopped: your pet has fainted."
                    : "Auto boss farming stopped: not enough Boss Keys for another fight.";
            this.stopAutoBossFarm(reason);
            return;
        }

        const speed = Math.min(5, Math.max(1, Number(Exploration.autoExplore.speedMultiplier) || 1));
        setTimeout(() => {
            if (!Exploration.autoExplore.active || Exploration.autoExplore.mode !== "boss") return;
            const currentPet = PetManager.pets.find(p => String(p.id) === String(Exploration.autoExplore.petId));
            if (!currentPet || currentPet.currentHP <= 0) {
                this.stopAutoBossFarm("Auto boss farming stopped: your pet has fainted.");
                return;
            }
            if (!BossSystem.canFightBoss(boss.id)) {
                this.stopAutoBossFarm("Auto boss farming stopped: not enough Boss Keys for another fight.");
                return;
            }
            if (!BossSystem.startBossFight(boss.id, currentPet)) {
                this.stopAutoBossFarm("Auto boss farming stopped because the next fight could not start.");
            }
        }, 1000 / speed);
    },

    stopAutoBossFarm(reason) {
        Exploration.autoExplore.active = false;
        BattleSystem.autoExploreActive = false;
        BattleSystem.autoExplorePetId = null;
        this.setAutoExploreRunningUI(false);
        this.showScreen("mainScreen");
        this.renderPets();
        this.updateCurrency();
        this.updateTeamPower();
        this.updatePlayerLevelDisplay();
        if (reason) this.showToast(reason);
    },

    startNextAutoExplore() {
        if (Exploration.autoExplore.mode === "boss") {
            this.startNextAutoBoss();
            return;
        }
        if (!Exploration.autoExplore.active) return;
        const zone = Exploration.zones[Exploration.autoExplore.zoneId];
        if (!zone) {
            this.stopAutoExplore("Zone not found");
            return;
        }
        const nextFloor = Exploration.autoExplore.floorIndex || 1;
        const speed = Math.min(5, Math.max(1, Number(Exploration.autoExplore.speedMultiplier) || 1));
        setTimeout(() => {
            if (!Exploration.autoExplore.active) return;
            this.doExploreWithFloor(Exploration.autoExplore.zoneId, nextFloor);
        }, 1000 / speed);
    },

    autoExploreFloorPrev() {
        const zoneId = Exploration.autoExplore.zoneId;
        const zone = Exploration.zones[zoneId];
        if (!zone) return;
        const floorsPerPage = 10;
        const totalPages = Math.ceil(zone.maxFloor / floorsPerPage);
        if (Exploration.autoExplore.floorPage > 0) {
            Exploration.autoExplore.floorPage--;
            this.renderAutoExploreFloors(zoneId);
        }
    },

    autoExploreFloorNext() {
        const zoneId = Exploration.autoExplore.zoneId;
        const zone = Exploration.zones[zoneId];
        if (!zone) return;
        const floorsPerPage = 10;
        const totalPages = Math.ceil(zone.maxFloor / floorsPerPage);
        if (Exploration.autoExplore.floorPage < totalPages - 1) {
            Exploration.autoExplore.floorPage++;
            this.renderAutoExploreFloors(zoneId);
        }
    },

    stopAutoExplore(reason) {
        Exploration.autoExplore.active = false;
        BattleSystem.autoExploreActive = false;
        BattleSystem.autoExplorePetId = null;
        const floatingBtn = document.getElementById("autoExploreFloatingStop");
        if (floatingBtn) floatingBtn.classList.add("hidden");
        const notifContainer = document.getElementById("autoExploreNotifications");
        if (notifContainer) notifContainer.classList.add("hidden");
        this.showScreen("mainScreen");
        if (reason) alert(reason || "Auto-explore stopped.");
    }
};

// Initialize game when DOM is loaded
document.addEventListener("DOMContentLoaded", async () => { await Game.init(); });
