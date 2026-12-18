// Game state module for AirPets: Battle in the Clouds
// Global game state object - window.GameState

"use strict";

const MAX_GAME_LEVEL=100;
const MAX_DRONE_STAT_LEVELS={speed:15,armor:20,weapon:12};
const MAX_FEED_ENERGY=15;
const ENERGY_REGEN_MS=20000;
const PET_RARITIES={
  common:{id:"common",nameKey:"rarity_common",color:"#94a3b8",weight:60},
  rare:{id:"rare",nameKey:"rarity_rare",color:"#3b82f6",weight:25},
  epic:{id:"epic",nameKey:"rarity_epic",color:"#a855f7",weight:12},
  legendary:{id:"legendary",nameKey:"rarity_legendary",color:"#f59e0b",weight:3}
};
const PETS_DB={
  cloud_cat:{id:"cloud_cat",nameKey:"pet_cloud_cat",icon:"cloud_cat",rarity:"common",bonusStat:"feedPointsMultiplier",bonusValue:1.0},
  thunder_dog:{id:"thunder_dog",nameKey:"pet_thunder_dog",icon:"thunder_dog",rarity:"rare",bonusStat:"feedPointsMultiplier",bonusValue:1.2},
  sky_dragon:{id:"sky_dragon",nameKey:"pet_sky_dragon",icon:"sky_dragon",rarity:"epic",bonusStat:"damageMultiplier",bonusValue:1.1},
  star_fox:{id:"star_fox",nameKey:"pet_star_fox",icon:"star_fox",rarity:"epic",bonusStat:"criticalChance",bonusValue:0.15},
  turbo_owl:{id:"turbo_owl",nameKey:"pet_turbo_owl",icon:"turbo_owl",rarity:"legendary",bonusStat:"attackSpeed",bonusValue:0.2}
};
const INITIAL_UNLOCKED=["cloud_cat"];
const MAX_LEGENDARY_PITY=30;
const DUPLICATES_PER_UPGRADE=5;
const MAX_PET_UPGRADE_LEVEL=51;

function normalizePetIds(pets){
  return Array.from(new Set(pets.map(function(pet){
    if(typeof pet==="string")return pet;
    return pet&&typeof pet.id==="string"?pet.id:null;
  }).filter(Boolean)));
}

function normalizePityCounter(value){
  return Number.isInteger(value)&&value>=0?Math.min(value,MAX_LEGENDARY_PITY):0;
}

function normalizePetProgress(unlockedPets,savedProgress){
  const progress={};
  unlockedPets.forEach(function(petId){
    if(!PETS_DB[petId])return;
    const saved=savedProgress&&savedProgress[petId];
    const level=saved&&Number.isInteger(saved.level)?Math.max(1,Math.min(MAX_PET_UPGRADE_LEVEL,saved.level)):1;
    const duplicateCount=level>=MAX_PET_UPGRADE_LEVEL?0:
      saved&&Number.isInteger(saved.duplicateCount)?Math.max(0,Math.min(DUPLICATES_PER_UPGRADE-1,saved.duplicateCount)):0;
    progress[petId]={level:level,duplicateCount:duplicateCount};
  });
  return progress;
}

function getPetPools(){
  const pools={};
  Object.keys(PET_RARITIES).forEach(function(rarityId){pools[rarityId]=[]});
  Object.keys(PETS_DB).forEach(function(petId){
    const pet=PETS_DB[petId];
    if(pools[pet.rarity])pools[pet.rarity].push(pet);
  });
  return pools;
}

window.PET_RARITIES=PET_RARITIES;
window.PETS_DB=PETS_DB;
window.MAX_LEGENDARY_PITY=MAX_LEGENDARY_PITY;
window.MAX_GAME_LEVEL=MAX_GAME_LEVEL;
window.MAX_PET_UPGRADE_LEVEL=MAX_PET_UPGRADE_LEVEL;
window.DRONE_STAT_MAX_LEVELS=MAX_DRONE_STAT_LEVELS;
window.MAX_FEED_ENERGY=MAX_FEED_ENERGY;
window.ENERGY_REGEN_MS=ENERGY_REGEN_MS;

window.GameState=function(){
  this.feedPoints=10;
  this.level=1;
  this.feedEnergy=MAX_FEED_ENERGY;
  this.lastEnergyTimestamp=Date.now();
  this.campaignCompleted=false;
  this.consecutiveLosses=0;
  this.activePetId="cloud_cat";
  this.unlockedPets=INITIAL_UNLOCKED.slice();
  this.drone={speed:1,armor:1,weapon:1};
  this.pityCounter=0;
  this.petProgress=normalizePetProgress(this.unlockedPets,{});
  this._initStorage();
};

// Storage initialization
window.GameState.prototype._initStorage=function(){
  try{
    const d=localStorage.getItem("airpets_game_v1");
    if(d){
      const s=JSON.parse(d);
      if(s.feedPoints!==undefined)this.feedPoints=s.feedPoints;
      if(s.level!==undefined)this.level=Math.max(1,Math.min(MAX_GAME_LEVEL,Math.floor(Number(s.level))||1));
      if(Number.isFinite(s.feedEnergy))this.feedEnergy=Math.max(0,Math.min(MAX_FEED_ENERGY,Math.floor(s.feedEnergy)));
      if(Number.isFinite(s.lastEnergyTimestamp))this.lastEnergyTimestamp=s.lastEnergyTimestamp;
      this.campaignCompleted=s.campaignCompleted===true;
      if(this.campaignCompleted)this.level=MAX_GAME_LEVEL;
      if(Number.isInteger(s.consecutiveLosses))this.consecutiveLosses=Math.max(0,s.consecutiveLosses);
      if(s.activePetId!==undefined)this.activePetId=s.activePetId;
      if(Array.isArray(s.unlockedPets))this.unlockedPets=normalizePetIds(s.unlockedPets);
      this.pityCounter=normalizePityCounter(s.pityCounter);
      this.petProgress=normalizePetProgress(this.unlockedPets,s.petProgress);
      if(s.drone&&typeof s.drone=="object"){
        this.drone={
          speed:Math.max(1,Math.min(MAX_DRONE_STAT_LEVELS.speed,Math.floor(Number(s.drone.speed))||1)),
          armor:Math.max(1,Math.min(MAX_DRONE_STAT_LEVELS.armor,Math.floor(Number(s.drone.armor))||1)),
          weapon:Math.max(1,Math.min(MAX_DRONE_STAT_LEVELS.weapon,Math.floor(Number(s.drone.weapon))||1))
        };
      }
      if(this.activePetId&&!this.unlockedPets.includes(this.activePetId))this.activePetId=this.unlockedPets[0];
    }
    this.updateEnergy();
  }catch(e){console.warn("Corrupted state, using defaults:",e.message)}
};

// Save to localStorage
window.GameState.prototype.save=function(){
  try{
    localStorage.setItem("airpets_game_v1",JSON.stringify({
      feedPoints:this.feedPoints,
      level:this.level,
      feedEnergy:this.feedEnergy,
      lastEnergyTimestamp:this.lastEnergyTimestamp,
      campaignCompleted:this.campaignCompleted,
      consecutiveLosses:this.consecutiveLosses,
      activePetId:this.activePetId,
      unlockedPets:this.unlockedPets,
      pityCounter:this.pityCounter,
      petProgress:this.petProgress,
      drone:{speed:this.drone.speed,armor:this.drone.armor,weapon:this.drone.weapon}
    }));
    return true;
  }catch(e){console.error("Save error:",e.message);return false}
};

// Feed pet: level-scaled base gain, saves progress, with pet bonus multiplier
window.GameState.prototype.feedPet=function(){
  this.updateEnergy();
  if(this.feedEnergy<=0){
    this.save();
    return 0;
  }
  const baseGain = 1 + Math.floor(this.level/3);
  const pet = PETS_DB[this.activePetId];
  let gain = baseGain;
  if (pet && pet.bonusStat === "feedPointsMultiplier") {
    const upgradeInfo = this.getPetUpgradeInfo(this.activePetId);
    const multiplier = pet.bonusValue * (1 + upgradeInfo.bonusPercent / 100);
    gain = Math.round(baseGain * multiplier);
  }
  this.feedPoints += gain;
  this.feedEnergy -= 1;
  this.save();
  return gain;
};

window.GameState.prototype.updateEnergy=function(){
  const now=Date.now();
  const elapsed=Math.max(0,now-(Number.isFinite(this.lastEnergyTimestamp)?this.lastEnergyTimestamp:now));
  if(this.feedEnergy>=MAX_FEED_ENERGY){
    this.lastEnergyTimestamp=now;
    return this.feedEnergy;
  }
  const recovered=Math.floor(elapsed/ENERGY_REGEN_MS);
  if(recovered>0){
    this.feedEnergy=Math.min(MAX_FEED_ENERGY,this.feedEnergy+recovered);
    this.lastEnergyTimestamp=(Number.isFinite(this.lastEnergyTimestamp)?this.lastEnergyTimestamp:now)+recovered*ENERGY_REGEN_MS;
  }
  if(this.feedEnergy>=MAX_FEED_ENERGY)this.lastEnergyTimestamp=now;
  return this.feedEnergy;
};

window.GameState.prototype.refillEnergy=function(){
  this.feedEnergy=MAX_FEED_ENERGY;
  this.lastEnergyTimestamp=Date.now();
  this.save();
  return this.feedEnergy;
};

// Get upgrade cost from the current level of the selected drone stat.
window.GameState.prototype.getUpgradeCost=function(statName){
  const statLevel=this.drone&&this.drone[statName]?this.drone[statName]:1;
  return Math.floor(8*Math.pow(statLevel,1.35));
}

// Convert excess feed points into a random pet duplicate (endgame sink)
window.GameState.prototype.buyPetDuplicate=function(){
  const cost = 150;
  if (this.feedPoints < cost) {
    return { success: false, error: "not enough feed points", required: cost, remaining: this.feedPoints };
  }
  this.feedPoints -= cost;
  this.save();
  const unlocked = this.unlockRandomPet();
  return { success: true, unlocked: unlocked, remaining: this.feedPoints };
}

// Upgrade drone if enough points
window.GameState.prototype.upgradeDrone=function(statName){
  if(!Object.prototype.hasOwnProperty.call(MAX_DRONE_STAT_LEVELS,statName)){
    return {success:false,error:"invalid stat"};
  }
  if(this.drone[statName]>=MAX_DRONE_STAT_LEVELS[statName]){
    return {success:false,error:"max level reached"};
  }
  const cost=this.getUpgradeCost(statName);
  if(this.feedPoints>=cost){
    this.feedPoints-=cost;
    if(statName==="speed")this.drone.speed+=1;
    if(statName==="armor")this.drone.armor+=1;
    if(statName==="weapon")this.drone.weapon+=1;
    this.save();
    return {success:true,drone:{...this.drone},remaining:this.feedPoints};
  }
  return {success:false,error:"not enough feed points",required:cost,remaining:this.feedPoints};
};

// Unlock random pet from pool after level/boss
window.GameState.prototype.getPetDropChances=function(){
  const guaranteed=this.pityCounter>=MAX_LEGENDARY_PITY;
  return Object.keys(PET_RARITIES).map(function(rarityId){
    const rarity=PET_RARITIES[rarityId];
    const chance=guaranteed?(rarityId==="legendary"?100:0):rarity.weight;
    return {id:rarityId,nameKey:rarity.nameKey,color:rarity.color,weight:rarity.weight,chance:chance};
  });
};

window.GameState.prototype.getPetUpgradeInfo=function(petId){
  const progress=this.petProgress[petId]||{level:1,duplicateCount:0};
  return {
    level:progress.level,
    duplicateCount:progress.duplicateCount,
    duplicatesRequired:DUPLICATES_PER_UPGRADE,
    bonusPercent:Math.min(250,(progress.level-1)*5),
    maxed:progress.level>=MAX_PET_UPGRADE_LEVEL
  };
};

window.GameState.prototype.unlockRandomPet=function(){
  const pools=getPetPools();
  let selectedRarity;
  const guaranteed=this.pityCounter>=MAX_LEGENDARY_PITY;
  if(guaranteed){
    selectedRarity="legendary";
  }else{
    const availableRarities=Object.keys(PET_RARITIES);
    const totalWeight=availableRarities.reduce(function(total,rarityId){return total+PET_RARITIES[rarityId].weight},0);
    let roll=Math.random()*totalWeight;
    selectedRarity=availableRarities[availableRarities.length-1];
    for(let i=0;i<availableRarities.length;i++){
      const rarityId=availableRarities[i];
      roll-=PET_RARITIES[rarityId].weight;
      if(roll<0){selectedRarity=rarityId;break}
    }
  }

  const petPool=pools[selectedRarity];
  const pet=petPool[Math.floor(Math.random()*petPool.length)];
  const isNewPet=!this.unlockedPets.includes(pet.id);
  let leveledUp=false;
  let maxed=false;
  if(isNewPet){
    this.unlockedPets.push(pet.id);
    this.petProgress[pet.id]={level:1,duplicateCount:0};
  }else{
    const progress=this.petProgress[pet.id]||(this.petProgress[pet.id]={level:1,duplicateCount:0});
    if(progress.level>=MAX_PET_UPGRADE_LEVEL){
      maxed=true;
    }else{
      progress.duplicateCount++;
      if(progress.duplicateCount>=DUPLICATES_PER_UPGRADE){
        progress.level++;
        progress.duplicateCount=0;
        leveledUp=true;
        maxed=progress.level>=MAX_PET_UPGRADE_LEVEL;
      }
    }
  }

  if(pet.rarity==="legendary")this.pityCounter=0;
  else this.pityCounter=Math.min(MAX_LEGENDARY_PITY,this.pityCounter+1);

  this.save();
  const upgradeInfo=this.getPetUpgradeInfo(pet.id);
  return {
    id:pet.id,
    nameKey:pet.nameKey,
    rarity:pet.rarity,
    rarityNameKey:PET_RARITIES[pet.rarity].nameKey,
    rarityColor:PET_RARITIES[pet.rarity].color,
    guaranteed:guaranteed,
    isNewPet:isNewPet,
    leveledUp:leveledUp,
    maxed:maxed,
    level:upgradeInfo.level,
    duplicateCount:upgradeInfo.duplicateCount,
    duplicatesRequired:upgradeInfo.duplicatesRequired,
    bonusPercent:upgradeInfo.bonusPercent
  };
};

// Convenience alias
window.GameState.prototype.feed=window.GameState.prototype.feedPet;