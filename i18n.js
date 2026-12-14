// Internationalization module for AirPets: Battle in the Clouds
// window.t(key) - translation function
// window.setLang(lang) - change the current language

"use strict";

// Supported languages
const SUPPORTED_LANGS = ["ru", "en", "tr"];

// Default language detection
function getDefaultLang() {
  try {
    const lang = (navigator.language || navigator.userLanguage || "").toLowerCase();
    if (lang.startsWith("ru")) return "ru";
    if (lang.startsWith("tr")) return "tr";
    return "en";
  } catch (e) {
    return "en";
  }
}

// Current language state
let currentLang = getDefaultLang();

// Translation dictionary
// Keys: ru, en, tr values
const DICTIONARY = {
  // Game title
  game_title: {
    ru: "AirPets: Битва в облаках",
    en: "AirPets: Battle in the Clouds",
    tr: "AirPets: Bulutlarda Savaş"
  },

  // Buttons
  feed_btn: {
    ru: "Кормить",
    en: "Feed",
    tr: "Besle"
  },
  battle_btn: {
    ru: "Бой",
    en: "Battle",
    tr: "Savaş"
  },
  upgrade_btn: {
    ru: "Улучшить",
    en: "Upgrade",
    tr: "Geliştir"
  },
  drone_stat_max: {
    ru: "Максимум",
    en: "Max level",
    tr: "Maksimum"
  },
  continue_btn: {
    ru: "Продолжить",
    en: "Continue",
    tr: "Devam et"
  },
  admin_title: {
    ru: "Панель администратора",
    en: "Admin panel",
    tr: "Yönetici paneli"
  },
  admin_feed_label: {
    ru: "Количество корма",
    en: "Feed amount",
    tr: "Yem miktarı"
  },
  admin_feed_button: {
    ru: "Выдать корм",
    en: "Add feed",
    tr: "Yem ver"
  },
  admin_pet_label: {
    ru: "Питомец",
    en: "Pet",
    tr: "Evcil hayvan"
  },
  admin_pet_level_label: {
    ru: "Уровень питомца (1–{max})",
    en: "Pet level (1–{max})",
    tr: "Evcil hayvan seviyesi (1–{max})"
  },
  admin_pet_button: {
    ru: "Выдать питомца",
    en: "Grant pet",
    tr: "Evcil hayvan ver"
  },
  admin_game_level_label: {
    ru: "Уровень кампании (1–{max})",
    en: "Campaign level (1–{max})",
    tr: "Macera seviyesi (1–{max})"
  },
  admin_level_button: {
    ru: "Установить уровень",
    en: "Set level",
    tr: "Seviyeyi ayarla"
  },
  admin_feed_success: {
    ru: "Добавлено корма: +{amount}",
    en: "Feed added: +{amount}",
    tr: "Eklenen yem: +{amount}"
  },
  admin_pet_success: {
    ru: "Выдан питомец: {pet}, уровень {level}",
    en: "Granted {pet}, level {level}",
    tr: "{pet} verildi, seviye {level}"
  },
  admin_level_success: {
    ru: "Уровень установлен: {level}",
    en: "Level set: {level}",
    tr: "Seviye ayarlandı: {level}"
  },
  admin_invalid_value: {
    ru: "Проверь значение и допустимый диапазон.",
    en: "Check the value and allowed range.",
    tr: "Değeri ve izin verilen aralığı kontrol et."
  },
  admin_save_error: {
    ru: "Не удалось сохранить изменение.",
    en: "Unable to save the change.",
    tr: "Değişiklik kaydedilemedi."
  },
  time_seconds: {
    ru: "с",
    en: "s",
    tr: "s"
  },

  // Characteristics
  stat_speed: {
    ru: "Скорость",
    en: "Speed",
    tr: "Hız"
  },
  stat_armor: {
    ru: "Броня",
    en: "Armor",
    tr: "Zırh"
  },
  stat_weapon: {
    ru: "Оружие",
    en: "Weapon",
    tr: "Silah"
  },

  // Battle statuses
  you: {
    ru: "Вы",
    en: "You",
    tr: "Sen"
  },
  enemy: {
    ru: "Соперник",
    en: "Enemy",
    tr: "Rakip"
  },
  boss: {
    ru: "БОСС",
    en: "BOSS",
    tr: "PATRON"
  },
  bossDefeated: {
    ru: "Босс побеждён!",
    en: "Boss defeated!",
    tr: "Patron yenildi!"
  },
  final_boss_name: {
    ru: "Пожиратель Бурь",
    en: "Storm Eater",
    tr: "Fırtına Yiyicisi"
  },
  final_boss_location: {
    ru: "Око Бури",
    en: "Eye of the Storm",
    tr: "Fırtınanın Gözü"
  },
  final_boss_hint: {
    ru: "Перелети в бирюзовую полосу до разряда!",
    en: "Move into the teal lane before the storm strike!",
    tr: "Fırtına çarpmadan önce turkuaz şeride geç!"
  },
  final_boss_warning: {
    ru: "Разряд! Укройся в бирюзовой полосе!",
    en: "Storm strike! Move into the teal lane!",
    tr: "Fırtına saldırısı! Turkuaz şeride geç!"
  },
  campaign_victory: {
    ru: "Ты спас небо! Кампания завершена!",
    en: "You saved the skies! Campaign complete!",
    tr: "Gökyüzünü kurtardın! Macera tamamlandı!"
  },
  campaign_completed: {
    ru: "Кампания завершена",
    en: "Campaign complete",
    tr: "Macera tamamlandı"
  },
  hint: {
    ru: "Зажми экран / ЛКМ / Пробел, чтобы взлетать!",
    en: "Hold screen / Click / Space to fly up!",
    tr: "Yükselmek için ekrana basılı tut / Boşluk!"
  },
  reward: {
    ru: "Награда кормом",
    en: "Feed Reward",
    tr: "Yem Ödülü"
  },
  x2_ad_reward: {
    ru: "Получить ×2 корм (+{total})",
    en: "Get ×2 Feed (+{total})",
    tr: "×2 Yem Al (+{total})"
  },
  newPet: {
    ru: "Новый питомец!",
    en: "New Pet Unlocked!",
    tr: "Yeni Evcil Hayvan!"
  },
  victory: {
    ru: "Победа!",
    en: "Victory!",
    tr: "Zafer!"
  },
  victory_by_time: {
    ru: "Победа по очкам!",
    en: "Victory by points!",
    tr: "Puanla Zafer!"
  },
  defeat: {
    ru: "Поражение",
    en: "Defeat",
    tr: "Mağlubiyet"
  },
  defeat_by_time: {
    ru: "Поражение по очкам",
    en: "Defeat by points",
    tr: "Puanla Mağlubiyet"
  },
  level_label: {
    ru: "Уровень",
    en: "Level",
    tr: "Seviye"
  },
  feed_points_label: {
    ru: "Очки корма",
    en: "Feed Points",
    tr: "Yem Puanı"
  },
  upgrades_title: {
    ru: "Улучшения дрона",
    en: "Drone Upgrades",
    tr: "Drone Geliştirmeleri"
  },
  lvl_short: {
    ru: "Ур.",
    en: "Lv.",
    tr: "Sv."
  },
  modal_title: {
    ru: "Воздушная арена готова!",
    en: "Sky Arena Ready!",
    tr: "Hava Arenası Hazır!"
  },
  modal_desc: {
    ru: "Боевой режим (Этап 3) подключается следующим шагом. Твой питомец и улучшения сохранены!",
    en: "Battle mode (Step 3) will be connected next. Your pet and upgrades are saved!",
    tr: "Savaş modu (Adım 3) bir sonraki adımda eklenecek. Evcil hayvanın ve geliştirmelerin kaydedildi!"
  },

  // Pet names
  pet_cloud_cat: {
    ru: "Облачный Кот",
    en: "Cloud Cat",
    tr: "Bulut Kedisi"
  },
  pet_thunder_dog: {
    ru: "Грозовой Пёс",
    en: "Thunder Dog",
    tr: "Gök Gürültüsü Köpeği"
  },
  pet_sky_dragon: {
    ru: "Небесный Дракончик",
    en: "Sky Dragonet",
    tr: "Gökyüzü Ejderhası"
  },
  pet_star_fox: {
    ru: "Звёздный Лис",
    en: "Star Fox",
    tr: "Yıldız Tilkisi"
  },
  pet_turbo_owl: {
    ru: "Турбо-Сова",
    en: "Turbo Owl",
    tr: "Turbo Baykuş"
  },
  pet_index_button: {
    ru: "Справочник питомцев",
    en: "Pet guide",
    tr: "Evcil hayvan rehberi"
  },
  pet_index_title: {
    ru: "Справочник питомцев",
    en: "Pet Guide",
    tr: "Evcil Hayvan Rehberi"
  },
  pet_index_unknown: {
    ru: "Неизвестный питомец",
    en: "Unknown pet",
    tr: "Bilinmeyen evcil hayvan"
  },
  pet_index_locked: {
    ru: "Пока не найден",
    en: "Not discovered yet",
    tr: "Henüz keşfedilmedi"
  },
  pet_index_damage: {
    ru: "Средний урон: {damage}",
    en: "Avg. damage: {damage}",
    tr: "Ort. hasar: {damage}"
  },
  pet_index_hp: {
    ru: "HP: {hp}",
    en: "HP: {hp}",
    tr: "Can: {hp}"
  },
  pet_bonus_feed: {
    ru: "Награда кормом +{percent}%",
    en: "Feed reward +{percent}%",
    tr: "Yem ödülü +%{percent}"
  },
  pet_bonus_damage: {
    ru: "Урон +{percent}%",
    en: "Damage +{percent}%",
    tr: "Hasar +%{percent}"
  },
  pet_bonus_attack_speed: {
    ru: "Скорость атаки +{percent}%",
    en: "Attack speed +{percent}%",
    tr: "Saldırı hızı +%{percent}"
  },
  pet_bonus_critical_chance: {
    ru: "Шанс критического удара {percent}%",
    en: "{percent}% critical hit chance",
    tr: "Kritik vuruş şansı %{percent}"
  },

  rarity_common: {
    ru: "Обычный",
    en: "Common",
    tr: "Yaygın"
  },
  rarity_rare: {
    ru: "Редкий",
    en: "Rare",
    tr: "Nadir"
  },
  rarity_epic: {
    ru: "Эпический",
    en: "Epic",
    tr: "Destansı"
  },
  rarity_legendary: {
    ru: "Легендарный",
    en: "Legendary",
    tr: "Efsanevi"
  },
  pet_drop_title: {
    ru: "Шансы выпадения питомца за победу",
    en: "Pet drop chances per victory",
    tr: "Zafer başına evcil hayvan düşme şansı"
  },
  pity_remaining: {
    ru: "До гаранта: {count} выпадений без Legendary",
    en: "Pity: {count} non-Legendary drops until guarantee",
    tr: "Garantiye kalan: {count} Efsanevi olmayan düşüş"
  },
  pity_next: {
    ru: "Следующая награда гарантированно легендарная!",
    en: "The next reward is guaranteed Legendary!",
    tr: "Bir sonraki ödül kesinlikle Efsanevi!"
  },
  pity_reward: {
    ru: "Гарант сработал!",
    en: "Pity guarantee!",
    tr: "Garanti devrede!"
  },
  pet_level: {
    ru: "Уровень {level}",
    en: "Level {level}",
    tr: "Seviye {level}"
  },
  pet_duplicate_progress: {
    ru: "Дубликаты до повышения: {count}/{required}",
    en: "Duplicates to next level: {count}/{required}",
    tr: "Sonraki seviye için kopya: {count}/{required}"
  },
  pet_power_bonus: {
    ru: "Сила +{percent}%",
    en: "Power +{percent}%",
    tr: "Güç +%{percent}"
  },
  pet_duplicate: {
    ru: "Дубликат питомца",
    en: "Pet duplicate",
    tr: "Evcil hayvan kopyası"
  },
  pet_level_up: {
    ru: "Питомец улучшен!",
    en: "Pet upgraded!",
    tr: "Evcil hayvan geliştirildi!"
  },
  pet_max_level: {
    ru: "Максимальный уровень",
    en: "Maximum level",
    tr: "Maksimum seviye"
  }
};

// Get translation for key in current language
function translate(key) {
  const entry = DICTIONARY[key];
  if (!entry) return key;
  const translation = entry[currentLang] || entry.en;
  return translation;
}

// Set language (switches current language and saves to localStorage)
function setLang(lang) {
  if (SUPPORTED_LANGS.includes(lang)) {
    currentLang = lang;
    try {
      localStorage.setItem("airpets_lang", lang);
    } catch (e) {
      // localStorage might be full/readonly, ignore
    }
    // Dispatch event for UI updates
    try {
      document.dispatchEvent(new Event("languageChanged"));
    } catch (e) {}
  }
}

// Attach to window object
window.t = translate;
window.setLang = setLang;

// Initialize: set currentLang from stored value (already done in getDefaultLang)
// No need to re-assign, currentLang already has the right value

// Expose current language for UI
Object.defineProperty(window, "currentLang", {
  get: function() { return currentLang; },
  enumerable: true
});