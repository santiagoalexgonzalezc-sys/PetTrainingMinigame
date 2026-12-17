// ==================== BATTLE SYSTEM ====================
const BattleSystem = {
    petsDefeated: 0,
    active: false,
    battleId: 0,
    playerPet: null,
    enemyPet: null,
    hasSwitchedPet: false,
    battlePetTypes: [],
    isPlayerTurn: true,
    battleLog: [],
    turnCount: 0,
    playerAbilityCooldowns: {},
    paralyzed: null,
    bleeding: null,
    bleedDamage: 0,
    burning: null,
    burnDamage: 0,
    confused: null,
    burnDuration: { enemy: 0, player: 0 },
    shield: { enemy: { turns: 0, percent: 0 }, player: { turns: 0, percent: 0 } },
    poisoned: null,
    poisonDuration: { enemy: 0, player: 0 },
    isBossBattle: false,
    currentBoss: null,
    bossAbilityUsed: false,
    regrowthUsed: false,
    pendingAbilityStrike: null,
    enemyAbilityCooldowns: {},
    weather: "clear",

    scheduleBattleAction(action, delay = 1000, allowAfterBattle = false) {
        const battleId = this.battleId;
        const speed = Exploration.autoExplore.active
            ? Math.min(5, Math.max(1, Number(Exploration.autoExplore.speedMultiplier) || 1))
            : 1;
        return setTimeout(() => {
            if (this.battleId !== battleId || (!allowAfterBattle && !this.active)) return;
            action();
        }, delay / speed);
    },

    typeEffectiveness: {
        fire: { grass: 2, water: 0.5, ice: 2, fire: 0.5, dragon: 0.5, fairy: 2, dark: 1, normal: 1 },
        water: { fire: 2, grass: 0.5, ground: 2, water: 0.5, dragon: 0.5, normal: 1 },
        grass: { water: 2, fire: 0.5, ground: 2, grass: 0.5, dragon: 0.5, dark: 1, poison: 0.5, normal: 1 },
        electric: { water: 2, grass: 0.5, flying: 2, electric: 0.5, dragon: 0.5, normal: 1 },
        ice: { grass: 2, fire: 0.5, dragon: 2, ice: 0.5, fairy: 2, dark: 1, normal: 1 },
        psychic: { psychic: 0.5, dark: 0.5, fairy: 1, poison: 2, normal: 1 },
        dragon: { dragon: 2, fairy: 0, ice: 0.5, normal: 1 },
        dark: { psychic: 2, dark: 0.5, fairy: 0.5, ghost: 2, normal: 1 },
        fairy: { dragon: 2, dark: 2, fire: 0.5, ice: 0.5, poison: 0.5, normal: 1 },
        poison: { grass: 2, fairy: 2, poison: 0.5, ground: 0.5, rock: 0.5, ghost: 0.5, steel: 0, normal: 1 },
        normal: { rock: 0.5, ghost: 0, steel: 0.5, dark: 1, fairy: 1 }
    },

    specialMaterialDrops: {
        fire: ["fireEssence"],
        water: ["waterOrb", "turtleShell"],
        electric: ["electricSpark", "steelIngot", "thunderShard", "flyingFeather"],
        grass: ["snakeScale", "magicCrystal", "mysticRune", "starFragment"],
        poison: ["snakeScale", "beastFur"],
        ice: ["turtleShell", "divineFeather"],
        normal: ["beastFur", "monsterHorn"],
        dragon: ["dragonScale", "monsterHorn", "steelIngot"],
        dark: ["chaosOrb", "soulStone", "obsidianBlade", "ancientRune"],
        psychic: ["timeCrystal", "chaosOrb", "mysticRune", "starFragment"],
        fairy: ["magicCrystal", "divineFeather", "starFragment"]
    },

    specialMaterialDropChances: {
        fireEssence: 0.10,
        waterOrb: 0.10,
        dragonScale: 0.05
    },

    primaryMaterialDrops: {
        grass: "woodStick",
        ice: "rock",
        normal: "leather",
        electric: "ore",
        poison: "herbs",
        fairy: "crystal",
        dark: "darkRock"
    },

    zoneMaterialDrops: {
        forest: "herbs",
        cave: "ore",
        lake: "leather",
        mountain: "crystal",
        desert: "leather",
        ocean: "crystal",
        volcano: "darkRock",
        swamp: "herbs",
        sky: "crystal",
        toxicMarsh: "herbs"
    },

    dropSpecialMaterials(element, chanceBonus = 0) {
        const materials = this.specialMaterialDrops[element] || [];
        for (const material of materials) {
            const baseChance = this.specialMaterialDropChances[material] ?? 0.05;
            if (Math.random() < Math.min(1, baseChance + chanceBonus)) {
                Economy.inventory[material] = (Economy.inventory[material] || 0) + 1;
                const name = material.replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/^./, c => c.toUpperCase());
                this.addLog(`✨ Found 1x ${name} (${Math.round(baseChance * 100)}% base chance)!`);
            }
        }
    },

    startBattle(playerPet, enemyPet) {
        if (!playerPet || !enemyPet || !playerPet.stats || !enemyPet.stats) {
            console.error("Invalid battle state - missing pet or stats:", playerPet, enemyPet);
            return;
        }

        this.battleId++;
        if (Exploration.autoExplore.active) {
            const autoPet = PetManager.pets.find(p => String(p.id) === String(Exploration.autoExplore.petId));
            if (!autoPet || autoPet.currentHP <= 0) {
                Exploration.autoExplore.active = false;
                BattleSystem.autoExploreActive = false;
                BattleSystem.autoExplorePetId = null;
                UIManager.showToast("Auto-explore pet not found or fainted!");
                UIManager.showScreen("mainScreen");
                return;
            }
        }

        this.active = true;
        this.playerPet = { ...playerPet };
        this.enemyPet = { ...enemyPet };
        this.hasSwitchedPet = false;
        this.battlePetTypes = [PetTypes[playerPet.typeId]?.type].filter(Boolean);
        this.battleLog = [];
        this.playerStatMods = { attack: 0, defense: 0, speed: 0, special: 0 };
        this.enemyStatMods = { attack: 0, defense: 0, speed: 0, special: 0 };
        this.turnCount = 0;
        this.playerAbilityCooldowns = {};
        this.paralyzed = null;
        this.bleeding = null;
        this.bleedDamage = 0;
        this.burning = null;

        // Set battle background
        UIManager.setZoneBackground("battle");
        this.burnDamage = 0;
        this.confused = null;
        this.burnDuration = { enemy: 0, player: 0 };
        this.shield = { enemy: { turns: 0, percent: 0 }, player: { turns: 0, percent: 0 } };
        this.poisoned = null;
        this.poisonDuration = { enemy: 0, player: 0 };
        this.autoExploreActive = Exploration.autoExplore.active;
        this.autoExplorePetId = Exploration.autoExplore.petId;
        this.bossAbilityUsed = false;
        this.regrowthUsed = false;
        this.pendingAbilityStrike = null;
        this.enemyAbilityCooldowns = {};
        this.weather = this.rollWeather();

        // Determine who goes first by speed
        const playerSpeed = this.playerPet.stats.speed;
        const enemySpeed = this.enemyPet.stats.speed;
        this.isPlayerTurn = playerSpeed >= enemySpeed;
        this.applyWeatherEffects();

        this.addLog(`Battle started! ${this.getPetName(this.playerPet)} vs ${this.getPetName(this.enemyPet)}`);
        this.addLog(`Weather: ${this.weatherName()}!`);
        if (!this.isPlayerTurn) {
            this.addLog("Enemy attacks first!");
        }
        
        UIManager.updateBattleScreen();
        
        // If player goes first and auto-explore is on, play immediately
        if (this.isPlayerTurn && this.autoExploreActive) {
            this.scheduleBattleAction(() => this.autoPlayTurn());
        } else if (!this.isPlayerTurn) {
            this.scheduleBattleAction(() => this.enemyTurn());
        }
    },

    switchPet(newPet) {
        if (!this.active || !this.isPlayerTurn || !newPet || newPet.currentHP <= 0) return false;

        const partyPet = PetManager.pets.find(pet => String(pet.id) === String(newPet.id));
        if (!partyPet || String(partyPet.id) === String(this.playerPet?.id)) return false;

        // Save current pet HP
        const actualCurrentPet = PetManager.pets.find(p => String(p.id) === String(this.playerPet.id));
        if (actualCurrentPet) {
            actualCurrentPet.currentHP = this.playerPet.currentHP;
        }
        
        // Switch to new pet
        this.hasSwitchedPet = true;
        this.isPlayerTurn = false;
        this.playerPet = { ...partyPet };
        const switchedPetType = PetTypes[this.playerPet.typeId]?.type;
        if (switchedPetType && !this.battlePetTypes.includes(switchedPetType)) {
            this.battlePetTypes.push(switchedPetType);
        }
        this.addLog(`${this.getPetName(this.playerPet)} was sent out!`);
        
        // Trigger switch abilities
        PassiveSystem.triggerSwitchPassive(this.playerPet, this.enemyPet, this);
        
        UIManager.updateBattleScreen();
        
        // Enemy gets their turn after switch
        this.scheduleBattleAction(() => this.enemyTurn());
        return true;
    },

    rollWeather() {
        const zoneId = Exploration.currentFloor?.zoneId;
        const pools = {
            ocean: ["rain", "rain", "rain", "clear", "sun"],
            lake: ["rain", "rain", "clear", "sun", "hail"],
            swamp: ["rain", "rain", "clear", "hail", "snow"],
            toxicMarsh: ["rain", "rain", "clear", "hail", "snow"],
            volcano: ["sun", "sun", "sun", "clear", "hail"],
            desert: ["sun", "sun", "clear", "hail", "snow"],
            mountain: ["hail", "snow", "clear", "rain"],
            cave: ["hail", "snow", "clear", "sun"],
            sky: ["hail", "clear", "rain", "sun", "snow"],
            darkforest: ["snow", "clear", "rain"]
        };
        const pool = pools[zoneId] || ["clear", "clear", "clear", "clear", "rain", "sun", "hail", "snow"];
        return pool[Math.floor(Math.random() * pool.length)];
    },

    weatherName() {
        return { clear: "Clear Skies", rain: "Rain", sun: "Sunshine", hail: "Hail", snow: "Snowfall" }[this.weather] || "Clear Skies";
    },

    applyWeatherEffects() {
        const triggers = [
            { weather: "rain", passive: "Speed doubles in rain" },
            { weather: "hail", passive: "Speed doubles in hail" },
            { weather: "sun", passive: "Speed doubles in sunlight" }
        ];
        for (const { weather, passive } of triggers) {
            if (this.weather !== weather) continue;
            for (const [pet, mods] of [[this.playerPet, this.playerStatMods], [this.enemyPet, this.enemyStatMods]]) {
                const template = PetTypes[pet.typeId];
                if (template?.passive?.includes(passive) && mods.speed < 6) {
                    mods.speed = Math.min(6, mods.speed + 1);
                    this.addLog(`🌦️ ${this.getPetName(pet)}'s weather passive activated! (+1 Speed)`);
                }
            }
        }
    },

    getPetName(pet) {
        return PetManager.getEvolution(pet);
    },

    getTypeEffectiveness(attackerType, defenderType) {
        const effectiveness = this.typeEffectiveness[attackerType];
        if (!effectiveness) return 1;
        return effectiveness[defenderType] ?? 1;
    },

    getEquipmentDamageMultiplier(attacker, attackType) {
        const specificBonus = EquipmentSystem.getBonus(attacker, `${attackType}Damage`);
        const elementalBonus = EquipmentSystem.getBonus(attacker, "elementalDamage");
        return (specificBonus || 1) * (1 + elementalBonus);
    },

    getEquipmentEvasionChance(pet) {
        const template = PetTypes[pet.typeId];
        const passiveEvasion = template?.passive?.includes("Fast feet") ? 0.1 : 0;
        const snowCloak = template?.passive?.includes("Snow Cloak") && this.weather === "snow" ? 0.1 : 0;
        return Math.min(1, passiveEvasion + snowCloak + EquipmentSystem.getBonus(pet, "evasion"));
    },

    shouldDodge(pet) {
        const evasionChance = this.getEquipmentEvasionChance(pet);
        return evasionChance > 0 && Math.random() < evasionChance;
    },

    applyEquipmentDamageReduction(damage, defender) {
        const reduction = Math.min(1, EquipmentSystem.getBonus(defender, "damageReduction"));
        return Math.floor(damage * (1 - reduction));
    },

    getPetAbilities() {
        const template = PetTypes[this.playerPet?.typeId];
        if (!template) return [];
        if (template.abilities) return template.abilities;
        return template.ability ? [template.ability] : [];
    },

    getAbilityCooldown(ability) {
        return this.playerAbilityCooldowns[ability.name] || 0;
    },

    regeneratePlayerPet() {
        const template = PetTypes[this.playerPet.typeId];
        const maxHP = template ? PetManager.calculateMaxHP(template, this.playerPet.level, this.playerPet) : 0;

        const regeneration = EquipmentSystem.getBonus(this.playerPet, "hpRegeneration");
        if (regeneration > 0 && maxHP > 0) {
            const healAmount = Math.max(1, Math.floor(maxHP * regeneration));
            this.playerPet.currentHP = Math.min(maxHP, this.playerPet.currentHP + healAmount);
        }

        // Tide Pools - heals 3% max HP each turn (doubled in rain)
        if (template && template.passive && template.passive.includes("Tide Pools") && maxHP > 0) {
            const healAmount = Math.floor(maxHP * (this.weather === "rain" ? 0.06 : 0.03));
            const actualHeal = Math.min(maxHP, this.playerPet.currentHP + healAmount) - this.playerPet.currentHP;
            if (actualHeal > 0) {
                this.playerPet.currentHP += actualHeal;
                this.addLog(`🌊 ${template.name}'s Tide Pools healed ${actualHeal} HP!`);
            }
        }
    },

    calculateDamage(attacker, defender) {
        const attackerTemplate = PetTypes[attacker.typeId];
        const defenderTemplate = PetTypes[defender.typeId];
        
        // Apply stat modifiers
        const attackerMods = attacker === this.playerPet ? this.playerStatMods : this.enemyStatMods;
        const defenderMods = defender === this.playerPet ? this.playerStatMods : this.enemyStatMods;
        
        const attackMod = Math.pow(1.25, attackerMods.attack);
        const defenseMod = Math.pow(1.25, defenderMods.defense);
        
        const attack = Math.floor(attacker.stats.attack * attackMod);
        const defense = Math.floor(defender.stats.defense * defenseMod);
        
        const offensiveStat = attack;

        // Corrosion - Poison pets ignore half of the enemy's defense
        let effectiveDefense = defense;
        if (attackerTemplate.type === "poison" && attackerTemplate.passive && attackerTemplate.passive.includes("Corrosion")) {
            effectiveDefense = Math.floor(defense / 2);
        }

        // Prevent division by zero
        const safeDefense = Math.max(1, effectiveDefense);
        let damage = Math.floor((offensiveStat * 40) / safeDefense);
        
        // Type effectiveness
        const typeMult = this.getTypeEffectiveness(attackerTemplate.type, defenderTemplate.type);
        damage = Math.floor(damage * typeMult);
        damage = Math.floor(damage * this.getEquipmentDamageMultiplier(attacker, attackerTemplate.type));
        
        // Critical hit (10% chance, increased by speed)
        const critChance = 0.1 + (attacker.stats.speed / 500) + EquipmentSystem.getBonus(attacker, "critChance");
        const isCrit = Math.random() < critChance;
        if (isCrit) {
            damage = Math.floor(damage * 1.5);
            UIManager.triggerScreenShake();
        }
        
        // Random variance (0.85-1.0)
        damage = Math.floor(damage * (0.85 + Math.random() * 0.15));
        
        // Apply passive multiplier
        const passiveMultiplier = PassiveSystem.getPassiveMultiplier(attacker, defender);
        damage = Math.floor(damage * passiveMultiplier);

        // Weather effects on fire-type attacks
        if (attackerTemplate.type === "fire") {
            if (this.weather === "sun") damage = Math.floor(damage * 1.15);
            else if (this.weather === "rain") damage = Math.floor(damage * 0.85);
        }

        // Reduce all damage by 75% for fairer battles
        damage = Math.floor(damage * 0.25);
        
        // Apply shield reduction if defender has active shield
        const defenderIsPlayer = defender === this.playerPet;
        const defenderShield = defenderIsPlayer ? this.shield.player : this.shield.enemy;
        if (defenderShield.turns > 0) {
            damage = Math.floor(damage * (1 - defenderShield.percent));
        }
        damage = this.applyEquipmentDamageReduction(damage, defender);

        // Boss passive abilities
        if (this.isBossBattle && defender === this.enemyPet && this.currentBoss) {
            const bossTemplate = PetTypes[this.currentBoss.typeId];
            if (bossTemplate) {
                // Magma Shield - 15% damage reflection
                if (bossTemplate.passive && bossTemplate.passive.includes("Magma Shield")) {
                    const reflectedDamage = Math.floor(damage * 0.15);
                    if (reflectedDamage > 0 && attacker === this.playerPet) {
                        attacker.currentHP = Math.max(0, attacker.currentHP - reflectedDamage);
                        this.addLog(`${this.currentBoss.name}'s Magma Shield reflected ${reflectedDamage} damage!`);
                    }
                }

                // Thorn Armor - 10% damage to attacker on hit
                if (bossTemplate.passive && bossTemplate.passive.includes("Thorn Armor")) {
                    const thornDamage = Math.floor(damage * 0.10);
                    if (thornDamage > 0 && attacker === this.playerPet) {
                        attacker.currentHP = Math.max(0, attacker.currentHP - thornDamage);
                        this.addLog(`${this.currentBoss.name}'s Thorn Armor dealt ${thornDamage} damage!`);
                    }
                }

                // Prism Beam - +25% damage, ignores 25% defense
                if (bossTemplate.ability && bossTemplate.ability.name === "Prism Beam" && attacker === this.enemyPet) {
                    damage = Math.floor(damage * 1.25);
                    this.addLog(`${this.currentBoss.name}'s Prism Beam boosted damage!`);
                }

                // Inferno Rage - +50% damage when HP below 50%
                if (bossTemplate.ability && bossTemplate.ability.name === "Inferno Rage" && attacker === this.enemyPet) {
                    const maxHP = PetManager.calculateMaxHP(bossTemplate, this.enemyPet.level, this.enemyPet);
                    if (this.enemyPet.currentHP / maxHP < 0.5) {
                        damage = Math.floor(damage * 1.5);
                        this.addLog(`${this.currentBoss.name}'s Inferno Rage activated!`);
                    }
                }
            }
        }

        return { damage, isCrit, typeMult };
    },

    playerTurn() {
         if (!this.active || !this.isPlayerTurn) return;
         
         this.regeneratePlayerPet();
         this.turnCount++;
         for (const abilityName in this.playerAbilityCooldowns) {
             if (this.playerAbilityCooldowns[abilityName] > 0) {
                 this.playerAbilityCooldowns[abilityName]--;
             }
         }
         
          // Check if player is confused
          if (this.confused === "player") {
              this.addLog(`${this.getPetName(this.playerPet)} is confused and can't move!`);
              this.confused = null;
              this.isPlayerTurn = false;
              UIManager.updateBattleScreen();
              this.scheduleBattleAction(() => this.enemyTurn());
              return;
          }
          
          // Delayed strikes from the enemy land before the player acts
          if (this.pendingAbilityStrike && this.pendingAbilityStrike.side === "enemy" && this.pendingAbilityStrike.damage > 0) {
              this.playerPet.currentHP = Math.max(0, this.playerPet.currentHP - this.pendingAbilityStrike.damage);
              this.addLog(`🔮 ${this.pendingAbilityStrike.name} hits ${this.getPetName(this.playerPet)} for ${this.pendingAbilityStrike.damage} damage!`);
              this.pendingAbilityStrike = null;
              if (this.playerPet.currentHP <= 0) {
                  UIManager.updateBattleScreen();
                  this.endBattle(false);
                  return;
              }
          }

          this.attack(this.playerPet, this.enemyPet, true);
         
         if (this.enemyPet.currentHP <= 0) {
             this.endBattle(true);
             return;
         }
         
         this.isPlayerTurn = false;
         UIManager.updateBattleScreen();
         
         // Check if enemy is paralyzed
         if (this.paralyzed) {
             this.addLog(`${this.getPetName(this.enemyPet)} is paralyzed! It can't move!`);
             this.paralyzed = false;
             UIManager.updateBattleScreen();
             
             // Player gets another turn
             this.isPlayerTurn = true;
             this.scheduleBattleAction(() => {
                 UIManager.updateBattleScreen();
                 if (this.autoExploreActive) {
                     this.autoPlayTurn();
                 }
             }, 500);
             return;
         }
         
         // Enemy attacks after delay
         this.scheduleBattleAction(() => this.enemyTurn());
     },
     
    enemyTurn() {
          if (!this.active || this.isPlayerTurn) return;

          // Tide Pools - enemy passive heal (3% max HP each turn)
          const enemyTemplate = PetTypes[this.enemyPet.typeId];
          if (enemyTemplate && enemyTemplate.passive && enemyTemplate.passive.includes("Tide Pools")) {
              const maxHP = PetManager.calculateMaxHP(enemyTemplate, this.enemyPet.level, this.enemyPet);
              const healAmount = Math.floor(maxHP * (this.weather === "rain" ? 0.06 : 0.03));
              const actualHeal = Math.min(maxHP, this.enemyPet.currentHP + healAmount) - this.enemyPet.currentHP;
              if (actualHeal > 0) {
                  this.enemyPet.currentHP += actualHeal;
                  this.addLog(`🌊 ${enemyTemplate.name}'s Tide Pools healed ${actualHeal} HP!`);
              }
          }

          for (const abilityName in this.enemyAbilityCooldowns) {
              if (this.enemyAbilityCooldowns[abilityName] > 0) {
                  this.enemyAbilityCooldowns[abilityName]--;
              }
          }

          // Check if enemy is confused
          if (this.confused === "enemy") {
              this.addLog(`${this.getPetName(this.enemyPet)} is confused and can't move!`);
              this.confused = null;
              this.isPlayerTurn = true;
              UIManager.updateBattleScreen();
              this.scheduleBattleAction(() => {
                  UIManager.updateBattleScreen();
                  if (this.autoExploreActive) {
                      this.autoPlayTurn();
                  }
              }, 500);
              return;
          }

          // Boss abilities at start of enemy turn
          if (this.isBossBattle && this.currentBoss) {
              const bossTemplate = PetTypes[this.currentBoss.typeId];
              if (bossTemplate) {
                  // Tidal Wave - Heals 10% HP each turn
                  if (bossTemplate.passive && bossTemplate.passive.includes("Tidal Wave")) {
                      const maxHP = PetManager.calculateMaxHP(bossTemplate, this.enemyPet.level, this.enemyPet);
                      const healAmount = Math.floor(maxHP * 0.10);
                      this.enemyPet.currentHP = Math.min(maxHP, this.enemyPet.currentHP + healAmount);
                      this.addLog(`${this.currentBoss.name}'s Tidal Wave healed ${healAmount} HP!`);
                  }

                  // Toxic Cloud - 5% max HP damage per turn
                  if (bossTemplate.passive && bossTemplate.passive.includes("Toxic Cloud")) {
                      const maxHP = PetManager.calculateMaxHP(PetTypes[this.playerPet.typeId], this.playerPet.level, this.playerPet);
                      const toxicDamage = Math.floor(maxHP * 0.05);
                      this.playerPet.currentHP = Math.max(0, this.playerPet.currentHP - toxicDamage);
                      this.addLog(`${this.currentBoss.name}'s Toxic Cloud dealt ${toxicDamage} damage!`);
                  }

                  // Pressure - Reduces enemy speed by 25%
                  if (bossTemplate.ability && bossTemplate.ability.name === "Pressure") {
                      this.playerStatMods.speed = Math.min(6, this.playerStatMods.speed - 1);
                      this.addLog(`${this.currentBoss.name}'s Pressure reduced your speed!`);
                  }

                  // Soul Drain - Reduces enemy attack by 10%
                  if (bossTemplate.ability && bossTemplate.ability.name === "Soul Drain") {
                      this.playerStatMods.attack = Math.min(6, this.playerStatMods.attack - 1);
                      this.addLog(`${this.currentBoss.name}'s Soul Drain reduced your attack!`);
                  }

                  // Ancient Power - +15% to all stats (one-time use)
                  if (bossTemplate.ability && bossTemplate.ability.name === "Ancient Power" && !this.bossAbilityUsed) {
                      this.enemyStatMods.attack = Math.min(6, this.enemyStatMods.attack + 1);
                      this.enemyStatMods.defense = Math.min(6, this.enemyStatMods.defense + 1);
                      this.enemyStatMods.speed = Math.min(6, this.enemyStatMods.speed + 1);
                      this.enemyStatMods.special = Math.min(6, this.enemyStatMods.special + 1);
                      this.bossAbilityUsed = true;
                      this.addLog(`${this.currentBoss.name}'s Ancient Power boosted all stats!`);
                  }

                  // Chain Lightning - 20% chance to attack twice
                  if (bossTemplate.passive && bossTemplate.passive.includes("Chain Lightning") && Math.random() < 0.20) {
                      this.addLog(`${this.currentBoss.name}'s Chain Lightning triggered!`);
                      this.attack(this.enemyPet, this.playerPet, false);
                      if (this.playerPet.currentHP <= 0) {
                          this.endBattle(false);
                          return;
                      }
                  }

                  // Shadow Clone - 15% chance to create attacking copy
                  if (bossTemplate.passive && bossTemplate.passive.includes("Shadow Clone") && Math.random() < 0.15) {
                      this.addLog(`${this.currentBoss.name}'s Shadow Clone appeared!`);
                      this.attack(this.enemyPet, this.playerPet, false);
                      if (this.playerPet.currentHP <= 0) {
                          this.endBattle(false);
                          return;
                      }
                  }

                  // Crystal Prison - 15% freeze chance for 1 turn
                  if (bossTemplate.passive && bossTemplate.passive.includes("Crystal Prison") && Math.random() < 0.15) {
                      this.confused = "player";
                      this.addLog(`${this.currentBoss.name}'s Crystal Prison froze you!`);
                  }

                  // Static Field - 20% chance to paralyze for 1 turn
                  if (bossTemplate.ability && bossTemplate.ability.name === "Static Field" && Math.random() < 0.20) {
                      this.confused = "player";
                      this.addLog(`${this.currentBoss.name}'s Static Field paralyzed you!`);
                  }

                  // Regrowth - Revives once at 25% HP
                  if (bossTemplate.ability && bossTemplate.ability.name === "Regrowth" && !this.regrowthUsed) {
                      const maxHP = PetManager.calculateMaxHP(bossTemplate, this.enemyPet.level, this.enemyPet);
                      if (this.enemyPet.currentHP <= 0) {
                          this.enemyPet.currentHP = Math.floor(maxHP * 0.25);
                          this.regrowthUsed = true;
                          this.addLog(`${this.currentBoss.name}'s Regrowth revived it at 25% HP!`);
                      }
                  }
              }
          }

          // Delayed ability strikes (e.g. Future Sight) land before the enemy attacks
          if (this.pendingAbilityStrike && this.pendingAbilityStrike.side !== "enemy" && this.pendingAbilityStrike.damage > 0) {
              this.enemyPet.currentHP = Math.max(0, this.enemyPet.currentHP - this.pendingAbilityStrike.damage);
              this.addLog(`🔮 ${this.pendingAbilityStrike.name} hits ${this.getPetName(this.enemyPet)} for ${this.pendingAbilityStrike.damage} damage!`);
              this.pendingAbilityStrike = null;
              if (this.enemyPet.currentHP <= 0) {
                  UIManager.updateBattleScreen();
                  this.endBattle(true);
                  return;
              }
          }

          // Wild pets can use their abilities (bosses use their dedicated logic above)
          let enemyUsedAbility = false;
          if (!this.isBossBattle) {
              const readyEnemyAbility = this.getEnemyPetAbilities().find(a => (this.enemyAbilityCooldowns[a.name] || 0) === 0);
              if (readyEnemyAbility && Math.random() < 0.65) {
                  this.useEnemyAbility(readyEnemyAbility);
                  enemyUsedAbility = true;
              }
          }

          if (!enemyUsedAbility) {
              this.attack(this.enemyPet, this.playerPet, false);
          }

         if (this.playerPet.currentHP <= 0) {
             this.endBattle(false);
             return;
         }

         this.isPlayerTurn = true;
         UIManager.updateBattleScreen();

         if (this.autoExploreActive) {
             this.scheduleBattleAction(() => this.autoPlayTurn());
         }
    },

    autoPlayTurn() {
        if (!this.active || !this.isPlayerTurn) return;
        const readyAbility = this.getPetAbilities().find(a => this.getAbilityCooldown(a) === 0);
        if (readyAbility) {
            this.useAbility(readyAbility.name);
        } else {
            this.playerTurn();
        }
    },

    attack(attacker, defender, isPlayerAttacker) {
         const attackerTemplate = PetTypes[attacker.typeId];
         const defenderTemplate = PetTypes[defender.typeId];
        if (this.shouldDodge(defender)) {
            const defenderName = this.getPetName(defender);
            this.addLog(`${defenderName} dodged the attack!`);
            UIManager.updateBattleScreen();
            return;
        }
        
        const result = this.calculateDamage(attacker, defender);
        defender.currentHP = Math.max(0, defender.currentHP - result.damage);
        
        const attackerName = this.getPetName(attacker);
        const defenderName = this.getPetName(defender);
        
        let logText = `${attackerName} deals ${result.damage} damage to ${defenderName}`;
        if (result.isCrit) logText += " (CRITICAL!)";
        if (result.typeMult === 0) logText = `${attackerName}'s attack had no effect on ${defenderName}!`;
        else if (result.typeMult > 1) logText += " (Super effective!)";
        else if (result.typeMult < 1) logText += " (Not very effective)";
        
        this.addLog(logText);
          UIManager.updateBattleScreen();
          
          // Apply bleed damage after each attack
          this.applyBleedDamage();
          
        // Apply burn damage after each attack
           this.applyBurnDamage();
           
        // Sanguine Drain - heals a portion of damage dealt as HP (dark type passive)
            if (attackerTemplate.passive && attackerTemplate.passive.includes("Sanguine Drain") && attackerTemplate.type === "dark") {
               const healAmount = Math.floor(result.damage * 0.15 * (1 + EquipmentSystem.getBonus(attacker, "healingBonus")));
               if (healAmount > 0) {
                   attacker.currentHP = Math.min(PetManager.calculateMaxHP(attackerTemplate, attacker.level, attacker), attacker.currentHP + healAmount);
                   this.addLog(`🩸 ${this.getPetName(attacker)} heals ${healAmount} HP from Sanguine Drain!`);
               }
           }
           
           // Decrement shield durations after each attack
          if (this.shield.player.turns > 0) {
              this.shield.player.turns--;
              if (this.shield.player.turns <= 0) {
                  this.shield.player = { turns: 0, percent: 0 };
              }
          }
          if (this.shield.enemy.turns > 0) {
              this.shield.enemy.turns--;
              if (this.shield.enemy.turns <= 0) {
                  this.shield.enemy = { turns: 0, percent: 0 };
              }
          }
          
          // Apply poison damage after each attack
          this.applyPoisonDamage();
      },
      
      applyBleedDamage() {
         if (this.bleeding && this.bleedDamage > 0 && this.active) {
             const bleedDmg = Math.max(1, Math.floor(this.bleedDamage * 0.25));
             const target = this.bleeding === "enemy" ? this.enemyPet : this.playerPet;
             const targetName = this.bleeding === "enemy" ? this.getPetName(this.enemyPet) : this.getPetName(this.playerPet);
             target.currentHP = Math.max(0, target.currentHP - bleedDmg);
             this.addLog(`🩸 Bleeding deals ${bleedDmg} damage to ${targetName}!`);
             UIManager.updateBattleScreen();
             if (target.currentHP <= 0) {
                 if (this.bleeding === "enemy") {
                     this.endBattle(true);
                 } else {
                     this.endBattle(false);
                 }
             }
         }
     },

    applyBurnDamage() {
          if (this.burning && this.burnDamage > 0 && this.active) {
              const burningTarget = this.burning;
              const target = burningTarget === "enemy" ? this.enemyPet : this.playerPet;
              const targetName = this.getPetName(target);
              const side = burningTarget === "enemy" ? "enemy" : "player";
              if (this.burnDuration[side] > 0) {
                  const burnDmg = Math.max(1, Math.floor(this.burnDamage * 0.25));
                  target.currentHP = Math.max(0, target.currentHP - burnDmg);
                  this.addLog(`🔥 Burning deals ${burnDmg} damage to ${targetName}!`);
                  this.burnDuration[side]--;
                  if (this.burnDuration[side] <= 0) {
                      this.burning = null;
                      this.burnDamage = 0;
                  }
                  UIManager.updateBattleScreen();
                  if (target.currentHP <= 0) {
                      if (burningTarget === "enemy") {
                          this.endBattle(true);
                      } else {
                          this.endBattle(false);
                      }
                  }
          } else {
              this.burning = null;
              this.burnDamage = 0;
          }
      }
      },

      applyPoisonDamage() {
          if (this.poisoned && this.active) {
              const poisonedTarget = this.poisoned;
              const side = poisonedTarget === "enemy" ? "enemy" : "player";
              const target = poisonedTarget === "enemy" ? this.enemyPet : this.playerPet;
              const targetName = this.getPetName(target);
              if (this.poisonDuration[side] > 0) {
                  const maxHP = PetManager.calculateMaxHP(PetTypes[target.typeId], target.level, target);
                  const poisonDmg = Math.max(1, Math.floor(maxHP * 0.10));
                  target.currentHP = Math.max(0, target.currentHP - poisonDmg);
                  this.addLog(`☠️ Poison deals ${poisonDmg} damage to ${targetName}!`);
                  this.poisonDuration[side]--;
                  if (this.poisonDuration[side] <= 0) {
                      this.poisoned = null;
                  }
                  UIManager.updateBattleScreen();
                  if (target.currentHP <= 0) {
                      if (poisonedTarget === "enemy") {
                          this.endBattle(true);
                      } else {
                          this.endBattle(false);
                      }
                  }
              } else {
                  this.poisoned = null;
              }
          }
      },

    calculateSpecialDamage(attacker, defender, abilityType, ignoreShield = false) {
        const attackerTemplate = PetTypes[attacker.typeId];
        const defenderTemplate = PetTypes[defender.typeId];
        
        if (this.shouldDodge(defender)) {
            const defenderName = this.getPetName(defender);
            return { damage: 0, isCrit: false, typeMult: 1, dodged: true, dodgerName: defenderName };
        }
        
        const attackerMods = attacker === this.playerPet ? this.playerStatMods : this.enemyStatMods;
        const defenderMods = defender === this.playerPet ? this.playerStatMods : this.enemyStatMods;
        
        const specialMod = Math.pow(1.25, attackerMods.special);
        const defenseMod = Math.pow(1.25, defenderMods.defense);
        
        const special = Math.floor(attacker.stats.special * specialMod);
        const defense = Math.floor(defender.stats.defense * defenseMod);
        
        let effectiveDefense = defense;
        if (attackerTemplate.type === "poison" && attackerTemplate.passive && attackerTemplate.passive.includes("Corrosion")) {
            effectiveDefense = Math.floor(defense / 2);
        }
        
        const safeDefense = Math.max(1, effectiveDefense);
        let damage = Math.floor((special * 40) / safeDefense);
        
        const typeMult = this.getTypeEffectiveness(abilityType, defenderTemplate.type);
        damage = Math.floor(damage * typeMult);
        damage = Math.floor(damage * this.getEquipmentDamageMultiplier(attacker, abilityType));
        
        const critChance = 0.1 + (attacker.stats.speed / 500) + EquipmentSystem.getBonus(attacker, "critChance");
        const isCrit = Math.random() < critChance;
        if (isCrit) {
            damage = Math.floor(damage * 1.5);
        }
        
        damage = Math.floor(damage * (0.85 + Math.random() * 0.15));
        const passiveMultiplier = PassiveSystem.getPassiveMultiplier(attacker, defender);
        damage = Math.floor(damage * passiveMultiplier);

        // Weather effects on fire-type attacks
        if (attackerTemplate.type === "fire") {
            if (this.weather === "sun") damage = Math.floor(damage * 1.15);
            else if (this.weather === "rain") damage = Math.floor(damage * 0.85);
        }
        damage = Math.floor(damage * 0.25);
        
        // Apply shield reduction if defender has active shield
        const defenderIsPlayer = defender === this.playerPet;
        const defenderShield = defenderIsPlayer ? this.shield.player : this.shield.enemy;
        if (!ignoreShield && defenderShield.turns > 0) {
            damage = Math.floor(damage * (1 - defenderShield.percent));
        }
        damage = this.applyEquipmentDamageReduction(damage, defender);
        
        return { damage, isCrit, typeMult };
    },

    useAbility(abilityName) {
        if (!this.active || !this.isPlayerTurn) return;
        
        const abilities = this.getPetAbilities();
        if (!abilities.length) return;
        
        const ability = abilityName
            ? abilities.find(a => a.name === abilityName)
            : abilities.find(a => this.getAbilityCooldown(a) === 0);
        if (!ability || this.getAbilityCooldown(ability) > 0) return;
        this.regeneratePlayerPet();
        
        // Electric Ball implementation
        if (ability.name === "Electric Ball") {
            const result = this.calculateSpecialDamage(this.playerPet, this.enemyPet, ability.type);
            
            if (result.dodged) {
                this.addLog(`${result.dodgerName} dodged ${ability.name}!`);
            } else {
                this.enemyPet.currentHP = Math.max(0, this.enemyPet.currentHP - result.damage);
                
                const attackerName = this.getPetName(this.playerPet);
                const defenderName = this.getPetName(this.enemyPet);
                
                let logText = `${attackerName} used ${ability.name}! Deals ${result.damage} damage to ${defenderName}`;
                if (result.isCrit) logText += " (CRITICAL!)";
                if (result.typeMult > 1) logText += " (Super effective!)";
                else if (result.typeMult < 1) logText += " (Not very effective)";
                
                this.addLog(logText);
                this.paralyzed = true;
                
                if (this.enemyPet.currentHP <= 0) {
                    UIManager.updateBattleScreen();
                    this.endBattle(true);
                    return;
                }
            }
            
            this.playerAbilityCooldowns[ability.name] = ability.cooldown;
            this.isPlayerTurn = false;
            UIManager.updateBattleScreen();
            
            // Check if enemy is paralyzed
            if (this.paralyzed) {
                this.addLog(`${this.getPetName(this.enemyPet)} is paralyzed! It can't move!`);
                this.paralyzed = false;
                UIManager.updateBattleScreen();
                
                // Player gets another turn
                this.isPlayerTurn = true;
                this.scheduleBattleAction(() => UIManager.updateBattleScreen(), 500);
                return;
            }
            
            this.scheduleBattleAction(() => this.enemyTurn());
         }
         
         // Bleeding Claw implementation
         if (ability.name === "Bleeding Claw" && ability.bleed) {
             if (this.getAbilityCooldown(ability) > 0) return;
             
             const result = this.calculateSpecialDamage(this.playerPet, this.enemyPet, ability.type);
             
             if (result.dodged) {
                 this.addLog(`${result.dodgerName} dodged ${ability.name}!`);
             } else {
                 this.enemyPet.currentHP = Math.max(0, this.enemyPet.currentHP - result.damage);
                 
                 // Set bleeding state
                 this.bleeding = "enemy";
                 this.bleedDamage = result.damage;
                 
                 const attackerName = this.getPetName(this.playerPet);
                 const defenderName = this.getPetName(this.enemyPet);
                 
                 let logText = `${attackerName} used ${ability.name}! Deals ${result.damage} damage to ${defenderName}`;
                 if (result.isCrit) logText += " (CRITICAL!)";
                 if (result.typeMult > 1) logText += " (Super effective!)";
                 else if (result.typeMult < 1) logText += " (Not very effective)";
                 
                 this.addLog(logText);
                 this.addLog(`🩸 ${defenderName} is now bleeding!`);
                 
                 if (this.enemyPet.currentHP <= 0) {
                     UIManager.updateBattleScreen();
                     this.endBattle(true);
                     return;
                 }
             }
             
             this.playerAbilityCooldowns[ability.name] = ability.cooldown;
             this.isPlayerTurn = false;
             UIManager.updateBattleScreen();
             
             this.scheduleBattleAction(() => this.enemyTurn());
         }
         
        // Fireball implementation (Ember Fox ability)
          if (ability.name === "Fireball" && ability.burn) {
              if (this.getAbilityCooldown(ability) > 0) return;
              
              // Fireball damage: special stat + 5 flat
              const specialStat = this.playerPet.stats.special;
              const baseDamage = specialStat + 5;
              
              const defenderTemplate = PetTypes[this.enemyPet.typeId];
              const typeMult = this.getTypeEffectiveness("fire", defenderTemplate.type);
              
              let rawDmg = Math.floor((baseDamage * 40) / Math.max(1, defenderTemplate.stats.defense));
              rawDmg = Math.floor(rawDmg * typeMult);
              rawDmg = Math.floor(rawDmg * this.getEquipmentDamageMultiplier(this.playerPet, "fire"));
              rawDmg = Math.floor(rawDmg * 0.25); // Global damage reduction
              
              this.enemyPet.currentHP = Math.max(0, this.enemyPet.currentHP - rawDmg);
              
              // Set burning state (permanent burn for Ember Fox)
              this.burning = "enemy";
              this.burnDamage = rawDmg;
              this.burnDuration.enemy = 9999;
              
              const attackerName = this.getPetName(this.playerPet);
              const defenderName = this.getPetName(this.enemyPet);
              
              let logText = `${attackerName} used ${ability.name}! Deals ${rawDmg} damage to ${defenderName}`;
              if (typeMult > 1) logText += " (Super effective!)";
              else if (typeMult < 1) logText += " (Not very effective)";
              
              this.addLog(logText);
              this.addLog(`🔥 ${defenderName} is now burning!`);
              
              if (this.enemyPet.currentHP <= 0) {
                  UIManager.updateBattleScreen();
                  this.endBattle(true);
                  return;
              }
              
              this.playerAbilityCooldowns[ability.name] = ability.cooldown;
              this.isPlayerTurn = false;
              UIManager.updateBattleScreen();
              
              this.scheduleBattleAction(() => this.enemyTurn());
          }
          
          // Ember Surge implementation (flameCat ability)
          if (ability.name === "Ember Surge" && ability.burn) {
              if (this.getAbilityCooldown(ability) > 0) return;
              
              const result = this.calculateSpecialDamage(this.playerPet, this.enemyPet, ability.type);
              
              if (result.dodged) {
                  this.addLog(`${result.dodgerName} dodged ${ability.name}!`);
              } else {
                  this.enemyPet.currentHP = Math.max(0, this.enemyPet.currentHP - result.damage);
                  
                  // Set burning state for 3 turns
                  this.burning = "enemy";
                  this.burnDamage = result.damage;
                  this.burnDuration.enemy = 3;
                  
                  const attackerName = this.getPetName(this.playerPet);
                  const defenderName = this.getPetName(this.enemyPet);
                  
                  let logText = `${attackerName} used ${ability.name}! Deals ${result.damage} damage to ${defenderName}`;
                  if (result.isCrit) logText += " (CRITICAL!)";
                  if (result.typeMult > 1) logText += " (Super effective!)";
                  else if (result.typeMult < 1) logText += " (Not very effective)";
                  
                  this.addLog(logText);
                  this.addLog(`🔥 ${defenderName} is now burning for 3 turns!`);
                  
                  if (this.enemyPet.currentHP <= 0) {
                      UIManager.updateBattleScreen();
                      this.endBattle(true);
                      return;
                  }
              }
              
              this.playerAbilityCooldowns[ability.name] = ability.cooldown;
              this.isPlayerTurn = false;
              UIManager.updateBattleScreen();
              
              this.scheduleBattleAction(() => this.enemyTurn());
          }
          
          // Psychic Burst implementation (mindCat ability)
          if (ability.name === "Psychic Burst" && ability.confuse) {
              if (this.getAbilityCooldown(ability) > 0) return;
              
              const result = this.calculateSpecialDamage(this.playerPet, this.enemyPet, ability.type);
              
              if (result.dodged) {
                  this.addLog(`${result.dodgerName} dodged ${ability.name}!`);
              } else {
                  this.enemyPet.currentHP = Math.max(0, this.enemyPet.currentHP - result.damage);
                  
                  const attackerName = this.getPetName(this.playerPet);
                  const defenderName = this.getPetName(this.enemyPet);
                  
                  // 30% chance to confuse
                  if (Math.random() < ability.confuseChance) {
                      this.confused = "enemy";
                      this.addLog(`🧠 ${defenderName} is now confused and may skip their next turn!`);
                  }
                  
                  let logText = `${attackerName} used ${ability.name}! Deals ${result.damage} damage to ${defenderName}`;
                  if (result.isCrit) logText += " (CRITICAL!)";
                  if (result.typeMult > 1) logText += " (Super effective!)";
                  else if (result.typeMult < 1) logText += " (Not very effective)";
                  
                  this.addLog(logText);
                  
                  if (this.enemyPet.currentHP <= 0) {
                      UIManager.updateBattleScreen();
                      this.endBattle(true);
                      return;
                  }
              }
              
              this.playerAbilityCooldowns[ability.name] = ability.cooldown;
              this.isPlayerTurn = false;
              UIManager.updateBattleScreen();
              
              this.scheduleBattleAction(() => this.enemyTurn());
          }
          
          // Moonbeam Heal implementation (moonPixie ability)
          if (ability.name === "Moonbeam Heal" && ability.heal) {
              if (this.getAbilityCooldown(ability) > 0) return;
              
              const result = this.calculateSpecialDamage(this.playerPet, this.enemyPet, ability.type);
              
              if (result.dodged) {
                  this.addLog(`${result.dodgerName} dodged ${ability.name}!`);
              } else {
                  this.enemyPet.currentHP = Math.max(0, this.enemyPet.currentHP - result.damage);
                  
                  // Heal user for 30% of damage dealt
                  const healAmount = Math.floor(result.damage * ability.healPercent * (1 + EquipmentSystem.getBonus(this.playerPet, "healingBonus")));
                  const maxHP = PetManager.calculateMaxHP(PetTypes[this.playerPet.typeId], this.playerPet.level, this.playerPet);
                  this.playerPet.currentHP = Math.min(maxHP, this.playerPet.currentHP + healAmount);
                  
                  const attackerName = this.getPetName(this.playerPet);
                  const defenderName = this.getPetName(this.enemyPet);
                  
                  let logText = `${attackerName} used ${ability.name}! Deals ${result.damage} damage to ${defenderName}`;
                  if (result.isCrit) logText += " (CRITICAL!)";
                  if (result.typeMult > 1) logText += " (Super effective!)";
                  else if (result.typeMult < 1) logText += " (Not very effective)";
                  
                  this.addLog(logText);
                  if (healAmount > 0) {
                      this.addLog(`💚 ${attackerName} heals for ${healAmount} HP!`);
                  }
                  
                  if (this.enemyPet.currentHP <= 0) {
                      UIManager.updateBattleScreen();
                      this.endBattle(true);
                      return;
                  }
              }
              
              this.playerAbilityCooldowns[ability.name] = ability.cooldown;
              this.isPlayerTurn = false;
              UIManager.updateBattleScreen();
              
              this.scheduleBattleAction(() => this.enemyTurn());
          }
          
          // Dragon Rampage implementation (drakeWhelp ability)
          if (ability.name === "Dragon Rampage" && ability.rampage) {
              if (this.getAbilityCooldown(ability) > 0) return;
              
              const result = this.calculateSpecialDamage(this.playerPet, this.enemyPet, ability.type);
              
              if (result.dodged) {
                  this.addLog(`${result.dodgerName} dodged ${ability.name}!`);
              } else {
                  // 50% chance double damage, 50% chance half damage
                  const rampageRoll = Math.random();
                  let finalDmg = result.damage;
                  if (rampageRoll < ability.critChance) {
                      finalDmg = Math.floor(result.damage * 2);
                      this.addLog(`${this.getPetName(this.playerPet)} used ${ability.name}! It's a critical hit!`);
                  } else {
                      finalDmg = Math.floor(result.damage * 0.5);
                      this.addLog(`${this.getPetName(this.playerPet)} used ${ability.name}! It's not very effective...`);
                  }
                  
                  this.enemyPet.currentHP = Math.max(0, this.enemyPet.currentHP - finalDmg);
                  
                  const attackerName = this.getPetName(this.playerPet);
                  const defenderName = this.getPetName(this.enemyPet);
                  
                  let logText = `${attackerName} used ${ability.name}! Deals ${finalDmg} damage to ${defenderName}`;
                  if (result.isCrit) logText += " (CRITICAL!)";
                  if (result.typeMult > 1) logText += " (Super effective!)";
                  else if (result.typeMult < 1) logText += " (Not very effective)";
                  
                  this.addLog(logText);
                  
                  if (this.enemyPet.currentHP <= 0) {
                      UIManager.updateBattleScreen();
                      this.endBattle(true);
                      return;
                  }
              }
              
              this.playerAbilityCooldowns[ability.name] = ability.cooldown;
              this.isPlayerTurn = false;
              UIManager.updateBattleScreen();
              
              this.scheduleBattleAction(() => this.enemyTurn());
          }
          
          // Aurora Guard implementation (crystalSeal ability)
          if (ability.name === "Aurora Guard" && ability.shield) {
              if (this.getAbilityCooldown(ability) > 0) return;
              
              const result = this.calculateSpecialDamage(this.playerPet, this.enemyPet, ability.type);
              
              if (result.dodged) {
                  this.addLog(`${result.dodgerName} dodged ${ability.name}!`);
              } else {
                  this.enemyPet.currentHP = Math.max(0, this.enemyPet.currentHP - result.damage);
                  
                  // Apply shield to player
                  this.shield.player = { turns: ability.shieldDuration, percent: ability.shieldPercent };
                  
                  const attackerName = this.getPetName(this.playerPet);
                  const defenderName = this.getPetName(this.enemyPet);
                  
                  let logText = `${attackerName} used ${ability.name}! Deals ${result.damage} damage to ${defenderName}`;
                  if (result.isCrit) logText += " (CRITICAL!)";
                  if (result.typeMult > 1) logText += " (Super effective!)";
                  else if (result.typeMult < 1) logText += " (Not very effective)";
                  
                  this.addLog(logText);
                  this.addLog(`🛡️ ${attackerName} is now shielded for ${ability.shieldDuration} turns (blocks ${Math.floor(ability.shieldPercent * 100)}% damage)!`);
                  
                  if (this.enemyPet.currentHP <= 0) {
                      UIManager.updateBattleScreen();
                      this.endBattle(true);
                      return;
                  }
              }
              
              this.playerAbilityCooldowns[ability.name] = ability.cooldown;
               this.isPlayerTurn = false;
               UIManager.updateBattleScreen();
               
               this.scheduleBattleAction(() => this.enemyTurn());
           }
           
           // Vine Lash implementation (vineSnake ability)
           if (ability.name === "Vine Lash" && ability.speedDrop) {
               if (this.getAbilityCooldown(ability) > 0) return;
               
               const specialStat = this.playerPet.stats.special;
               const baseDamage = specialStat + 2;
               const defenderTemplate = PetTypes[this.enemyPet.typeId];
               const typeMult = this.getTypeEffectiveness("grass", defenderTemplate.type);
               let rawDmg = Math.floor((baseDamage * 40) / Math.max(1, defenderTemplate.stats.defense));
               rawDmg = Math.floor(rawDmg * typeMult);
               rawDmg = Math.floor(rawDmg * this.getEquipmentDamageMultiplier(this.playerPet, "grass"));
               rawDmg = Math.floor(rawDmg * 0.25);
               
               this.enemyPet.currentHP = Math.max(0, this.enemyPet.currentHP - rawDmg);
               this.enemyStatMods.speed = Math.max(-6, this.enemyStatMods.speed - 1);
               
               const attackerName = this.getPetName(this.playerPet);
               const defenderName = this.getPetName(this.enemyPet);
               
               let logText = `${attackerName} used ${ability.name}! Deals ${rawDmg} damage to ${defenderName}`;
               if (typeMult > 1) logText += " (Super effective!)";
               else if (typeMult < 1) logText += " (Not very effective)";
               
               this.addLog(logText);
               this.addLog(`${defenderName}'s speed was lowered by 1 stage!`);
               
               if (this.enemyPet.currentHP <= 0) {
                   UIManager.updateBattleScreen();
                   this.endBattle(true);
                   return;
               }
               
               this.playerAbilityCooldowns[ability.name] = ability.cooldown;
               this.isPlayerTurn = false;
               UIManager.updateBattleScreen();
               
               this.scheduleBattleAction(() => this.enemyTurn());
           }
           
           // Hypnosis implementation (dreamOwl ability)
           if (ability.name === "Hypnosis" && ability.confuse) {
               if (this.getAbilityCooldown(ability) > 0) return;
               
               const result = this.calculateSpecialDamage(this.playerPet, this.enemyPet, ability.type);
               
               if (result.dodged) {
                   this.addLog(`${result.dodgerName} dodged ${ability.name}!`);
               } else {
                   this.enemyPet.currentHP = Math.max(0, this.enemyPet.currentHP - result.damage);
                   
                   const attackerName = this.getPetName(this.playerPet);
                   const defenderName = this.getPetName(this.enemyPet);
                   
                   if (Math.random() < ability.confuseChance) {
                       this.confused = "enemy";
                       this.addLog(`🧠 ${defenderName} is now confused and may skip their next turn!`);
                   }
                   
                   let logText = `${attackerName} used ${ability.name}! Deals ${result.damage} damage to ${defenderName}`;
                   if (result.isCrit) logText += " (CRITICAL!)";
                   if (result.typeMult > 1) logText += " (Super effective!)";
                   else if (result.typeMult < 1) logText += " (Not very effective)";
                   
                   this.addLog(logText);
                   
                   if (this.enemyPet.currentHP <= 0) {
                       UIManager.updateBattleScreen();
                       this.endBattle(true);
                       return;
                   }
               }
               
               this.playerAbilityCooldowns[ability.name] = ability.cooldown;
               this.isPlayerTurn = false;
               UIManager.updateBattleScreen();
               
               this.scheduleBattleAction(() => this.enemyTurn());
           }
           
           // Life Drain implementation (duskBat ability)
           if (ability.name === "Life Drain" && ability.heal) {
               if (this.getAbilityCooldown(ability) > 0) return;
               
               const result = this.calculateSpecialDamage(this.playerPet, this.enemyPet, ability.type);
               
               if (result.dodged) {
                   this.addLog(`${result.dodgerName} dodged ${ability.name}!`);
               } else {
                   this.enemyPet.currentHP = Math.max(0, this.enemyPet.currentHP - result.damage);
                   
                   const healAmount = Math.floor(result.damage * ability.healPercent * (1 + EquipmentSystem.getBonus(this.playerPet, "healingBonus")));
                   const playerMaxHP = PetManager.calculateMaxHP(PetTypes[this.playerPet.typeId], this.playerPet.level, this.playerPet);
                   this.playerPet.currentHP = Math.min(playerMaxHP, this.playerPet.currentHP + healAmount);
                   
                   const attackerName = this.getPetName(this.playerPet);
                   const defenderName = this.getPetName(this.enemyPet);
                   
                   let logText = `${attackerName} used ${ability.name}! Deals ${result.damage} damage to ${defenderName}`;
                   if (result.isCrit) logText += " (CRITICAL!)";
                   if (result.typeMult > 1) logText += " (Super effective!)";
                   else if (result.typeMult < 1) logText += " (Not very effective)";
                   
                   this.addLog(logText);
                   if (healAmount > 0) {
                       this.addLog(`💚 ${attackerName} drains ${healAmount} HP!`);
                   }
                   
                   if (this.enemyPet.currentHP <= 0) {
                       UIManager.updateBattleScreen();
                       this.endBattle(true);
                       return;
                   }
               }
               
               this.playerAbilityCooldowns[ability.name] = ability.cooldown;
               this.isPlayerTurn = false;
               UIManager.updateBattleScreen();
               
               this.scheduleBattleAction(() => this.enemyTurn());
           }
           
           // Fluffy Guard implementation (cloudSheep ability)
           if (ability.name === "Fluffy Guard" && ability.shield) {
               if (this.getAbilityCooldown(ability) > 0) return;
               
               const result = this.calculateSpecialDamage(this.playerPet, this.enemyPet, ability.type);
               
               if (result.dodged) {
                   this.addLog(`${result.dodgerName} dodged ${ability.name}!`);
               } else {
                   this.enemyPet.currentHP = Math.max(0, this.enemyPet.currentHP - result.damage);
                   
                   this.shield.player = { turns: ability.shieldDuration, percent: ability.shieldPercent };
                   
                   const attackerName = this.getPetName(this.playerPet);
                   const defenderName = this.getPetName(this.enemyPet);
                   
                   let logText = `${attackerName} used ${ability.name}! Deals ${result.damage} damage to ${defenderName}`;
                   if (result.isCrit) logText += " (CRITICAL!)";
                   if (result.typeMult > 1) logText += " (Super effective!)";
                   else if (result.typeMult < 1) logText += " (Not very effective)";
                   
                   this.addLog(logText);
                   this.addLog(`🛡️ ${attackerName} is now shielded for ${ability.shieldDuration} turn(s) (blocks ${Math.floor(ability.shieldPercent * 100)}% damage)!`);
                   
                   if (this.enemyPet.currentHP <= 0) {
                       UIManager.updateBattleScreen();
                       this.endBattle(true);
                       return;
                   }
               }
               
               this.playerAbilityCooldowns[ability.name] = ability.cooldown;
               this.isPlayerTurn = false;
               UIManager.updateBattleScreen();
               
               this.scheduleBattleAction(() => this.enemyTurn());
           }
           
           // Corrosive Bolt implementation (venomAsp ability)
           if (ability.name === "Corrosive Bolt" && ability.poison) {
               if (this.getAbilityCooldown(ability) > 0) return;
               
               const result = this.calculateSpecialDamage(this.playerPet, this.enemyPet, ability.type);
               
               if (result.dodged) {
                   this.addLog(`${result.dodgerName} dodged ${ability.name}!`);
               } else {
                   this.enemyPet.currentHP = Math.max(0, this.enemyPet.currentHP - result.damage);
                   
                   this.poisoned = "enemy";
                   this.poisonDuration.enemy = ability.poisonDuration;
                   
                   const attackerName = this.getPetName(this.playerPet);
                   const defenderName = this.getPetName(this.enemyPet);
                   
                   let logText = `${attackerName} used ${ability.name}! Deals ${result.damage} damage to ${defenderName}`;
                   if (result.isCrit) logText += " (CRITICAL!)";
                   if (result.typeMult > 1) logText += " (Super effective!)";
                   else if (result.typeMult < 1) logText += " (Not very effective)";
                   
                   this.addLog(logText);
                   this.addLog(`☠️ ${defenderName} is now poisoned for ${ability.poisonDuration} turns!`);
                   
                   if (this.enemyPet.currentHP <= 0) {
                       UIManager.updateBattleScreen();
                       this.endBattle(true);
                       return;
                   }
               }
               
               this.playerAbilityCooldowns[ability.name] = ability.cooldown;
               this.isPlayerTurn = false;
               UIManager.updateBattleScreen();
               
               this.scheduleBattleAction(() => this.enemyTurn());
           }
           
           // Tidal Slam implementation (aquaTurtle ability)
           if (ability.name === "Tidal Slam" && ability.recoil) {
               if (this.getAbilityCooldown(ability) > 0) return;
               
               const result = this.calculateSpecialDamage(this.playerPet, this.enemyPet, ability.type);
               
               if (result.dodged) {
                   this.addLog(`${result.dodgerName} dodged ${ability.name}!`);
               } else {
                   const finalDmg = Math.floor(result.damage * ability.damageMultiplier);
                   this.enemyPet.currentHP = Math.max(0, this.enemyPet.currentHP - finalDmg);
                   
                   const recoilDamage = Math.floor(finalDmg * ability.recoil);
                   if (recoilDamage > 0) {
                       this.playerPet.currentHP = Math.max(1, this.playerPet.currentHP - recoilDamage);
                   }
                   
                   const attackerName = this.getPetName(this.playerPet);
                   const defenderName = this.getPetName(this.enemyPet);
                   
                   let logText = `${attackerName} used ${ability.name}! Deals ${finalDmg} damage to ${defenderName}`;
                   if (result.isCrit) logText += " (CRITICAL!)";
                   if (result.typeMult > 1) logText += " (Super effective!)";
                   else if (result.typeMult < 1) logText += " (Not very effective)";
                   
                   this.addLog(logText);
                   if (recoilDamage > 0) {
                       this.addLog(`💥 ${attackerName} takes ${recoilDamage} recoil damage!`);
                   }
                   
                   if (this.enemyPet.currentHP <= 0) {
                       UIManager.updateBattleScreen();
                       this.endBattle(true);
                       return;
                   }
               }
               
               this.playerAbilityCooldowns[ability.name] = ability.cooldown;
               this.isPlayerTurn = false;
               UIManager.updateBattleScreen();
               
               this.scheduleBattleAction(() => this.enemyTurn());
           }
           
           // Aqua Guard implementation (aquaTurtle ability)
           if (ability.name === "Aqua Guard" && ability.shield) {
               if (this.getAbilityCooldown(ability) > 0) return;
               
               const attackerName = this.getPetName(this.playerPet);
               
               this.shield.player = { turns: ability.shieldDuration, percent: ability.shieldPercent };
               
               const playerMaxHP = PetManager.calculateMaxHP(PetTypes[this.playerPet.typeId], this.playerPet.level, this.playerPet);
               const healAmount = Math.floor(playerMaxHP * ability.healSelf);
               this.playerPet.currentHP = Math.min(playerMaxHP, this.playerPet.currentHP + healAmount);
               
               this.addLog(`${attackerName} used ${ability.name}!`);
               this.addLog(`🛡️ ${attackerName} is now shielded for ${ability.shieldDuration} turns (blocks ${Math.floor(ability.shieldPercent * 100)}% damage)!`);
               if (healAmount > 0) {
                   this.addLog(`💚 ${attackerName} recovered ${healAmount} HP!`);
               }
               
               this.playerAbilityCooldowns[ability.name] = ability.cooldown;
               this.isPlayerTurn = false;
               UIManager.updateBattleScreen();
               
               this.scheduleBattleAction(() => this.enemyTurn());
           }
           
           // Psi Shield implementation (mindCat ability)
           if (ability.name === "Psi Shield" && ability.shield) {
               if (this.getAbilityCooldown(ability) > 0) return;
               
               const attackerName = this.getPetName(this.playerPet);
               
               this.shield.player = { turns: ability.shieldDuration, percent: ability.shieldPercent };
               
               const playerMaxHP = PetManager.calculateMaxHP(PetTypes[this.playerPet.typeId], this.playerPet.level, this.playerPet);
               const healAmount = Math.floor(playerMaxHP * (ability.healSelf || 0));
               this.playerPet.currentHP = Math.min(playerMaxHP, this.playerPet.currentHP + healAmount);
               
               this.addLog(`${attackerName} used ${ability.name}!`);
               this.addLog(`🛡️ ${attackerName} is now shielded for ${ability.shieldDuration} turns (blocks ${Math.floor(ability.shieldPercent * 100)}% damage)!`);
               if (healAmount > 0) {
                   this.addLog(`💚 ${attackerName} recovered ${healAmount} HP!`);
               }
               
               this.playerAbilityCooldowns[ability.name] = ability.cooldown;
               this.isPlayerTurn = false;
               UIManager.updateBattleScreen();
               
               this.scheduleBattleAction(() => this.enemyTurn());
           }
           
           // Future Sight implementation (mindCat ability) - delayed strike
           if (ability.name === "Future Sight" && ability.delayedStrike) {
               if (this.getAbilityCooldown(ability) > 0) return;
               
               const result = this.calculateSpecialDamage(this.playerPet, this.enemyPet, ability.type);
               
               if (result.dodged) {
                   this.addLog(`${result.dodgerName} dodged ${ability.name}!`);
               } else {
                   const finalDmg = Math.floor(result.damage * ability.damageMultiplier);
                   this.pendingAbilityStrike = { name: ability.name, damage: finalDmg, side: "player" };
                   this.confused = "player";
                   
                   const attackerName = this.getPetName(this.playerPet);
                   const defenderName = this.getPetName(this.enemyPet);
                   
                   this.addLog(`${attackerName} used ${ability.name}! ${defenderName} is marked for a devastating strike!`);
                   this.addLog(`🔮 ${attackerName} is focused and will skip their next turn...`);
               }
               
               this.playerAbilityCooldowns[ability.name] = ability.cooldown;
               this.isPlayerTurn = false;
               UIManager.updateBattleScreen();
               
               this.scheduleBattleAction(() => this.enemyTurn());
           }
           
           // Thunder Wave implementation (boltMouse ability)
           if (ability.name === "Thunder Wave" && ability.speedDrop) {
               if (this.getAbilityCooldown(ability) > 0) return;
               
               const result = this.calculateSpecialDamage(this.playerPet, this.enemyPet, ability.type);
               
               if (result.dodged) {
                   this.addLog(`${result.dodgerName} dodged ${ability.name}!`);
               } else {
                   this.enemyPet.currentHP = Math.max(0, this.enemyPet.currentHP - result.damage);
                   this.enemyStatMods.speed = Math.max(-6, this.enemyStatMods.speed - ability.speedDrop);
                   
                   const attackerName = this.getPetName(this.playerPet);
                   const defenderName = this.getPetName(this.enemyPet);
                   
                   let logText = `${attackerName} used ${ability.name}! Deals ${result.damage} damage to ${defenderName}`;
                   if (result.isCrit) logText += " (CRITICAL!)";
                   if (result.typeMult > 1) logText += " (Super effective!)";
                   else if (result.typeMult < 1) logText += " (Not very effective)";
                   
                   this.addLog(logText);
                   this.addLog(`⚡ ${defenderName}'s speed was lowered by ${ability.speedDrop} stages!`);
                   
                   if (this.enemyPet.currentHP <= 0) {
                       UIManager.updateBattleScreen();
                       this.endBattle(true);
                       return;
                   }
               }
               
               this.playerAbilityCooldowns[ability.name] = ability.cooldown;
               this.isPlayerTurn = false;
               UIManager.updateBattleScreen();
               
               this.scheduleBattleAction(() => this.enemyTurn());
           }
           
           // Charge Up implementation (boltMouse ability)
           if (ability.name === "Charge Up" && ability.statBuff) {
               if (this.getAbilityCooldown(ability) > 0) return;
               
               const attackerName = this.getPetName(this.playerPet);
               this.playerStatMods[ability.statBuff] = Math.min(6, this.playerStatMods[ability.statBuff] + ability.buffStages);
               
               this.addLog(`${attackerName} used ${ability.name}! Its ${ability.statBuff} rose by ${ability.buffStages} stage(s)!`);
               
               this.playerAbilityCooldowns[ability.name] = ability.cooldown;
               this.isPlayerTurn = false;
               UIManager.updateBattleScreen();
               
               this.scheduleBattleAction(() => this.enemyTurn());
           }
           
           // Ice Shard implementation (frostPenguin ability)
           if (ability.name === "Ice Shard" && ability.freezeChance) {
               if (this.getAbilityCooldown(ability) > 0) return;
               
               const result = this.calculateSpecialDamage(this.playerPet, this.enemyPet, ability.type);
               
               if (result.dodged) {
                   this.addLog(`${result.dodgerName} dodged ${ability.name}!`);
               } else {
                   this.enemyPet.currentHP = Math.max(0, this.enemyPet.currentHP - result.damage);
                   
                   const attackerName = this.getPetName(this.playerPet);
                   const defenderName = this.getPetName(this.enemyPet);
                   
                   if (Math.random() < ability.freezeChance) {
                       this.confused = "enemy";
                       this.addLog(`❄️ ${defenderName} is frozen and may skip their next turn!`);
                   }
                   
                   let logText = `${attackerName} used ${ability.name}! Deals ${result.damage} damage to ${defenderName}`;
                   if (result.isCrit) logText += " (CRITICAL!)";
                   if (result.typeMult > 1) logText += " (Super effective!)";
                   else if (result.typeMult < 1) logText += " (Not very effective)";
                   
                   this.addLog(logText);
                   
                   if (this.enemyPet.currentHP <= 0) {
                       UIManager.updateBattleScreen();
                       this.endBattle(true);
                       return;
                   }
               }
               
               this.playerAbilityCooldowns[ability.name] = ability.cooldown;
               this.isPlayerTurn = false;
               UIManager.updateBattleScreen();
               
               this.scheduleBattleAction(() => this.enemyTurn());
           }
           
           // Hail Shelter implementation (frostPenguin ability)
           if (ability.name === "Hail Shelter" && ability.shield) {
               if (this.getAbilityCooldown(ability) > 0) return;
               
               const attackerName = this.getPetName(this.playerPet);
               
               this.shield.player = { turns: ability.shieldDuration, percent: ability.shieldPercent };
               
               this.addLog(`${attackerName} used ${ability.name}!`);
               this.addLog(`🛡️ ${attackerName} is now shielded for ${ability.shieldDuration} turns (blocks ${Math.floor(ability.shieldPercent * 100)}% damage)!`);
               
               this.playerAbilityCooldowns[ability.name] = ability.cooldown;
               this.isPlayerTurn = false;
               UIManager.updateBattleScreen();
               
               this.scheduleBattleAction(() => this.enemyTurn());
           }
           
           // Blizzard implementation (frostPenguin ability) - pierces shields
           if (ability.name === "Blizzard" && ability.pierceShield) {
               if (this.getAbilityCooldown(ability) > 0) return;
               
               const result = this.calculateSpecialDamage(this.playerPet, this.enemyPet, ability.type, true);
               
               if (result.dodged) {
                   this.addLog(`${result.dodgerName} dodged ${ability.name}!`);
               } else {
                   const finalDmg = Math.floor(result.damage * ability.damageMultiplier);
                   this.enemyPet.currentHP = Math.max(0, this.enemyPet.currentHP - finalDmg);
                   
                   const attackerName = this.getPetName(this.playerPet);
                   const defenderName = this.getPetName(this.enemyPet);
                   
                   let logText = `${attackerName} used ${ability.name}! Deals ${finalDmg} damage to ${defenderName}`;
                   if (result.isCrit) logText += " (CRITICAL!)";
                   if (result.typeMult > 1) logText += " (Super effective!)";
                   else if (result.typeMult < 1) logText += " (Not very effective)";
                   
                   this.addLog(logText);
                   
                   if (this.enemyPet.currentHP <= 0) {
                       UIManager.updateBattleScreen();
                       this.endBattle(true);
                       return;
                   }
               }
               
               this.playerAbilityCooldowns[ability.name] = ability.cooldown;
               this.isPlayerTurn = false;
               UIManager.updateBattleScreen();
               
               this.scheduleBattleAction(() => this.enemyTurn());
           }
           
           // Tsunami Crash implementation (waveWhale ability) - damage + heal from damage dealt
           if (ability.name === "Tsunami Crash" && ability.drainPercent) {
               if (this.getAbilityCooldown(ability) > 0) return;
               
               const result = this.calculateSpecialDamage(this.playerPet, this.enemyPet, ability.type);
               
               if (result.dodged) {
                   this.addLog(`${result.dodgerName} dodged ${ability.name}!`);
               } else {
                   const finalDmg = Math.floor(result.damage * ability.damageMultiplier);
                   this.enemyPet.currentHP = Math.max(0, this.enemyPet.currentHP - finalDmg);
                   
                   const attackerName = this.getPetName(this.playerPet);
                   const defenderName = this.getPetName(this.enemyPet);
                   const playerMaxHP = PetManager.calculateMaxHP(PetTypes[this.playerPet.typeId], this.playerPet.level, this.playerPet);
                   const healAmount = Math.floor(finalDmg * ability.drainPercent * (1 + EquipmentSystem.getBonus(this.playerPet, "healingBonus")));
                   this.playerPet.currentHP = Math.min(playerMaxHP, this.playerPet.currentHP + healAmount);
                   
                   let logText = `${attackerName} used ${ability.name}! Deals ${finalDmg} damage to ${defenderName}`;
                   if (result.isCrit) logText += " (CRITICAL!)";
                   if (result.typeMult > 1) logText += " (Super effective!)";
                   else if (result.typeMult < 1) logText += " (Not very effective)";
                   
                   this.addLog(logText);
                   if (healAmount > 0) {
                       this.addLog(`💚 ${attackerName} recovers ${healAmount} HP from the crash!`);
                   }
                   
                   if (this.enemyPet.currentHP <= 0) {
                       UIManager.updateBattleScreen();
                       this.endBattle(true);
                       return;
                   }
               }
               
               this.playerAbilityCooldowns[ability.name] = ability.cooldown;
               this.isPlayerTurn = false;
               UIManager.updateBattleScreen();
               
               this.scheduleBattleAction(() => this.enemyTurn());
           }
           
           // Sonar Pulse implementation (waveWhale ability) - damage + defense debuff
           if (ability.name === "Sonar Pulse" && ability.defenseDrop) {
               if (this.getAbilityCooldown(ability) > 0) return;
               
               const result = this.calculateSpecialDamage(this.playerPet, this.enemyPet, ability.type);
               
               if (result.dodged) {
                   this.addLog(`${result.dodgerName} dodged ${ability.name}!`);
               } else {
                   this.enemyPet.currentHP = Math.max(0, this.enemyPet.currentHP - result.damage);
                   this.enemyStatMods.defense = Math.max(-6, this.enemyStatMods.defense - ability.defenseDrop);
                   
                   const attackerName = this.getPetName(this.playerPet);
                   const defenderName = this.getPetName(this.enemyPet);
                   
                   let logText = `${attackerName} used ${ability.name}! Deals ${result.damage} damage to ${defenderName}`;
                   if (result.isCrit) logText += " (CRITICAL!)";
                   if (result.typeMult > 1) logText += " (Super effective!)";
                   else if (result.typeMult < 1) logText += " (Not very effective)";
                   
                   this.addLog(logText);
                   this.addLog(`📡 ${defenderName}'s defense was lowered by ${ability.defenseDrop} stage(s)!`);
                   
                   if (this.enemyPet.currentHP <= 0) {
                       UIManager.updateBattleScreen();
                       this.endBattle(true);
                       return;
                   }
               }
               
               this.playerAbilityCooldowns[ability.name] = ability.cooldown;
               this.isPlayerTurn = false;
               UIManager.updateBattleScreen();
               
               this.scheduleBattleAction(() => this.enemyTurn());
           }
           
           // Abyssal Guard implementation (waveWhale ability)
           if (ability.name === "Abyssal Guard" && ability.shield) {
               if (this.getAbilityCooldown(ability) > 0) return;
               
               const attackerName = this.getPetName(this.playerPet);
               
               this.shield.player = { turns: ability.shieldDuration, percent: ability.shieldPercent };
               
               const playerMaxHP = PetManager.calculateMaxHP(PetTypes[this.playerPet.typeId], this.playerPet.level, this.playerPet);
               const healAmount = Math.floor(playerMaxHP * (ability.healSelf || 0));
               this.playerPet.currentHP = Math.min(playerMaxHP, this.playerPet.currentHP + healAmount);
               
               this.addLog(`${attackerName} used ${ability.name}!`);
               this.addLog(`🛡️ ${attackerName} is now shielded for ${ability.shieldDuration} turns (blocks ${Math.floor(ability.shieldPercent * 100)}% damage)!`);
               if (healAmount > 0) {
                   this.addLog(`💚 ${attackerName} recovered ${healAmount} HP!`);
               }
               
               this.playerAbilityCooldowns[ability.name] = ability.cooldown;
               this.isPlayerTurn = false;
               UIManager.updateBattleScreen();
               
               this.scheduleBattleAction(() => this.enemyTurn());
           }
           
           // Bramble Slam implementation (thornHog ability) - damage + self heal
           if (ability.name === "Bramble Slam" && ability.damageMultiplier && ability.healSelf) {
               if (this.getAbilityCooldown(ability) > 0) return;
               
               const result = this.calculateSpecialDamage(this.playerPet, this.enemyPet, ability.type);
               
               if (result.dodged) {
                   this.addLog(`${result.dodgerName} dodged ${ability.name}!`);
               } else {
                   const finalDmg = Math.floor(result.damage * ability.damageMultiplier);
                   this.enemyPet.currentHP = Math.max(0, this.enemyPet.currentHP - finalDmg);
                   
                   const playerMaxHP = PetManager.calculateMaxHP(PetTypes[this.playerPet.typeId], this.playerPet.level, this.playerPet);
                   const healAmount = Math.floor(playerMaxHP * ability.healSelf);
                   this.playerPet.currentHP = Math.min(playerMaxHP, this.playerPet.currentHP + healAmount);
                   
                   const attackerName = this.getPetName(this.playerPet);
                   const defenderName = this.getPetName(this.enemyPet);
                   
                   let logText = `${attackerName} used ${ability.name}! Deals ${finalDmg} damage to ${defenderName}`;
                   if (result.isCrit) logText += " (CRITICAL!)";
                   if (result.typeMult > 1) logText += " (Super effective!)";
                   else if (result.typeMult < 1) logText += " (Not very effective)";
                   
                   this.addLog(logText);
                   if (healAmount > 0) {
                       this.addLog(`🌿 ${attackerName} absorbs nutrients and recovers ${healAmount} HP!`);
                   }
                   
                   if (this.enemyPet.currentHP <= 0) {
                       UIManager.updateBattleScreen();
                       this.endBattle(true);
                       return;
                   }
               }
               
               this.playerAbilityCooldowns[ability.name] = ability.cooldown;
               this.isPlayerTurn = false;
               UIManager.updateBattleScreen();
               
               this.scheduleBattleAction(() => this.enemyTurn());
           }
           
           // Ironhide implementation (thornHog ability) - defense buff
           if (ability.name === "Ironhide" && ability.statBuff) {
               if (this.getAbilityCooldown(ability) > 0) return;
               
               const attackerName = this.getPetName(this.playerPet);
               this.playerStatMods[ability.statBuff] = Math.min(6, this.playerStatMods[ability.statBuff] + ability.buffStages);
               
               this.addLog(`${attackerName} used ${ability.name}! Its ${ability.statBuff} rose by ${ability.buffStages} stage(s)!`);
               
               this.playerAbilityCooldowns[ability.name] = ability.cooldown;
               this.isPlayerTurn = false;
               UIManager.updateBattleScreen();
               
               this.scheduleBattleAction(() => this.enemyTurn());
           }
           
           // Spore Puff implementation (thornHog ability) - damage + confuse
           if (ability.name === "Spore Puff" && ability.confuse) {
               if (this.getAbilityCooldown(ability) > 0) return;
               
               const result = this.calculateSpecialDamage(this.playerPet, this.enemyPet, ability.type);
               
               if (result.dodged) {
                   this.addLog(`${result.dodgerName} dodged ${ability.name}!`);
               } else {
                   const finalDmg = Math.floor(result.damage * (ability.damageMultiplier || 1));
                   this.enemyPet.currentHP = Math.max(0, this.enemyPet.currentHP - finalDmg);
                   
                   const attackerName = this.getPetName(this.playerPet);
                   const defenderName = this.getPetName(this.enemyPet);
                   
                   if (Math.random() < ability.confuseChance) {
                       this.confused = "enemy";
                       this.addLog(`🧠 ${defenderName} is drowsy from the spores and may skip their next turn!`);
                   }
                   
                   let logText = `${attackerName} used ${ability.name}! Deals ${finalDmg} damage to ${defenderName}`;
                   if (result.isCrit) logText += " (CRITICAL!)";
                   if (result.typeMult > 1) logText += " (Super effective!)";
                   else if (result.typeMult < 1) logText += " (Not very effective)";
                   
                   this.addLog(logText);
                   
                   if (this.enemyPet.currentHP <= 0) {
                       UIManager.updateBattleScreen();
                       this.endBattle(true);
                       return;
                   }
               }
               
               this.playerAbilityCooldowns[ability.name] = ability.cooldown;
               this.isPlayerTurn = false;
               UIManager.updateBattleScreen();
               
               this.scheduleBattleAction(() => this.enemyTurn());
           }
           
           // Thunder Dash implementation (zapBird ability) - damage + self speed buff
           if (ability.name === "Thunder Dash" && ability.statBuff) {
               if (this.getAbilityCooldown(ability) > 0) return;
               
               const result = this.calculateSpecialDamage(this.playerPet, this.enemyPet, ability.type);
               
               if (result.dodged) {
                   this.addLog(`${result.dodgerName} dodged ${ability.name}!`);
               } else {
                   const finalDmg = Math.floor(result.damage * ability.damageMultiplier);
                   this.enemyPet.currentHP = Math.max(0, this.enemyPet.currentHP - finalDmg);
                   this.playerStatMods[ability.statBuff] = Math.min(6, this.playerStatMods[ability.statBuff] + ability.buffStages);
                   
                   const attackerName = this.getPetName(this.playerPet);
                   const defenderName = this.getPetName(this.enemyPet);
                   
                   let logText = `${attackerName} used ${ability.name}! Deals ${finalDmg} damage to ${defenderName}`;
                   if (result.isCrit) logText += " (CRITICAL!)";
                   if (result.typeMult > 1) logText += " (Super effective!)";
                   else if (result.typeMult < 1) logText += " (Not very effective)";
                   
                   this.addLog(logText);
                   this.addLog(`⚡ ${attackerName}'s ${ability.statBuff} rose by ${ability.buffStages} stage(s)!`);
                   
                   if (this.enemyPet.currentHP <= 0) {
                       UIManager.updateBattleScreen();
                       this.endBattle(true);
                       return;
                   }
               }
               
               this.playerAbilityCooldowns[ability.name] = ability.cooldown;
               this.isPlayerTurn = false;
               UIManager.updateBattleScreen();
               
               this.scheduleBattleAction(() => this.enemyTurn());
           }
           
           // Storm Nest implementation (zapBird ability)
           if (ability.name === "Storm Nest" && ability.shield) {
               if (this.getAbilityCooldown(ability) > 0) return;
               
               const attackerName = this.getPetName(this.playerPet);
               
               this.shield.player = { turns: ability.shieldDuration, percent: ability.shieldPercent };
               
               const playerMaxHP = PetManager.calculateMaxHP(PetTypes[this.playerPet.typeId], this.playerPet.level, this.playerPet);
               const healAmount = Math.floor(playerMaxHP * (ability.healSelf || 0));
               this.playerPet.currentHP = Math.min(playerMaxHP, this.playerPet.currentHP + healAmount);
               
               this.addLog(`${attackerName} used ${ability.name}!`);
               this.addLog(`🛡️ ${attackerName} is now shielded for ${ability.shieldDuration} turns (blocks ${Math.floor(ability.shieldPercent * 100)}% damage)!`);
               if (healAmount > 0) {
                   this.addLog(`💚 ${attackerName} recovered ${healAmount} HP!`);
               }
               
               this.playerAbilityCooldowns[ability.name] = ability.cooldown;
               this.isPlayerTurn = false;
               UIManager.updateBattleScreen();
               
               this.scheduleBattleAction(() => this.enemyTurn());
           }
           
           // Volt Tackle implementation (zapBird ability) - damage + recoil
           if (ability.name === "Volt Tackle" && ability.recoil) {
               if (this.getAbilityCooldown(ability) > 0) return;
               
               const result = this.calculateSpecialDamage(this.playerPet, this.enemyPet, ability.type);
               
               if (result.dodged) {
                   this.addLog(`${result.dodgerName} dodged ${ability.name}!`);
               } else {
                   const finalDmg = Math.floor(result.damage * ability.damageMultiplier);
                   this.enemyPet.currentHP = Math.max(0, this.enemyPet.currentHP - finalDmg);
                   
                   const recoilDamage = Math.floor(finalDmg * ability.recoil);
                   if (recoilDamage > 0) {
                       this.playerPet.currentHP = Math.max(1, this.playerPet.currentHP - recoilDamage);
                   }
                   
                   const attackerName = this.getPetName(this.playerPet);
                   const defenderName = this.getPetName(this.enemyPet);
                   
                   let logText = `${attackerName} used ${ability.name}! Deals ${finalDmg} damage to ${defenderName}`;
                   if (result.isCrit) logText += " (CRITICAL!)";
                   if (result.typeMult > 1) logText += " (Super effective!)";
                   else if (result.typeMult < 1) logText += " (Not very effective)";
                   
                   this.addLog(logText);
                   if (recoilDamage > 0) {
                       this.addLog(`💥 ${attackerName} takes ${recoilDamage} recoil damage!`);
                   }
                   
                   if (this.enemyPet.currentHP <= 0) {
                       UIManager.updateBattleScreen();
                       this.endBattle(true);
                       return;
                   }
               }
               
               this.playerAbilityCooldowns[ability.name] = ability.cooldown;
               this.isPlayerTurn = false;
               UIManager.updateBattleScreen();
               
               this.scheduleBattleAction(() => this.enemyTurn());
           }
           
           // Moonlit Flurry implementation (glimmerMoth ability) - damage + drain
           if (ability.name === "Moonlit Flurry" && ability.drainPercent) {
               if (this.getAbilityCooldown(ability) > 0) return;
               
               const result = this.calculateSpecialDamage(this.playerPet, this.enemyPet, ability.type);
               
               if (result.dodged) {
                   this.addLog(`${result.dodgerName} dodged ${ability.name}!`);
               } else {
                   const finalDmg = Math.floor(result.damage * ability.damageMultiplier);
                   this.enemyPet.currentHP = Math.max(0, this.enemyPet.currentHP - finalDmg);
                   
                   const playerMaxHP = PetManager.calculateMaxHP(PetTypes[this.playerPet.typeId], this.playerPet.level, this.playerPet);
                   const healAmount = Math.floor(finalDmg * ability.drainPercent * (1 + EquipmentSystem.getBonus(this.playerPet, "healingBonus")));
                   this.playerPet.currentHP = Math.min(playerMaxHP, this.playerPet.currentHP + healAmount);
                   
                   const attackerName = this.getPetName(this.playerPet);
                   const defenderName = this.getPetName(this.enemyPet);
                   
                   let logText = `${attackerName} used ${ability.name}! Deals ${finalDmg} damage to ${defenderName}`;
                   if (result.isCrit) logText += " (CRITICAL!)";
                   if (result.typeMult > 1) logText += " (Super effective!)";
                   else if (result.typeMult < 1) logText += " (Not very effective)";
                   
                   this.addLog(logText);
                   if (healAmount > 0) {
                       this.addLog(`✨ ${attackerName} drinks in moonlight and recovers ${healAmount} HP!`);
                   }
                   
                   if (this.enemyPet.currentHP <= 0) {
                       UIManager.updateBattleScreen();
                       this.endBattle(true);
                       return;
                   }
               }
               
               this.playerAbilityCooldowns[ability.name] = ability.cooldown;
               this.isPlayerTurn = false;
               UIManager.updateBattleScreen();
               
               this.scheduleBattleAction(() => this.enemyTurn());
           }
           
           // Prism Aegis implementation (glimmerMoth ability)
           if (ability.name === "Prism Aegis" && ability.shield) {
               if (this.getAbilityCooldown(ability) > 0) return;
               
               const attackerName = this.getPetName(this.playerPet);
               
               this.shield.player = { turns: ability.shieldDuration, percent: ability.shieldPercent };
               
               const playerMaxHP = PetManager.calculateMaxHP(PetTypes[this.playerPet.typeId], this.playerPet.level, this.playerPet);
               const healAmount = Math.floor(playerMaxHP * (ability.healSelf || 0));
               this.playerPet.currentHP = Math.min(playerMaxHP, this.playerPet.currentHP + healAmount);
               
               this.addLog(`${attackerName} used ${ability.name}!`);
               this.addLog(`🛡️ ${attackerName} is now shielded for ${ability.shieldDuration} turns (blocks ${Math.floor(ability.shieldPercent * 100)}% damage)!`);
               if (healAmount > 0) {
                   this.addLog(`💚 ${attackerName} recovered ${healAmount} HP!`);
               }
               
               this.playerAbilityCooldowns[ability.name] = ability.cooldown;
               this.isPlayerTurn = false;
               UIManager.updateBattleScreen();
               
               this.scheduleBattleAction(() => this.enemyTurn());
           }
           
           // Dazzling Powder implementation (glimmerMoth ability) - damage + confuse
           if (ability.name === "Dazzling Powder" && ability.confuse) {
               if (this.getAbilityCooldown(ability) > 0) return;
               
               const result = this.calculateSpecialDamage(this.playerPet, this.enemyPet, ability.type);
               
               if (result.dodged) {
                   this.addLog(`${result.dodgerName} dodged ${ability.name}!`);
               } else {
                   const finalDmg = Math.floor(result.damage * (ability.damageMultiplier || 1));
                   this.enemyPet.currentHP = Math.max(0, this.enemyPet.currentHP - finalDmg);
                   
                   const attackerName = this.getPetName(this.playerPet);
                   const defenderName = this.getPetName(this.enemyPet);
                   
                   if (Math.random() < ability.confuseChance) {
                       this.confused = "enemy";
                       this.addLog(`💫 ${defenderName} is dazzled and may skip their next turn!`);
                   }
                   
                   let logText = `${attackerName} used ${ability.name}! Deals ${finalDmg} damage to ${defenderName}`;
                   if (result.isCrit) logText += " (CRITICAL!)";
                   if (result.typeMult > 1) logText += " (Super effective!)";
                   else if (result.typeMult < 1) logText += " (Not very effective)";
                   
                   this.addLog(logText);
                   
                   if (this.enemyPet.currentHP <= 0) {
                       UIManager.updateBattleScreen();
                       this.endBattle(true);
                       return;
                   }
               }
               
               this.playerAbilityCooldowns[ability.name] = ability.cooldown;
               this.isPlayerTurn = false;
               UIManager.updateBattleScreen();
               
               this.scheduleBattleAction(() => this.enemyTurn());
           }
           
           // Bog Jaw implementation (marshCroc ability) - damage + attack debuff
           if (ability.name === "Bog Jaw" && ability.attackDrop) {
               if (this.getAbilityCooldown(ability) > 0) return;
               
               const result = this.calculateSpecialDamage(this.playerPet, this.enemyPet, ability.type);
               
               if (result.dodged) {
                   this.addLog(`${result.dodgerName} dodged ${ability.name}!`);
               } else {
                   const finalDmg = Math.floor(result.damage * ability.damageMultiplier);
                   this.enemyPet.currentHP = Math.max(0, this.enemyPet.currentHP - finalDmg);
                   this.enemyStatMods.attack = Math.max(-6, this.enemyStatMods.attack - ability.attackDrop);
                   
                   const attackerName = this.getPetName(this.playerPet);
                   const defenderName = this.getPetName(this.enemyPet);
                   
                   let logText = `${attackerName} used ${ability.name}! Deals ${finalDmg} damage to ${defenderName}`;
                   if (result.isCrit) logText += " (CRITICAL!)";
                   if (result.typeMult > 1) logText += " (Super effective!)";
                   else if (result.typeMult < 1) logText += " (Not very effective)";
                   
                   this.addLog(logText);
                   this.addLog(`🩸 ${defenderName}'s attack was sapped by ${ability.attackDrop} stage(s)!`);
                   
                   if (this.enemyPet.currentHP <= 0) {
                       UIManager.updateBattleScreen();
                       this.endBattle(true);
                       return;
                   }
               }
               
               this.playerAbilityCooldowns[ability.name] = ability.cooldown;
               this.isPlayerTurn = false;
               UIManager.updateBattleScreen();
               
               this.scheduleBattleAction(() => this.enemyTurn());
           }
           
           // Alpha's Roar implementation (marshCroc ability) - attack buff
           if (ability.name === "Alpha's Roar" && ability.statBuff) {
               if (this.getAbilityCooldown(ability) > 0) return;
               
               const attackerName = this.getPetName(this.playerPet);
               this.playerStatMods[ability.statBuff] = Math.min(6, this.playerStatMods[ability.statBuff] + ability.buffStages);
               
               this.addLog(`${attackerName} used ${ability.name}! Its ${ability.statBuff} rose by ${ability.buffStages} stage(s)!`);
               
               this.playerAbilityCooldowns[ability.name] = ability.cooldown;
               this.isPlayerTurn = false;
               UIManager.updateBattleScreen();
               
               this.scheduleBattleAction(() => this.enemyTurn());
           }
           
           // Death Roll implementation (marshCroc ability) - big damage + heavy recoil
           if (ability.name === "Death Roll" && ability.recoil) {
               if (this.getAbilityCooldown(ability) > 0) return;
               
               const result = this.calculateSpecialDamage(this.playerPet, this.enemyPet, ability.type);
               
               if (result.dodged) {
                   this.addLog(`${result.dodgerName} dodged ${ability.name}!`);
               } else {
                   const finalDmg = Math.floor(result.damage * ability.damageMultiplier);
                   this.enemyPet.currentHP = Math.max(0, this.enemyPet.currentHP - finalDmg);
                   
                   const recoilDamage = Math.floor(finalDmg * ability.recoil);
                   if (recoilDamage > 0) {
                       this.playerPet.currentHP = Math.max(1, this.playerPet.currentHP - recoilDamage);
                   }
                   
                   const attackerName = this.getPetName(this.playerPet);
                   const defenderName = this.getPetName(this.enemyPet);
                   
                   let logText = `${attackerName} used ${ability.name}! Deals ${finalDmg} damage to ${defenderName}`;
                   if (result.isCrit) logText += " (CRITICAL!)";
                   if (result.typeMult > 1) logText += " (Super effective!)";
                   else if (result.typeMult < 1) logText += " (Not very effective)";
                   
                   this.addLog(logText);
                   if (recoilDamage > 0) {
                       this.addLog(`💥 ${attackerName} takes ${recoilDamage} recoil damage from the roll!`);
                   }
                   
                   if (this.enemyPet.currentHP <= 0) {
                       UIManager.updateBattleScreen();
                       this.endBattle(true);
                       return;
                   }
               }
               
               this.playerAbilityCooldowns[ability.name] = ability.cooldown;
               this.isPlayerTurn = false;
               UIManager.updateBattleScreen();
               
               this.scheduleBattleAction(() => this.enemyTurn());
           }
           
           // Toxic Slime implementation (bogToad ability) - damage + poison
           if (ability.name === "Toxic Slime" && ability.poison) {
               if (this.getAbilityCooldown(ability) > 0) return;
               
               const result = this.calculateSpecialDamage(this.playerPet, this.enemyPet, ability.type);
               
               if (result.dodged) {
                   this.addLog(`${result.dodgerName} dodged ${ability.name}!`);
               } else {
                   const finalDmg = Math.floor(result.damage * (ability.damageMultiplier || 1));
                   this.enemyPet.currentHP = Math.max(0, this.enemyPet.currentHP - finalDmg);
                   
                   this.poisoned = "enemy";
                   this.poisonDuration.enemy = ability.poisonDuration;
                   
                   const attackerName = this.getPetName(this.playerPet);
                   const defenderName = this.getPetName(this.enemyPet);
                   
                   let logText = `${attackerName} used ${ability.name}! Deals ${finalDmg} damage to ${defenderName}`;
                   if (result.isCrit) logText += " (CRITICAL!)";
                   if (result.typeMult > 1) logText += " (Super effective!)";
                   else if (result.typeMult < 1) logText += " (Not very effective)";
                   
                   this.addLog(logText);
                   this.addLog(`☠️ ${defenderName} is now poisoned for ${ability.poisonDuration} turns!`);
                   
                   if (this.enemyPet.currentHP <= 0) {
                       UIManager.updateBattleScreen();
                       this.endBattle(true);
                       return;
                   }
               }
               
               this.playerAbilityCooldowns[ability.name] = ability.cooldown;
               this.isPlayerTurn = false;
               UIManager.updateBattleScreen();
               
               this.scheduleBattleAction(() => this.enemyTurn());
           }
           
           // Noxious Fog implementation (bogToad ability) - confuse
           if (ability.name === "Noxious Fog" && ability.confuse) {
               if (this.getAbilityCooldown(ability) > 0) return;
               
               const result = this.calculateSpecialDamage(this.playerPet, this.enemyPet, ability.type);
               
               if (result.dodged) {
                   this.addLog(`${result.dodgerName} dodged ${ability.name}!`);
               } else {
                   const finalDmg = Math.floor(result.damage * (ability.damageMultiplier || 1));
                   this.enemyPet.currentHP = Math.max(0, this.enemyPet.currentHP - finalDmg);
                   
                   const attackerName = this.getPetName(this.playerPet);
                   const defenderName = this.getPetName(this.enemyPet);
                   
                   if (Math.random() < ability.confuseChance) {
                       this.confused = "enemy";
                       this.addLog(`☁️ ${defenderName} is overwhelmed by the fog and may skip their next turn!`);
                   }
                   
                   let logText = `${attackerName} used ${ability.name}! Deals ${finalDmg} damage to ${defenderName}`;
                   if (result.isCrit) logText += " (CRITICAL!)";
                   if (result.typeMult > 1) logText += " (Super effective!)";
                   else if (result.typeMult < 1) logText += " (Not very effective)";
                   
                   this.addLog(logText);
                   
                   if (this.enemyPet.currentHP <= 0) {
                       UIManager.updateBattleScreen();
                       this.endBattle(true);
                       return;
                   }
               }
               
               this.playerAbilityCooldowns[ability.name] = ability.cooldown;
               this.isPlayerTurn = false;
               UIManager.updateBattleScreen();
               
               this.scheduleBattleAction(() => this.enemyTurn());
           }
           
           // Corrosive Spray implementation (bogToad ability) - pierce shield + defense debuff
           if (ability.name === "Corrosive Spray" && ability.pierceShield) {
               if (this.getAbilityCooldown(ability) > 0) return;
               
               const result = this.calculateSpecialDamage(this.playerPet, this.enemyPet, ability.type, true);
               
               if (result.dodged) {
                   this.addLog(`${result.dodgerName} dodged ${ability.name}!`);
               } else {
                   const finalDmg = Math.floor(result.damage * ability.damageMultiplier);
                   this.enemyPet.currentHP = Math.max(0, this.enemyPet.currentHP - finalDmg);
                   this.enemyStatMods.defense = Math.max(-6, this.enemyStatMods.defense - ability.defenseDrop);
                   
                   const attackerName = this.getPetName(this.playerPet);
                   const defenderName = this.getPetName(this.enemyPet);
                   
                   let logText = `${attackerName} used ${ability.name}! Deals ${finalDmg} damage to ${defenderName}`;
                   if (result.isCrit) logText += " (CRITICAL!)";
                   if (result.typeMult > 1) logText += " (Super effective!)";
                   else if (result.typeMult < 1) logText += " (Not very effective)";
                   
                   this.addLog(logText);
                   this.addLog(`🧪 ${defenderName}'s defense was corroded by ${ability.defenseDrop} stage(s)!`);
                   
                   if (this.enemyPet.currentHP <= 0) {
                       UIManager.updateBattleScreen();
                       this.endBattle(true);
                       return;
                   }
               }
               
               this.playerAbilityCooldowns[ability.name] = ability.cooldown;
               this.isPlayerTurn = false;
               UIManager.updateBattleScreen();
               
               this.scheduleBattleAction(() => this.enemyTurn());
           }
           
           // Generic ability executor - handles any ability not matched by a dedicated block above
           if (this.isPlayerTurn) {
               this.executeGenericAbility(ability);
           }
       },

    getEnemyPetAbilities() {
        const template = PetTypes[this.enemyPet?.typeId];
        if (!template) return [];
        if (template.abilities) return template.abilities;
        return template.ability ? [template.ability] : [];
    },

    useEnemyAbility(ability) {
        const template = PetTypes[this.enemyPet.typeId];
        const enemyMaxHP = PetManager.calculateMaxHP(template, this.enemyPet.level, this.enemyPet);
        const attackerName = this.getPetName(this.enemyPet);
        const defenderName = this.getPetName(this.playerPet);
        const attackFlags = ["damageMultiplier", "recoil", "drainPercent", "attackDrop", "defenseDrop", "speedDrop", "confuse", "freezeChance", "poison", "bleed", "burn", "delayedStrike", "pierceShield"];
        const dealsDamage = attackFlags.some(flag => ability[flag] !== undefined && ability[flag] !== false && ability[flag] !== 0);
        const effectLogs = [];

        if (dealsDamage) {
            const result = this.calculateSpecialDamage(this.enemyPet, this.playerPet, ability.type, ability.pierceShield === true);
            if (result.dodged) {
                this.addLog(`${result.dodgerName} dodged ${ability.name}!`);
            } else {
                const finalDmg = Math.floor(result.damage * (ability.damageMultiplier || 1));
                if (ability.delayedStrike) {
                    this.pendingAbilityStrike = { name: ability.name, damage: finalDmg, side: "enemy" };
                    this.confused = "enemy";
                    effectLogs.push(`${attackerName} used ${ability.name}! ${defenderName} is marked for a devastating strike!`);
                    effectLogs.push(`🔮 ${attackerName} is focused and will skip their next turn...`);
                } else {
                    this.playerPet.currentHP = Math.max(0, this.playerPet.currentHP - finalDmg);

                    let logText = `${attackerName} used ${ability.name}! Deals ${finalDmg} damage to ${defenderName}`;
                    if (result.isCrit) logText += " (CRITICAL!)";
                    if (result.typeMult > 1) logText += " (Super effective!)";
                    else if (result.typeMult < 1) logText += " (Not very effective)";
                    effectLogs.push(logText);

                    if (ability.recoil) {
                        const recoilDamage = Math.floor(finalDmg * ability.recoil);
                        if (recoilDamage > 0) {
                            this.enemyPet.currentHP = Math.max(1, this.enemyPet.currentHP - recoilDamage);
                            effectLogs.push(`💥 ${attackerName} takes ${recoilDamage} recoil damage!`);
                        }
                    }
                    if (ability.drainPercent) {
                        const healAmount = Math.floor(finalDmg * ability.drainPercent * (1 + EquipmentSystem.getBonus(this.enemyPet, "healingBonus")));
                        this.enemyPet.currentHP = Math.min(enemyMaxHP, this.enemyPet.currentHP + healAmount);
                        if (healAmount > 0) effectLogs.push(`💚 ${attackerName} recovers ${healAmount} HP!`);
                    }
                    if (ability.attackDrop) {
                        this.playerStatMods.attack = Math.max(-6, this.playerStatMods.attack - ability.attackDrop);
                        effectLogs.push(`📉 ${defenderName}'s attack was lowered by ${ability.attackDrop} stage(s)!`);
                    }
                    if (ability.defenseDrop) {
                        this.playerStatMods.defense = Math.max(-6, this.playerStatMods.defense - ability.defenseDrop);
                        effectLogs.push(`📉 ${defenderName}'s defense was lowered by ${ability.defenseDrop} stage(s)!`);
                    }
                    if (ability.speedDrop) {
                        const stages = typeof ability.speedDrop === "number" ? ability.speedDrop : 1;
                        this.playerStatMods.speed = Math.max(-6, this.playerStatMods.speed - stages);
                        effectLogs.push(`📉 ${defenderName}'s speed was lowered by ${stages} stage(s)!`);
                    }
                    if (ability.confuse && Math.random() < ability.confuseChance) {
                        this.confused = "player";
                        effectLogs.push(`🧠 ${defenderName} is confused and may skip their next turn!`);
                    }
                    if (ability.freezeChance && Math.random() < ability.freezeChance) {
                        this.confused = "player";
                        effectLogs.push(`❄️ ${defenderName} is frozen and may skip their next turn!`);
                    }
                    if (ability.poison) {
                        this.poisoned = "player";
                        this.poisonDuration.player = ability.poisonDuration || 3;
                        effectLogs.push(`☠️ ${defenderName} is now poisoned for ${this.poisonDuration.player} turns!`);
                    }
                    if (ability.bleed) {
                        this.bleeding = "player";
                        this.bleedDamage = finalDmg;
                        effectLogs.push(`🩸 ${defenderName} is now bleeding!`);
                    }
                    if (ability.burn) {
                        this.burning = "player";
                        this.burnDamage = finalDmg;
                        this.burnDuration.player = ability.burnDuration || 3;
                        effectLogs.push(`🔥 ${defenderName} is now burning for ${this.burnDuration.player} turns!`);
                    }
                }
            }
        }

        if (ability.shield) {
            this.shield.enemy = { turns: ability.shieldDuration, percent: ability.shieldPercent };
            effectLogs.push(`🛡️ ${attackerName} is now shielded for ${ability.shieldDuration} turns (blocks ${Math.floor(ability.shieldPercent * 100)}% damage)!`);
        }
        if (ability.statBuff) {
            this.enemyStatMods[ability.statBuff] = Math.min(6, this.enemyStatMods[ability.statBuff] + ability.buffStages);
            effectLogs.push(`⚡ ${attackerName}'s ${ability.statBuff} rose by ${ability.buffStages} stage(s)!`);
        }
        if (ability.healSelf) {
            const healAmount = Math.floor(enemyMaxHP * ability.healSelf);
            this.enemyPet.currentHP = Math.min(enemyMaxHP, this.enemyPet.currentHP + healAmount);
            if (healAmount > 0) effectLogs.push(`💚 ${attackerName} recovered ${healAmount} HP!`);
        }

        effectLogs.forEach(text => this.addLog(text));
        this.enemyAbilityCooldowns[ability.name] = ability.cooldown;
    },

    executeGenericAbility(ability) {
        const template = PetTypes[this.playerPet.typeId];
        const playerMaxHP = PetManager.calculateMaxHP(template, this.playerPet.level, this.playerPet);
        const attackerName = this.getPetName(this.playerPet);
        const defenderName = this.getPetName(this.enemyPet);
        const attackFlags = ["damageMultiplier", "recoil", "drainPercent", "attackDrop", "defenseDrop", "speedDrop", "confuse", "freezeChance", "poison", "bleed", "burn", "delayedStrike", "pierceShield"];
        const dealsDamage = attackFlags.some(flag => ability[flag] !== undefined && ability[flag] !== false && ability[flag] !== 0);
        const effectLogs = [];
        let enemyFainted = false;

        if (dealsDamage) {
            const result = this.calculateSpecialDamage(this.playerPet, this.enemyPet, ability.type, ability.pierceShield === true);
            if (result.dodged) {
                this.addLog(`${result.dodgerName} dodged ${ability.name}!`);
            } else {
                const finalDmg = Math.floor(result.damage * (ability.damageMultiplier || 1));
                if (ability.delayedStrike) {
                    this.pendingAbilityStrike = { name: ability.name, damage: finalDmg, side: "player" };
                    this.confused = "player";
                    effectLogs.push(`${attackerName} used ${ability.name}! ${defenderName} is marked for a devastating strike!`);
                    effectLogs.push(`🔮 ${attackerName} is focused and will skip their next turn...`);
                } else {
                    this.enemyPet.currentHP = Math.max(0, this.enemyPet.currentHP - finalDmg);
                    enemyFainted = this.enemyPet.currentHP <= 0;

                    let logText = `${attackerName} used ${ability.name}! Deals ${finalDmg} damage to ${defenderName}`;
                    if (result.isCrit) logText += " (CRITICAL!)";
                    if (result.typeMult > 1) logText += " (Super effective!)";
                    else if (result.typeMult < 1) logText += " (Not very effective)";
                    effectLogs.push(logText);

                    if (ability.recoil) {
                        const recoilDamage = Math.floor(finalDmg * ability.recoil);
                        if (recoilDamage > 0) {
                            this.playerPet.currentHP = Math.max(1, this.playerPet.currentHP - recoilDamage);
                            effectLogs.push(`💥 ${attackerName} takes ${recoilDamage} recoil damage!`);
                        }
                    }
                    if (ability.drainPercent) {
                        const healAmount = Math.floor(finalDmg * ability.drainPercent * (1 + EquipmentSystem.getBonus(this.playerPet, "healingBonus")));
                        this.playerPet.currentHP = Math.min(playerMaxHP, this.playerPet.currentHP + healAmount);
                        if (healAmount > 0) effectLogs.push(`💚 ${attackerName} recovers ${healAmount} HP!`);
                    }
                    if (ability.attackDrop) {
                        this.enemyStatMods.attack = Math.max(-6, this.enemyStatMods.attack - ability.attackDrop);
                        effectLogs.push(`📉 ${defenderName}'s attack was lowered by ${ability.attackDrop} stage(s)!`);
                    }
                    if (ability.defenseDrop) {
                        this.enemyStatMods.defense = Math.max(-6, this.enemyStatMods.defense - ability.defenseDrop);
                        effectLogs.push(`📉 ${defenderName}'s defense was lowered by ${ability.defenseDrop} stage(s)!`);
                    }
                    if (ability.speedDrop) {
                        const stages = typeof ability.speedDrop === "number" ? ability.speedDrop : 1;
                        this.enemyStatMods.speed = Math.max(-6, this.enemyStatMods.speed - stages);
                        effectLogs.push(`📉 ${defenderName}'s speed was lowered by ${stages} stage(s)!`);
                    }
                    if (ability.confuse && Math.random() < ability.confuseChance) {
                        this.confused = "enemy";
                        effectLogs.push(`🧠 ${defenderName} is confused and may skip their next turn!`);
                    }
                    if (ability.freezeChance && Math.random() < ability.freezeChance) {
                        this.confused = "enemy";
                        effectLogs.push(`❄️ ${defenderName} is frozen and may skip their next turn!`);
                    }
                    if (ability.poison) {
                        this.poisoned = "enemy";
                        this.poisonDuration.enemy = ability.poisonDuration || 3;
                        effectLogs.push(`☠️ ${defenderName} is now poisoned for ${this.poisonDuration.enemy} turns!`);
                    }
                    if (ability.bleed) {
                        this.bleeding = "enemy";
                        this.bleedDamage = finalDmg;
                        effectLogs.push(`🩸 ${defenderName} is now bleeding!`);
                    }
                    if (ability.burn) {
                        this.burning = "enemy";
                        this.burnDamage = finalDmg;
                        this.burnDuration.enemy = ability.burnDuration || 3;
                        effectLogs.push(`🔥 ${defenderName} is now burning for ${this.burnDuration.enemy} turns!`);
                    }
                }
            }
        }

        // Non-damaging effects apply even if the attack was dodged
        if (ability.shield) {
            this.shield.player = { turns: ability.shieldDuration, percent: ability.shieldPercent };
            effectLogs.push(`🛡️ ${attackerName} is now shielded for ${ability.shieldDuration} turns (blocks ${Math.floor(ability.shieldPercent * 100)}% damage)!`);
        }
        if (ability.statBuff) {
            this.playerStatMods[ability.statBuff] = Math.min(6, this.playerStatMods[ability.statBuff] + ability.buffStages);
            effectLogs.push(`⚡ ${attackerName}'s ${ability.statBuff} rose by ${ability.buffStages} stage(s)!`);
        }
        if (ability.healSelf) {
            const healAmount = Math.floor(playerMaxHP * ability.healSelf);
            this.playerPet.currentHP = Math.min(playerMaxHP, this.playerPet.currentHP + healAmount);
            if (healAmount > 0) effectLogs.push(`💚 ${attackerName} recovered ${healAmount} HP!`);
        }

        effectLogs.forEach(text => this.addLog(text));

        this.playerAbilityCooldowns[ability.name] = ability.cooldown;
        this.isPlayerTurn = false;
        UIManager.updateBattleScreen();

        if (enemyFainted) {
            this.endBattle(true);
            return;
        }
        this.scheduleBattleAction(() => this.enemyTurn());
    },
  
      addLog(text) {
        this.battleLog.unshift({ text, time: new Date().toLocaleTimeString() });
        if (this.battleLog.length > 20) this.battleLog.pop();
    },

    endBattle(playerWon) {
        if (!this.active) return;
        this.active = false;
        this.recordBattle(playerWon);

        // Trigger victory/defeat cinematics
        if (playerWon) {
            UIManager.triggerVictoryCinematic();
        } else {
            UIManager.triggerDefeatCinematic();
        }

        const xpMultiplier = 1 + EquipmentSystem.getBonus(this.playerPet, "xpGain");
        const petXPReward = Math.floor(this.enemyPet.level * 20 * xpMultiplier);
        const moneyReward = this.enemyPet.level * 20;

        if (playerWon) {
            this.petsDefeated = this.petsDefeated + 1;
            PlayerSystem.totalBattles++;
            PlayerSystem.totalWins++;
            PlayerSystem.battleStreak++;
            if (PlayerSystem.battleStreak > PlayerSystem.bestStreak) {
                PlayerSystem.bestStreak = PlayerSystem.battleStreak;
            }
            // Update quest progress for defeating pets
            const enemyType = PetTypes[this.enemyPet.typeId]?.type;
            if (enemyType) {
                DataManager.updateQuestProgress("defeat", enemyType);
            }
            if (!this.hasSwitchedPet) {
                DataManager.updateQuestProgress("winNoSwitch", "any");
            }
            for (const playerType of this.battlePetTypes) {
                DataManager.updateQuestProgress("winWithType", playerType);
            }

            // Check achievements
            AchievementSystem.checkAchievement("defeat10");
            AchievementSystem.checkAchievement("defeat50");
            AchievementSystem.checkAchievement("defeat100");
            AchievementSystem.checkAchievement("win10");
            AchievementSystem.checkAchievement("win25");
            AchievementSystem.checkAchievement("win50");
            AchievementSystem.checkAchievement("streak5");
            AchievementSystem.checkAchievement("streak10");

            // Win streak bonus multiplier (player XP only) - increased to 10x+ cap
            const streakMultiplier = 1 + Math.min(PlayerSystem.battleStreak * 0.15, 9.0);

            // Type advantage bonus (player XP only)
            const playerTemplate = PetTypes[this.playerPet.typeId];
            const enemyTemplate = PetTypes[this.enemyPet.typeId];
            const typeMult = this.getTypeEffectiveness(playerTemplate.type, enemyTemplate.type);
            const typeAdvantageMultiplier = typeMult > 1 ? 1.2 : 1;

            // Player XP (per plan: enemy.level * 10, with streak & type bonuses)
            const playerBaseXP = this.enemyPet.level * 10;
            const totalXP = Math.floor(playerBaseXP * streakMultiplier * typeAdvantageMultiplier * xpMultiplier);
            const playerLevelUp = addXP(totalXP);

            const streakText = PlayerSystem.battleStreak > 0 ? ` [Streak: ${PlayerSystem.battleStreak}x${streakMultiplier.toFixed(1)}]` : "";
            this.addLog(`🎉 Victory! +${totalXP} XP, +${moneyReward} Gold${streakText}`);
            if (playerLevelUp) {
                this.addLog(`⬆ Player Level Up! Now level ${PlayerSystem.level}`);
            }
            
            // Winner gets half the pet XP; the other half is split among the rest of the party
            const actualPet = PetManager.pets.find(p => String(p.id) === String(this.playerPet.id));
            const winnerXP = Math.floor(petXPReward / 2);
            const partyPool = petXPReward - winnerXP;
            if (actualPet) {
                const oldMaxHP = PetManager.calculateMaxHP(PetTypes[actualPet.typeId], actualPet.level, actualPet);
                const hpPercent = this.playerPet.currentHP / oldMaxHP;
                PetManager.gainXP(actualPet, winnerXP);
                const newMaxHP = PetManager.calculateMaxHP(PetTypes[actualPet.typeId], actualPet.level, actualPet);
                actualPet.currentHP = Math.floor(newMaxHP * hpPercent);
            }

            const otherPartyPets = PetManager.pets.filter(p => actualPet && String(p.id) !== String(actualPet.id));
            if (otherPartyPets.length > 0) {
                const shareEach = Math.floor(partyPool / otherPartyPets.length);
                if (shareEach > 0) {
                    for (const partyPet of otherPartyPets) {
                        PetManager.gainXP(partyPet, shareEach);
                    }
                    this.addLog(`👥 Party share: +${shareEach} XP to ${otherPartyPets.length} teammate(s)!`);
                }
            } else if (actualPet && partyPool > 0) {
                PetManager.gainXP(actualPet, partyPool);
            }
            
            Economy.money += moneyReward;
            
            const enemyElement = PetTypes[this.enemyPet.typeId]?.type;
            const zoneId = Exploration.currentFloor?.zoneId;
            const enemyLevel = this.enemyPet.level;
            
            // 20% chance to drop an XP Orb when defeating a wild pet
            if (Math.random() < 0.30) {
                Economy.inventory.xpOrb = (Economy.inventory.xpOrb || 0) + 1;
                this.addLog("✨ Found an XP Orb!");
            }
            
            const resourceNames = {
                woodStick: "Wood Stick", rock: "Rock", leather: "Leather",
                ore: "Ore", herbs: "Herbs", crystal: "Crystal", darkRock: "Dark Rock"
            };
            const resourceEmojis = {
                woodStick: "🪵", rock: "🪨", leather: "🥾", ore: "⛏️",
                herbs: "🌿", crystal: "💎", darkRock: "🟣"
            };
            
            // Primary resource drop based on enemy element (60% chance, 1-2 qty)
            const materialDropBonus = EquipmentSystem.getBonus(this.playerPet, "materialDropChance");
            if (Math.random() < Math.min(1, 0.60 + materialDropBonus)) {
                const resource = this.primaryMaterialDrops[enemyElement];
                const qty = Math.random() < 0.3 ? 2 : 1;
                if (resource) {
                    Economy.inventory[resource] = (Economy.inventory[resource] || 0) + qty;
                    this.addLog(`${resourceEmojis[resource]} Found ${qty}x ${resourceNames[resource]}!`);
                }
            }
            
            // Zone secondary resource drop (40% chance, 1 qty)
            if (Math.random() < Math.min(1, 0.40 + materialDropBonus)) {
                const resource = zoneId ? this.zoneMaterialDrops[zoneId] : null;
                if (resource) {
                    Economy.inventory[resource] = (Economy.inventory[resource] || 0) + 1;
                    this.addLog(`${resourceEmojis[resource]} Found 1x ${resourceNames[resource]}!`);
                }
            }

            this.dropSpecialMaterials(enemyElement, materialDropBonus);
            
            // 5% chance to drop 2 Gems when defeating a wild pet over level 20
            if (enemyLevel > 20 && Math.random() < 0.30) {
                Economy.inventory.gem = (Economy.inventory.gem || 0) + 2;
                this.addLog("💎 Found 2 Gems!");
            }
            
            // 10% chance to drop a Rare XP Orb when defeating a wild pet over level 30
            if (enemyLevel > 30 && Math.random() < 0.10) {
                Economy.inventory.rareXpOrb = (Economy.inventory.rareXpOrb || 0) + 1;
                this.addLog("✨ Found a Rare XP Orb!");
            }

            // 5% chance to drop a Boss Key when defeating a wild pet
            BossSystem.dropBossKey();

            // Give boss rewards if this was a boss battle
            if (this.isBossBattle && this.currentBoss) {
                BossSystem.giveBossRewards(this.currentBoss);
                this.isBossBattle = false;
                this.currentBoss = null;
            }
        } else {
            PlayerSystem.battleStreak = 0;
            PlayerSystem.totalBattles++;
            this.addLog(`💀 Defeat! Your pet needs healing...`);

            const opponentTemplate = PetTypes[this.enemyPet.typeId];
            const opponentName = this.getPetName(this.enemyPet);
            const opponentMaxHP = opponentTemplate
                ? PetManager.calculateMaxHP(opponentTemplate, this.enemyPet.level, this.enemyPet)
                : null;
            const equipment = Object.fromEntries(
                Object.entries(this.enemyPet.equipmentSlots || {}).map(([slot, itemId]) => [
                    slot,
                    itemId ? EquipmentSystem.equipment[itemId]?.name || itemId : null
                ])
            );
            console.groupCollapsed(`You lost to ${opponentName} (Level ${this.enemyPet.level})`);
            console.log("Opponent details:", {
                name: opponentName,
                type: opponentTemplate?.type || "Unknown",
                level: this.enemyPet.level,
                tier: this.enemyPet.tier || "D1",
                shiny: Boolean(this.enemyPet.shiny),
                rare: Boolean(this.enemyPet.isRare),
                prestigeLevel: this.enemyPet.prestigeLevel || 0,
                hp: `${this.enemyPet.currentHP}/${opponentMaxHP ?? "unknown"}`,
                stats: { ...(this.enemyPet.stats || {}) },
                abilities: opponentTemplate?.abilities || (opponentTemplate?.ability ? [opponentTemplate.ability] : []),
                passives: opponentTemplate?.passive || [],
                equipment,
                battleType: this.isBossBattle ? "Boss battle" : "Wild battle",
                zone: Exploration.currentFloor?.zoneId || null,
                floor: Exploration.currentFloor?.floorIndex || null,
                petId: this.enemyPet.id
            });
            console.log("Full opponent pet data:", {
                ...this.enemyPet,
                stats: { ...(this.enemyPet.stats || {}) },
                equipmentSlots: { ...(this.enemyPet.equipmentSlots || {}) }
            });
            console.groupEnd();
            
            // Update actual player pet
            const actualPet = PetManager.pets.find(p => String(p.id) === String(this.playerPet.id));
            if (actualPet) {
                actualPet.currentHP = Math.floor(actualPet.currentHP / 2);
            }

            if (this.isBossBattle) {
                this.isBossBattle = false;
                this.currentBoss = null;
            }
        }
        
        DataManager.save();
        UIManager.updateBattleScreen();
        if (Exploration.autoExplore.active) {
            UIManager.updateCurrency();
            UIManager.updateTeamPower();
            UIManager.updatePlayerLevelDisplay();
        }
        
        this.scheduleBattleAction(() => {
            if (Exploration.autoExplore.active && Exploration.autoExplore.mode === "boss" && playerWon) {
                UIManager.showAutoExploreNotification(`Boss victory! +${moneyReward} gold and boss rewards`, "success");
                UIManager.startNextAutoBoss();
            } else if (Exploration.autoExplore.active && Exploration.autoExplore.mode === "boss" && !playerWon) {
                UIManager.showAutoExploreNotification("Defeat! Auto boss farming stopped.", "error");
                UIManager.stopAutoBossFarm("Auto boss farming stopped after a defeat.");
            } else if (Exploration.autoExplore.active && playerWon) {
                UIManager.showAutoExploreNotification(`Victory! +${petXPReward} pet XP, +${moneyReward} gold`, "success");
                UIManager.startNextAutoExplore();
            } else if (Exploration.autoExplore.active && !playerWon) {
                UIManager.showAutoExploreNotification("Defeat! Auto-explore stopped.", "error");
                Exploration.autoExplore.active = false;
                BattleSystem.autoExploreActive = false;
                BattleSystem.autoExplorePetId = null;
                UIManager.showScreen("mainScreen");
                UIManager.renderPets();
                UIManager.updateCurrency();
                UIManager.updateTeamPower();
                UIManager.updatePlayerLevelDisplay();
            } else {
                UIManager.showScreen("mainScreen");
                UIManager.renderPets();
                UIManager.updateCurrency();
                UIManager.updateTeamPower();
                UIManager.updatePlayerLevelDisplay();
            }
        }, 500, true);
    },

    recordBattle(playerWon) {
        const isBossBattle = this.isBossBattle;
        const zoneId = isBossBattle ? null : Exploration.currentFloor?.zoneId || null;
        const zone = zoneId ? Exploration.zones[zoneId] : null;
        const describePet = pet => {
            const template = PetTypes[pet.typeId];
            const maxHP = template
                ? PetManager.calculateMaxHP(template, pet.level, pet)
                : pet.currentHP;
            return {
                name: this.getPetName(pet),
                typeId: pet.typeId,
                level: pet.level,
                tier: pet.tier || "D1",
                shiny: Boolean(pet.shiny),
                currentHP: pet.currentHP,
                maxHP
            };
        };
        const record = {
            id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
            date: new Date().toISOString(),
            won: playerWon,
            battleType: isBossBattle ? "Boss" : "Wild",
            bossName: isBossBattle ? this.currentBoss?.name || this.getPetName(this.enemyPet) : null,
            zoneId,
            zoneName: zone?.name || null,
            floor: zoneId ? Exploration.currentFloor?.floorIndex || null : null,
            turns: this.turnCount,
            player: describePet(this.playerPet),
            opponent: describePet(this.enemyPet)
        };
        const stats = PlayerSystem.battleStats;
        stats.totalBattles++;
        stats.totalTurns += this.turnCount;
        if (playerWon) stats.wins++;
        else stats.losses++;
        if (isBossBattle) {
            stats.bossBattles++;
            if (playerWon) stats.bossWins++;
        } else {
            stats.wildBattles++;
            if (playerWon) stats.wildWins++;
        }
        PlayerSystem.battleHistory.unshift(record);
        if (PlayerSystem.battleHistory.length > 50) PlayerSystem.battleHistory.length = 50;
    },

    tryCatch(wildPet) {
        if (this.isBossBattle) {
            return { success: false, reason: "Bosses cannot be caught!" };
        }
        const catchRate = (1 - (wildPet.currentHP / PetManager.calculateMaxHP(PetTypes[wildPet.typeId], wildPet.level, wildPet))) * 0.5 + 0.1;
        
        // Check for catch items
        let ballPower = 1;
        if (Economy.inventory.ultraBall > 0) {
            Economy.inventory.ultraBall--;
            ballPower = 2.5;
        } else if (Economy.inventory.greatBall > 0) {
            Economy.inventory.greatBall--;
            ballPower = 1.5;
        } else if (Economy.inventory.basicBall > 0) {
            Economy.inventory.basicBall--;
        } else {
            return { success: false, reason: "No catch balls!" };
        }
        
        const finalChance = Math.min(0.9, catchRate * ballPower);
        const success = Math.random() < finalChance;
        
        if (success && PetManager.pets.length < PetManager.maxPartySize) {
            PetManager.pets.push(wildPet);
            PlayerSystem.totalCatches++;
            PlayerSystem.lastRareCatch = wildPet.isRare === true;
            // Update quest progress for catching
            DataManager.updateQuestProgress("catch", "any");
            AchievementSystem.checkAchievement("firstCatch");
            AchievementSystem.checkAchievement("catch10");
            AchievementSystem.checkAchievement("catch25");
            if (wildPet.isRare) {
                AchievementSystem.checkAchievement("rareCatch");
                PlayerSystem.lastRareCatch = false;
            }
            if (wildPet.shiny) {
                AchievementSystem.checkAchievement("shiny");
            }
            DataManager.save();
            return { success: true, reason: "Caught!" };
        } else if (success && PetManager.pets.length + PetManager.storage.length < PetManager.maxTotalPets) {
            PetManager.storage.push(wildPet);
            PlayerSystem.totalCatches++;
            PlayerSystem.lastRareCatch = wildPet.isRare === true;
            // Update quest progress for catching
            DataManager.updateQuestProgress("catch", "any");
            AchievementSystem.checkAchievement("firstCatch");
            AchievementSystem.checkAchievement("catch10");
            AchievementSystem.checkAchievement("catch25");
            if (wildPet.isRare) {
                AchievementSystem.checkAchievement("rareCatch");
                PlayerSystem.lastRareCatch = false;
            }
            if (wildPet.shiny) {
                AchievementSystem.checkAchievement("shiny");
            }
            DataManager.save();
            return { success: true, reason: "Caught! Sent to Pet Storage 📦." };
        } else if (success) {
            return { success: false, reason: "Storage full! (Max 300 total pets)" };
        } else {
            return { success: false, reason: "It broke free!" };
        }
    }
};
