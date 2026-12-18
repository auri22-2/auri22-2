"use strict";

document.addEventListener("DOMContentLoaded", function () {
  document.addEventListener("contextmenu", function (event) {
    event.preventDefault();
  });

  const getSVG = window.GameSprites.getSVG;
  const spritePreload = window.GameSprites.preload();

  // Создаём экземпляр состояния игры
  const game = new window.GameState();
  window.gameInstance = game;

  // Элементы DOM
  const elTitle = document.getElementById("game-title");
  const elFeedLabel = document.getElementById("feed-label");
  const elFeedCount = document.getElementById("feed-count");
  const elLevelLabel = document.getElementById("level-label");
  const elLevelCount = document.getElementById("level-count");
  const elFeedPillIcon = document.getElementById("feed-pill-icon");
  const elLevelPillIcon = document.getElementById("level-pill-icon");
  const elPetName = document.getElementById("active-pet-name");
  const elPetIcon = document.getElementById("active-pet-icon");
  const elDroneUnit = document.querySelector(".drone-unit");
  const elFloatingLayer = document.getElementById("floating-layer");
  const elPetDropInfo = document.getElementById("pet-drop-info");
  const elBtnPetIndex = document.getElementById("btn-pet-index");
  const elPetIndexModal = document.getElementById("pet-index-modal");
  const elPetIndexTitle = document.getElementById("pet-index-title");
  const elPetIndexList = document.getElementById("pet-index-list");
  const elBtnClosePetIndex = document.getElementById("btn-close-pet-index");
  const elBtnFeed = document.getElementById("btn-feed");
  const elFeedBtnText = document.getElementById("feed-btn-text");
  const elFeedBtnIcon = document.getElementById("feed-btn-icon");
  const elBossProgress = document.getElementById("boss-progress");
  const elPetsCollection = document.getElementById("pets-collection");
  const elUpgradesTitle = document.getElementById("upgrades-title");
  const elUpgradesList = document.getElementById("upgrades-list");
  const elBtnBattle = document.getElementById("btn-battle");
  const elBattleBtnText = document.getElementById("battle-btn-text");
  const elBattleBtnIcon = document.getElementById("battle-btn-icon");
  const elAdminModal = document.getElementById("admin-modal");
  const elAdminTitle = document.getElementById("admin-title");
  const elAdminFeedLabel = document.getElementById("admin-feed-label");
  const elAdminFeedAmount = document.getElementById("admin-feed-amount");
  const elAdminFeedButton = document.getElementById("admin-feed-button");
  const elAdminPetLabel = document.getElementById("admin-pet-label");
  const elAdminPetSelect = document.getElementById("admin-pet");
  const elAdminPetLevelLabel = document.getElementById("admin-pet-level-label");
  const elAdminPetLevel = document.getElementById("admin-pet-level");
  const elAdminPetButton = document.getElementById("admin-pet-button");
  const elAdminGameLevelLabel = document.getElementById("admin-game-level-label");
  const elAdminGameLevel = document.getElementById("admin-game-level");
  const elAdminGameLevelButton = document.getElementById("admin-game-level-button");
  const elAdminStatus = document.getElementById("admin-status");
  const elAdminCloseButton = document.getElementById("admin-close-button");
  const elBtnBuyPet = document.getElementById("btn-buy-pet");
  const elBuyPetResult = document.getElementById("buy-pet-result");
  let adminFocusReturn = null;
  let battleStartPending = false;

  const UPGRADE_META = [
    { key: "speed", labelKey: "stat_speed", icon: "stat_speed" },
    { key: "armor", labelKey: "stat_armor", icon: "stat_armor" },
    { key: "weapon", labelKey: "stat_weapon", icon: "stat_weapon" }
  ];

  const BUY_PET_COST = 150;

  function getPetBonusDescription(pet) {
    const descriptions = {
      feedPointsMultiplier: { key: "pet_bonus_feed", percent: (pet.bonusValue - 1) * 100 },
      damageMultiplier: { key: "pet_bonus_damage", percent: (pet.bonusValue - 1) * 100 },
      attackSpeed: { key: "pet_bonus_attack_speed", percent: pet.bonusValue * 100 },
      criticalChance: { key: "pet_bonus_critical_chance", percent: pet.bonusValue * 100 }
    };
    const bonus = descriptions[pet.bonusStat];
    return window.t(bonus.key).replace("{percent}", Math.round(bonus.percent));
  }

  function getPetCombatStats(petId) {
    const pet = PETS_DB[petId];
    const progress = game.getPetUpgradeInfo(petId);
    const powerMultiplier = 1 + progress.bonusPercent / 100;
    const petBonus = pet.bonusValue * powerMultiplier;
    const baseDamage = 10 + (game.drone.weapon || 1) * 6;
    const damageMultiplier = pet.bonusStat === "damageMultiplier" ? petBonus : 1;
    const criticalChance = pet.bonusStat === "criticalChance" ? Math.min(1, petBonus) : 0;
    return {
      damage: Math.round(baseDamage * damageMultiplier * (1 + criticalChance) * 10) / 10,
      hp: 80 + (game.drone.armor || 1) * 30
    };
  }

  function renderPetIndex() {
    elPetIndexTitle.textContent = window.t("pet_index_title");
    elBtnClosePetIndex.textContent = window.t("continue_btn");
    elPetIndexList.innerHTML = "";

    Object.keys(PETS_DB).forEach(function (petId) {
      const pet = PETS_DB[petId];
      const rarity = window.PET_RARITIES[pet.rarity];
      const unlocked = game.unlockedPets.includes(petId);
      const card = document.createElement("article");
      card.className = "pet-index-card" + (unlocked ? " unlocked" : " locked");
      card.style.setProperty("--pet-rarity-color", rarity.color);

      const heading = document.createElement("div");
      heading.className = "pet-index-heading";

      const icon = document.createElement("span");
      icon.className = "pet-index-icon";
      icon.innerHTML = getSVG(unlocked ? pet.icon : "lock");
      heading.appendChild(icon);

      const name = document.createElement("strong");
      name.className = "pet-index-name";
      name.textContent = unlocked ? window.t(pet.nameKey) : window.t("pet_index_unknown");
      heading.appendChild(name);
      card.appendChild(heading);

      const rarityLabel = document.createElement("span");
      rarityLabel.className = "pet-index-rarity";
      rarityLabel.textContent = window.t(rarity.nameKey);
      rarityLabel.style.color = rarity.color;
      rarityLabel.style.backgroundColor = rarity.color + "22";
      card.appendChild(rarityLabel);

      const bonus = document.createElement("p");
      bonus.className = "pet-index-bonus";
      bonus.textContent = getPetBonusDescription(pet);
      card.appendChild(bonus);

      const status = document.createElement("span");
      status.className = "pet-index-status";
      if (unlocked) {
        const progress = game.getPetUpgradeInfo(petId);
        status.textContent = window.t("pet_level").replace("{level}", progress.level) + " · " +
          window.t("pet_power_bonus").replace("{percent}", progress.bonusPercent);
      } else {
        status.textContent = window.t("pet_index_locked");
      }
      card.appendChild(status);

      if (unlocked) {
        const stats = getPetCombatStats(petId);
        const combatStats = document.createElement("div");
        combatStats.className = "pet-index-combat-stats";

        const damage = document.createElement("span");
        damage.textContent = window.t("pet_index_damage")
          .replace("{damage}", stats.damage.toLocaleString(window.currentLang, { maximumFractionDigits: 1 }));
        combatStats.appendChild(damage);

        const hp = document.createElement("span");
        hp.textContent = window.t("pet_index_hp").replace("{hp}", stats.hp);
        combatStats.appendChild(hp);
        card.appendChild(combatStats);
      }

      elPetIndexList.appendChild(card);
    });
  }

  function closePetIndex() {
    elPetIndexModal.classList.add("hidden");
    elPetIndexModal.setAttribute("aria-hidden", "true");
    elBtnPetIndex.focus();
  }

  function renderAdminPanel() {
    elAdminTitle.textContent = window.t("admin_title");
    elAdminFeedLabel.textContent = window.t("admin_feed_label");
    elAdminFeedButton.textContent = window.t("admin_feed_button");
    elAdminPetLabel.textContent = window.t("admin_pet_label");
    elAdminPetLevelLabel.textContent = window.t("admin_pet_level_label")
      .replace("{max}", window.MAX_PET_UPGRADE_LEVEL);
    elAdminPetButton.textContent = window.t("admin_pet_button");
    elAdminGameLevelLabel.textContent = window.t("admin_game_level_label")
      .replace("{max}", window.MAX_GAME_LEVEL);
    elAdminGameLevelButton.textContent = window.t("admin_level_button");
    elAdminCloseButton.textContent = window.t("continue_btn");
    elAdminPetLevel.max = window.MAX_PET_UPGRADE_LEVEL;
    elAdminGameLevel.max = window.MAX_GAME_LEVEL;
    elAdminGameLevel.value = String(game.level);
    elAdminStatus.textContent = "";
    elAdminStatus.classList.remove("error");

    const selectedPetId = elAdminPetSelect.value;
    elAdminPetSelect.innerHTML = "";
    Object.keys(PETS_DB).forEach(function (petId) {
      const pet = PETS_DB[petId];
      const option = document.createElement("option");
      option.value = petId;
      option.textContent = window.t(pet.nameKey) + " · " +
        window.t(window.PET_RARITIES[pet.rarity].nameKey);
      elAdminPetSelect.appendChild(option);
    });
    if (PETS_DB[selectedPetId]) {
      elAdminPetSelect.value = selectedPetId;
    }
  }

  function openAdminPanel() {
    if (battleStartPending || (window.SkyBattle && !window.SkyBattle.overlay.classList.contains("hidden"))) return;
    if (!elPetIndexModal.classList.contains("hidden")) closePetIndex();
    adminFocusReturn = document.activeElement;
    renderAdminPanel();
    elAdminModal.classList.remove("hidden");
    elAdminModal.setAttribute("aria-hidden", "false");
    elAdminFeedAmount.focus();
  }

  function closeAdminPanel() {
    elAdminModal.classList.add("hidden");
    elAdminModal.setAttribute("aria-hidden", "true");
    if (adminFocusReturn && adminFocusReturn.isConnected) {
      adminFocusReturn.focus();
    }
  }

  function setAdminStatus(message, isError) {
    elAdminStatus.textContent = message;
    elAdminStatus.classList.toggle("error", isError);
  }

  // Анимация всплывающего "+1" при кормлении
  function spawnFloatingPlus(amount) {
    const badge = document.createElement("div");
    badge.className = "float-plus";
    badge.innerHTML = "+" + amount + " " + getSVG("meat");
    const offset = Math.floor(Math.random() * 40) - 20;
    badge.style.left = "calc(50% + " + offset + "px)";
    elFloatingLayer.appendChild(badge);
    setTimeout(function () {
      badge.remove();
    }, 750);
  }

  // Полная отрисовка интерфейса
  function renderAll() {
    document.body.classList.toggle("final-boss-menu", game.level >= window.MAX_GAME_LEVEL);

    // Заголовки и HUD
    document.title = window.t("game_title");
    elTitle.textContent = window.t("game_title");
    elFeedPillIcon.innerHTML = getSVG("meat");
    elFeedLabel.textContent = window.t("feed_points_label");
    elFeedCount.textContent = game.feedPoints;
    elLevelPillIcon.innerHTML = getSVG("level_star");
    elLevelLabel.textContent = window.t("level_label");
    elLevelCount.textContent = game.level;
    elFeedBtnIcon.innerHTML = getSVG("meat");
    if (game.feedEnergy <= 0) {
      elBtnFeed.classList.add("energy-empty");
      elFeedBtnText.textContent = window.t("refill_energy_ad");
    } else {
      elBtnFeed.classList.remove("energy-empty");
      elFeedBtnText.textContent = window.t("feed_btn") + " (" + game.feedEnergy + "/" + window.MAX_FEED_ENERGY + ")";
    }
    if (elBossProgress) {
      const step = game.level % 5 === 0 ? 5 : game.level % 5;
      elBossProgress.innerHTML = "";
      for (let i = 1; i <= 5; i++) {
        const point = document.createElement("span");
        point.className = "boss-progress-point" +
          (i < step ? " completed" : "") +
          (i === step ? " current" : "") +
          (i === 5 ? " boss" : "");
        point.innerHTML = i === 5 ? getSVG("boss_dragon") : getSVG("level_star");
        elBossProgress.appendChild(point);
      }
    }
    elBattleBtnIcon.innerHTML = getSVG("battle_sword");
    elBattleBtnText.textContent = game.campaignCompleted ?
      window.t("campaign_completed") : window.t("battle_btn");
    elBtnBattle.disabled = game.campaignCompleted;
    elBtnPetIndex.innerHTML = getSVG("book") + " " + window.t("pet_index_button");
    document.querySelectorAll(".cloud").forEach(function (cloud) {
      cloud.innerHTML = getSVG("cloud_bg");
    });
    document.querySelector(".drone-core").innerHTML = getSVG("ufo_player");
    elUpgradesTitle.textContent = window.t("upgrades_title");

    // Активный питомец
    const activePet = PETS_DB[game.activePetId] || PETS_DB.cloud_cat;
    elPetName.textContent = window.t(activePet.nameKey);
    elPetIcon.innerHTML = getSVG(activePet.icon);
    renderPetIndex();

    // Коллекция питомцев
    elPetsCollection.innerHTML = "";
    Object.keys(PETS_DB).forEach(function (petId) {
      const pet = PETS_DB[petId];
      const unlocked = game.unlockedPets.includes(petId);
      const slot = document.createElement("button");
      slot.type = "button";
      slot.className = "pet-slot" + (petId === game.activePetId ? " active" : "") + (!unlocked ? " locked" : "");
      slot.innerHTML = getSVG(unlocked ? pet.icon : "lock");
      slot.title = unlocked ? window.t(pet.nameKey) : "???";

      if (unlocked) {
        const rarity = window.PET_RARITIES[pet.rarity];
        const progress = game.getPetUpgradeInfo(petId);
        const levelText = window.t("pet_level").replace("{level}", progress.level);
        const copiesText = progress.maxed ? window.t("pet_max_level") :
          window.t("pet_duplicate_progress").replace("{count}", progress.duplicateCount)
            .replace("{required}", progress.duplicatesRequired);
        slot.style.borderColor = rarity.color;
        slot.title = window.t(pet.nameKey) + " — " + window.t(rarity.nameKey) + " · " + levelText + " · " + copiesText;
        slot.setAttribute("aria-label", slot.title);
        const levelBadge = document.createElement("span");
        levelBadge.className = "pet-slot-level";
        levelBadge.textContent = String(progress.level);
        slot.appendChild(levelBadge);
        slot.addEventListener("click", function () {
          game.activePetId = petId;
          game.save();
          renderAll();
        });
      }
      elPetsCollection.appendChild(slot);
    });

    elPetDropInfo.innerHTML = "";
    const dropTitle = document.createElement("strong");
    dropTitle.className = "pet-drop-title";
    dropTitle.textContent = window.t("pet_drop_title");
    elPetDropInfo.appendChild(dropTitle);

    const dropRates = document.createElement("div");
    dropRates.className = "pet-drop-rates";
    game.getPetDropChances().forEach(function (rarity) {
      const rate = document.createElement("span");
      rate.style.color = rarity.color;
      rate.textContent = window.t(rarity.nameKey) + " " + rarity.chance.toLocaleString(window.currentLang, { maximumFractionDigits: 1 }) + "%";
      dropRates.appendChild(rate);
    });
    elPetDropInfo.appendChild(dropRates);

    const pityStatus = document.createElement("span");
    pityStatus.className = "pet-pity-status";
    pityStatus.textContent = game.pityCounter >= window.MAX_LEGENDARY_PITY ?
      window.t("pity_next") :
      window.t("pity_remaining").replace("{count}", window.MAX_LEGENDARY_PITY - game.pityCounter);
    elPetDropInfo.appendChild(pityStatus);

    // Карточки улучшений
    elUpgradesList.innerHTML = "";
    UPGRADE_META.forEach(function (item) {
      const currentStatLvl = game.drone[item.key] || 1;
      const maxStatLvl = window.DRONE_STAT_MAX_LEVELS[item.key];
      const isMaxed = currentStatLvl >= maxStatLvl;
      const cost = game.getUpgradeCost(item.key);
      const canAfford = game.feedPoints >= cost && !isMaxed;

      const row = document.createElement("div");
      row.className = "upgrade-item";

      row.innerHTML =
        '<div class="upgrade-info">' +
          '<span class="upgrade-icon">' + getSVG(item.icon) + '</span>' +
          '<div>' +
            '<div class="upgrade-name">' + window.t(item.labelKey) + '</div>' +
            '<div class="upgrade-lvl">' + window.t("lvl_short") + ' ' + currentStatLvl + '/' + maxStatLvl + ' (+' + Math.round((maxStatLvl > 1 ? (currentStatLvl - 1) / (maxStatLvl - 1) : currentStatLvl) * 100) + '%)</div>' +
          '</div>' +
        '</div>';

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn-upgrade";
      btn.disabled = !canAfford;
      btn.innerHTML = isMaxed ? window.t("drone_stat_max") :
        window.t("upgrade_btn") + " (" + cost + " " + getSVG("meat") + ")";

      btn.addEventListener("click", function () {
        const res = game.upgradeDrone(item.key);
        if (res && res.success) {
          window.SoundFX.playUpgrade();
          renderAll();
        }
      });

            row.appendChild(btn);
      elUpgradesList.appendChild(row);
    });

    // Endgame sink: buy random pet duplicate (update button state)
    if (elBtnBuyPet) {
      elBtnBuyPet.disabled = game.feedPoints < BUY_PET_COST;
      elBtnBuyPet.innerHTML = getSVG("meat") + " " + window.t("buy_pet_btn").replace("{cost}", BUY_PET_COST);
    }
  }

  // Клик по кнопке "Кормить"
  elBtnFeed.addEventListener("click", function () {
    game.updateEnergy();
    if (game.feedEnergy <= 0) {
      if (window.PokiBridge) {
        window.PokiBridge.showRewarded(function () {
          game.refillEnergy();
          window.SoundFX.playUpgrade();
          renderAll();
        });
      }
      return;
    }
    const before = game.feedPoints;
    game.feedPet();
    const gained = game.feedPoints - before;

    window.SoundFX.playFeed();

    elDroneUnit.classList.remove("bounce");
    void elDroneUnit.offsetWidth;
    elDroneUnit.classList.add("bounce");
    setTimeout(function () {
      elDroneUnit.classList.remove("bounce");
    }, 150);

    spawnFloatingPlus(gained);
    renderAll();
  });

  elBtnPetIndex.addEventListener("click", function () {
    renderPetIndex();
    elPetIndexModal.classList.remove("hidden");
    elPetIndexModal.setAttribute("aria-hidden", "false");
    elBtnClosePetIndex.focus();
  });
  elBtnClosePetIndex.addEventListener("click", closePetIndex);
  elPetIndexModal.addEventListener("click", function (event) {
    if (event.target === elPetIndexModal) closePetIndex();
  });
  elAdminCloseButton.addEventListener("click", closeAdminPanel);
  elAdminModal.addEventListener("click", function (event) {
    if (event.target === elAdminModal) closeAdminPanel();
  });
  window.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      if (!elAdminModal.classList.contains("hidden")) {
        closeAdminPanel();
        return;
      }
      if (!elPetIndexModal.classList.contains("hidden")) {
        closePetIndex();
        return;
      }
    }

    if (event.repeat || !(event.ctrlKey || event.metaKey) || !event.shiftKey ||
      !event.altKey || event.code !== "KeyA") return;
    event.preventDefault();
    if (!(window.PokiBridge && window.PokiBridge.isMock)) return;
    if (elAdminModal.classList.contains("hidden")) {
      openAdminPanel();
    } else {
      closeAdminPanel();
    }
  });

  elAdminFeedButton.addEventListener("click", function () {
    const amount = Number(elAdminFeedAmount.value);
    if (!Number.isInteger(amount) || amount < 1 || amount > 1000000) {
      setAdminStatus(window.t("admin_invalid_value"), true);
      return;
    }

    const previousFeedPoints = game.feedPoints;
    game.feedPoints += amount;
    if (!game.save()) {
      game.feedPoints = previousFeedPoints;
      renderAll();
      setAdminStatus(window.t("admin_save_error"), true);
      return;
    }

    renderAll();
    setAdminStatus(window.t("admin_feed_success").replace("{amount}", amount), false);
  });

  elAdminPetButton.addEventListener("click", function () {
    const petId = elAdminPetSelect.value;
    const level = Number(elAdminPetLevel.value);
    if (!Object.prototype.hasOwnProperty.call(PETS_DB, petId) ||
      !Number.isInteger(level) || level < 1 || level > window.MAX_PET_UPGRADE_LEVEL) {
      setAdminStatus(window.t("admin_invalid_value"), true);
      return;
    }

    const wasUnlocked = game.unlockedPets.includes(petId);
    const hadProgress = Object.prototype.hasOwnProperty.call(game.petProgress, petId);
    const previousProgress = hadProgress ? game.petProgress[petId] : null;
    if (!wasUnlocked) game.unlockedPets.push(petId);
    game.petProgress[petId] = { level: level, duplicateCount: 0 };
    if (!game.save()) {
      if (!wasUnlocked) {
        game.unlockedPets = game.unlockedPets.filter(function (id) { return id !== petId; });
      }
      if (hadProgress) game.petProgress[petId] = previousProgress;
      else delete game.petProgress[petId];
      renderAll();
      setAdminStatus(window.t("admin_save_error"), true);
      return;
    }

    renderAll();
    setAdminStatus(window.t("admin_pet_success")
      .replace("{pet}", window.t(PETS_DB[petId].nameKey))
      .replace("{level}", level), false);
  });

  elAdminGameLevelButton.addEventListener("click", function () {
    const level = Number(elAdminGameLevel.value);
    if (!Number.isInteger(level) || level < 1 || level > window.MAX_GAME_LEVEL) {
      setAdminStatus(window.t("admin_invalid_value"), true);
      return;
    }

    const previousLevel = game.level;
    const previousCompletion = game.campaignCompleted;
    game.level = level;
    game.campaignCompleted = false;
    if (!game.save()) {
      game.level = previousLevel;
      game.campaignCompleted = previousCompletion;
      renderAll();
      setAdminStatus(window.t("admin_save_error"), true);
      return;
    }

    renderAll();
    setAdminStatus(window.t("admin_level_success").replace("{level}", level), false);
  });

  // Покупка случайного питомца (endgame sink)
  if (elBtnBuyPet) {
    elBtnBuyPet.addEventListener("click", function () {
      const res = game.buyPetDuplicate();
      if (!res || !res.success) return;
      const unlocked = res.unlocked;
      const labelKey = unlocked.isNewPet ? "newPet" :
                       unlocked.leveledUp ? "pet_level_up" :
                       unlocked.maxed ? "pet_max_level" : "pet_duplicate";

      // Звук по типу награды
      if (unlocked.isNewPet) window.SoundFX.playNewPet();
      else if (unlocked.leveledUp) window.SoundFX.playLevelUp();
      else if (unlocked.rarity === "legendary") window.SoundFX.playLegendary();
      else window.SoundFX.playDuplicate();

      // Тост с результатом
      if (elBuyPetResult) {
        elBuyPetResult.classList.remove("hidden", "fade-out");
        const color = unlocked.rarityColor || "#94a3b8";
        elBuyPetResult.style.borderColor = color;
        elBuyPetResult.style.color = color;
        elBuyPetResult.style.backgroundColor = color + "22";
        elBuyPetResult.innerHTML = getSVG(unlocked.id, "svg-icon") + " " +
          window.t(labelKey) + " · " + window.t(unlocked.nameKey) +
          " (" + window.t(unlocked.rarityNameKey) + ")";
        clearTimeout(elBuyPetResult._hideTimer);
        elBuyPetResult._hideTimer = setTimeout(function () {
          elBuyPetResult.classList.add("fade-out");
          setTimeout(function () {
            elBuyPetResult.classList.add("hidden");
            elBuyPetResult.classList.remove("fade-out");
          }, 300);
        }, 3500);
      }

      renderAll();
    });
  }

  window.refreshHangarUI = renderAll;

  // Кнопка "Бой" запускает воздушную арену
  elBtnBattle.addEventListener("click", function () {
    if (game.campaignCompleted || !window.SkyBattle || window.SkyBattle.running ||
      battleStartPending || window.PokiBridge.fullscreenAdActive) return;

    if (game.level % 5 !== 0) {
      window.SkyBattle.start(game);
      return;
    }

    battleStartPending = true;
    elBtnBattle.disabled = true;
    window.PokiBridge.showFullscreen(function () {
      battleStartPending = false;
      elBtnBattle.disabled = false;
      if (!window.SkyBattle.running) {
        window.SkyBattle.start(game);
      }
    });
  });


  // Первый рендер при запуске
  renderAll();
  spritePreload.then(function () {
    renderAll();
  }).catch(function (error) {
    console.error("Sprite preload failed:", error);
  });
  window.PokiBridge.init().then(function () {
    window.PokiBridge.gameLoadingFinished();
  });

  window.setInterval(function () {
    const beforeEnergy = game.feedEnergy;
    game.updateEnergy();
    if (game.feedEnergy !== beforeEnergy) {
      game.save();
      renderAll();
    }
  }, 1000);
});
