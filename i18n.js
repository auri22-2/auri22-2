// Internationalization module for AirPets: Battle in the Clouds
// window.t(key) - translation function
// window.setLang(lang) - change the current language

"use strict";

// Supported languages
const SUPPORTED_LANGS = ["ru", "en", "tr", "es", "pt", "de", "fr"];

// Default language detection
function getDefaultLang() {
  try {
    const lang = (navigator.language || navigator.userLanguage || "").toLowerCase();
    if (lang.startsWith("ru")) return "ru";
    if (lang.startsWith("tr")) return "tr";
    if (lang.startsWith("es")) return "es";
    if (lang.startsWith("pt")) return "pt";
    if (lang.startsWith("de")) return "de";
    if (lang.startsWith("fr")) return "fr";
    return "en";
  } catch (e) {
    return "en";
  }
}

// Current language state
let currentLang = getDefaultLang();

// Translation dictionary
const DICTIONARY = {
  game_title: {
    ru: "AirPets: Битва в облаках",
    en: "AirPets: Battle in the Clouds",
    tr: "AirPets: Bulutlarda Savaş",
    es: "AirPets: Batalla en las Nubes",
    pt: "AirPets: Batalha nas Nuvens",
    de: "AirPets: Kampf in den Wolken",
    fr: "AirPets: Bataille dans les nuages"
  },

  feed_btn: {
    ru: "Кормить",
    en: "Feed",
    tr: "Besle",
    es: "Alimentar",
    pt: "Alimentar",
    de: "Füttern",
    fr: "Nourrir"
  },
  refill_energy_ad: {
    ru: "Восстановить энергию (Реклама)",
    en: "Refill Energy (Ad)",
    tr: "Enerji Yenile (Reklam)",
    es: "Recargar energía (Anuncio)",
    pt: "Recarregar energia (Anúncio)",
    de: "Energie auffüllen (Werbung)",
    fr: "Régénérer l'énergie (Pub)"
  },
  energy_timer: {
    ru: "+1 через {sec}с",
    en: "+1 in {sec}s",
    tr: "+1 ({sec}sn)",
    es: "+1 en {sec}s",
    pt: "+1 em {sec}s",
    de: "+1 in {sec}s",
    fr: "+1 dans {sec}s"
  },
  battle_btn: {
    ru: "Бой",
    en: "Battle",
    tr: "Savaş",
    es: "Batalla",
    pt: "Batalha",
    de: "Kampf",
    fr: "Combat"
  },
  upgrade_btn: {
    ru: "Улучшить",
    en: "Upgrade",
    tr: "Geliştir",
    es: "Mejorar",
    pt: "Melhorar",
    de: "Verbessern",
    fr: "Améliorer"
  },
  buy_pet_btn: {
    ru: "Купить питомца ({cost})",
    en: "Buy pet ({cost})",
    tr: "Evcil hayvan al ({cost})",
    es: "Comprar mascota ({cost})",
    pt: "Comprar mascote ({cost})",
    de: "Haustier kaufen ({cost})",
    fr: "Acheter un familier ({cost})"
  },
  drone_stat_max: {
    ru: "Максимум",
    en: "Max level",
    tr: "Maksimum",
    es: "Nivel máximo",
    pt: "Nível máximo",
    de: "Maximalstufe",
    fr: "Niveau maximum"
  },
  continue_btn: {
    ru: "Продолжить",
    en: "Continue",
    tr: "Devam et",
    es: "Continuar",
    pt: "Continuar",
    de: "Weiter",
    fr: "Continuer"
  },
  admin_title: {
    ru: "Панель администратора",
    en: "Admin panel",
    tr: "Yönetici paneli",
    es: "Panel de administración",
    pt: "Painel administrativo",
    de: "Admin-Bereich",
    fr: "Panneau d'administration"
  },
  admin_feed_label: {
    ru: "Количество корма",
    en: "Feed amount",
    tr: "Yem miktarı",
    es: "Cantidad de alimento",
    pt: "Quantidade de comida",
    de: "Futtermenge",
    fr: "Quantité de nourriture"
  },
  admin_feed_button: {
    ru: "Выдать корм",
    en: "Add feed",
    tr: "Yem ver",
    es: "Añadir alimento",
    pt: "Adicionar comida",
    de: "Futter hinzufügen",
    fr: "Ajouter la nourriture"
  },
  admin_pet_label: {
    ru: "Питомец",
    en: "Pet",
    tr: "Evcil hayvan",
    es: "Mascota",
    pt: "Mascote",
    de: "Haustier",
    fr: "Familier"
  },
  admin_pet_level_label: {
    ru: "Уровень питомца (1–{max})",
    en: "Pet level (1–{max})",
    tr: "Evcil hayvan seviyesi (1–{max})",
    es: "Nivel de mascota (1–{max})",
    pt: "Nível do mascote (1–{max})",
    de: "Haustierstufe (1–{max})",
    fr: "Niveau du familier (1–{max})"
  },
  admin_pet_button: {
    ru: "Выдать питомца",
    en: "Grant pet",
    tr: "Evcil hayvan ver",
    es: "Otorgar mascota",
    pt: "Conceder mascote",
    de: "Haustier gewähren",
    fr: "Attribuer le familier"
  },
  admin_game_level_label: {
    ru: "Уровень кампании (1–{max})",
    en: "Campaign level (1–{max})",
    tr: "Macera seviyesi (1–{max})",
    es: "Nivel de campaña (1–{max})",
    pt: "Nível da campanha (1–{max})",
    de: "Kampagnenstufe (1–{max})",
    fr: "Niveau de campagne (1–{max})"
  },
  admin_level_button: {
    ru: "Установить уровень",
    en: "Set level",
    tr: "Seviyeyi ayarla",
    es: "Establecer nivel",
    pt: "Definir nível",
    de: "Stufe festlegen",
    fr: "Définir le niveau"
  },
  admin_feed_success: {
    ru: "Добавлено корма: +{amount}",
    en: "Feed added: +{amount}",
    tr: "Eklenen yem: +{amount}",
    es: "Alimento añadido: +{amount}",
    pt: "Comida adicionada: +{amount}",
    de: "Futter hinzugefügt: +{amount}",
    fr: "Nourriture ajoutée : +{amount}"
  },
  admin_pet_success: {
    ru: "Выдан питомец: {pet}, уровень {level}",
    en: "Granted {pet}, level {level}",
    tr: "{pet} verildi, seviye {level}",
    es: "Mascota otorgada: {pet}, nivel {level}",
    pt: "Mascote concedido: {pet}, nível {level}",
    de: "Haustier erhalten: {pet}, Stufe {level}",
    fr: "Familier attribué : {pet}, niveau {level}"
  },
  admin_level_success: {
    ru: "Уровень установлен: {level}",
    en: "Level set: {level}",
    tr: "Seviye ayarlandı: {level}",
    es: "Nivel establecido: {level}",
    pt: "Nível definido: {level}",
    de: "Stufe festgelegt: {level}",
    fr: "Niveau défini : {level}"
  },
  admin_invalid_value: {
    ru: "Проверь значение и допустимый диапазон.",
    en: "Check the value and allowed range.",
    tr: "Değeri ve izin verilen aralığı kontrol et.",
    es: "Comprueba el valor y el rango permitido.",
    pt: "Verifique o valor e o intervalo permitido.",
    de: "Prüfe den Wert und den zulässigen Bereich.",
    fr: "Vérifiez la valeur et la plage autorisée."
  },
  admin_save_error: {
    ru: "Не удалось сохранить изменение.",
    en: "Unable to save the change.",
    tr: "Değişiklik kaydedilemedi.",
    es: "No se pudo guardar el cambio.",
    pt: "Não foi possível salvar a alteração.",
    de: "Die Änderung konnte nicht gespeichert werden.",
    fr: "Impossible d'enregistrer la modification."
  },
  time_seconds: {
    ru: "с",
    en: "s",
    tr: "s",
    es: "s",
    pt: "s",
    de: "s",
    fr: "s"
  },

  stat_speed: {
    ru: "Скорость",
    en: "Speed",
    tr: "Hız",
    es: "Velocidad",
    pt: "Velocidade",
    de: "Geschwindigkeit",
    fr: "Vitesse"
  },
  stat_armor: {
    ru: "Броня",
    en: "Armor",
    tr: "Zırh",
    es: "Blindaje",
    pt: "Armadura",
    de: "Rüstung",
    fr: "Armure"
  },
  stat_weapon: {
    ru: "Оружие",
    en: "Weapon",
    tr: "Silah",
    es: "Arma",
    pt: "Arma",
    de: "Waffe",
    fr: "Arme"
  },

  you: {
    ru: "Вы",
    en: "You",
    tr: "Sen",
    es: "Tú",
    pt: "Você",
    de: "Du",
    fr: "Toi"
  },
  enemy: {
    ru: "Соперник",
    en: "Enemy",
    tr: "Rakip",
    es: "Enemigo",
    pt: "Inimigo",
    de: "Gegner",
    fr: "Ennemi"
  },
  boss: {
    ru: "БОСС",
    en: "BOSS",
    tr: "PATRON",
    es: "JEFE",
    pt: "CHEFÃO",
    de: "BOSS",
    fr: "BOSS"
  },
  bossDefeated: {
    ru: "Босс побеждён!",
    en: "Boss defeated!",
    tr: "Patron yenildi!",
    es: "¡Jefe derrotado!",
    pt: "Chefão derrotado!",
    de: "Boss besiegt!",
    fr: "Boss vaincu !"
  },
  final_boss_name: {
    ru: "Пожиратель Бурь",
    en: "Storm Eater",
    tr: "Fırtına Yiyicisi",
    es: "Devorador de Tormentas",
    pt: "Devorador de Tempestades",
    de: "Sturmverschlinger",
    fr: "Dévoreur de Tempêtes"
  },
  final_boss_location: {
    ru: "Око Бури",
    en: "Eye of the Storm",
    tr: "Fırtınanın Gözü",
    es: "Ojo de la tormenta",
    pt: "Olho da Tempestade",
    de: "Auge des Sturms",
    fr: "Œil de la tempête"
  },
  final_boss_hint: {
    ru: "Перелети в бирюзовую полосу до разряда!",
    en: "Move into the teal lane before the storm strike!",
    tr: "Fırtına çarpmadan önce turkuaz şeride geç!",
    es: "¡Muévete al carril turquesa antes del rayo!",
    pt: "Mova-se para a faixa turquesa antes da tempestade!",
    de: "Fliege vor dem Sturmangriff in die türkise Spur!",
    fr: "Passe dans la voie turquoise avant la frappe de la tempête !"
  },
  final_boss_warning: {
    ru: "Разряд! Укройся в бирюзовой полосе!",
    en: "Storm strike! Move into the teal lane!",
    tr: "Fırtına saldırısı! Turkuaz şeride geç!",
    es: "¡Ataque de tormenta! ¡Muévete al carril turquesa!",
    pt: "Ataque da tempestade! Mova-se para a faixa turquesa!",
    de: "Sturmangriff! Fliege in die türkise Spur!",
    fr: "Frappe de tempête ! Passe dans la voie turquoise !"
  },
  campaign_victory: {
    ru: "Ты спас небо! Кампания завершена!",
    en: "You saved the skies! Campaign complete!",
    tr: "Gökyüzünü kurtardın! Macera tamamlandı!",
    es: "¡Salvaste los cielos! ¡Campaña completada!",
    pt: "Você salvou os céus! Campanha concluída!",
    de: "Du hast den Himmel gerettet! Kampagne abgeschlossen!",
    fr: "Tu as sauvé les cieux ! Campagne terminée !"
  },
  campaign_completed: {
    ru: "Кампания завершена",
    en: "Campaign complete",
    tr: "Macera tamamlandı",
    es: "Campaña completada",
    pt: "Campanha concluída",
    de: "Kampagne abgeschlossen",
    fr: "Campagne terminée"
  },
  hint: {
    ru: "Зажми экран / ЛКМ / Пробел, чтобы взлетать!",
    en: "Hold screen / Click / Space to fly up!",
    tr: "Yükselmek için ekrana basılı tut / Boşluk!",
    es: "Mantén pulsada la pantalla / Haz clic / Espacio para volar",
    pt: "Segure a tela / Clique / Espaço para subir!",
    de: "Bildschirm halten / Klicken / Leertaste zum Aufsteigen!",
    fr: "Maintiens l'écran / clique / appuie sur Espace pour voler !"
  },
  reward: {
    ru: "Награда кормом",
    en: "Feed Reward",
    tr: "Yem Ödülü",
    es: "Recompensa de alimento",
    pt: "Recompensa de comida",
    de: "Futterbelohnung",
    fr: "Récompense de nourriture"
  },
  x2_ad_reward: {
    ru: "Получить ×2 корм (+{total})",
    en: "Get ×2 Feed (+{total})",
    tr: "×2 Yem Al (+{total})",
    es: "Obtener ×2 alimento (+{total})",
    pt: "Receber ×2 comida (+{total})",
    de: "×2 Futter erhalten (+{total})",
    fr: "Obtenir ×2 nourriture (+{total})"
  },
  newPet: {
    ru: "Новый питомец!",
    en: "New Pet Unlocked!",
    tr: "Yeni Evcil Hayvan!",
    es: "¡Nueva mascota desbloqueada!",
    pt: "Novo mascote desbloqueado!",
    de: "Neues Haustier freigeschaltet!",
    fr: "Nouveau familier débloqué !"
  },
  victory: {
    ru: "Победа!",
    en: "Victory!",
    tr: "Zafer!",
    es: "¡Victoria!",
    pt: "Vitória!",
    de: "Sieg!",
    fr: "Victoire !"
  },
  victory_by_time: {
    ru: "Победа по очкам!",
    en: "Victory by points!",
    tr: "Puanla Zafer!",
    es: "¡Victoria por puntos!",
    pt: "Vitória por pontos!",
    de: "Sieg nach Punkten!",
    fr: "Victoire aux points !"
  },
  defeat: {
    ru: "Поражение",
    en: "Defeat",
    tr: "Mağlubiyet",
    es: "Derrota",
    pt: "Derrota",
    de: "Niederlage",
    fr: "Défaite"
  },
  defeat_by_time: {
    ru: "Поражение по очкам",
    en: "Defeat by points",
    tr: "Puanla Mağlubiyet",
    es: "Derrota por puntos",
    pt: "Derrota por pontos",
    de: "Niederlage nach Punkten",
    fr: "Défaite aux points"
  },
  level_label: {
    ru: "Уровень",
    en: "Level",
    tr: "Seviye",
    es: "Nivel",
    pt: "Nível",
    de: "Stufe",
    fr: "Niveau"
  },
  feed_points_label: {
    ru: "Очки корма",
    en: "Feed Points",
    tr: "Yem Puanı",
    es: "Puntos de alimento",
    pt: "Pontos de comida",
    de: "Futterpunkte",
    fr: "Points de nourriture"
  },
  upgrades_title: {
    ru: "Улучшения дрона",
    en: "Drone Upgrades",
    tr: "Drone Geliştirmeleri",
    es: "Mejoras del dron",
    pt: "Melhorias do drone",
    de: "Dronen-Upgrades",
    fr: "Améliorations du drone"
  },
  lvl_short: {
    ru: "Ур.",
    en: "Lv.",
    tr: "Sv.",
    es: "Nv.",
    pt: "Nv.",
    de: "St.",
    fr: "Niv."
  },
  modal_title: {
    ru: "Воздушная арена готова!",
    en: "Sky Arena Ready!",
    tr: "Hava Arenası Hazır!",
    es: "¡La arena celeste está lista!",
    pt: "A arena celestial está pronta!",
    de: "Die Himmelsarena ist bereit!",
    fr: "L'arène céleste est prête !"
  },
  modal_desc: {
    ru: "Боевой режим (Этап 3) подключается следующим шагом. Твой питомец и улучшения сохранены!",
    en: "Battle mode (Step 3) will be connected next. Your pet and upgrades are saved!",
    tr: "Savaş modu (Adım 3) bir sonraki adımda eklenecek. Evcil hayvanın ve geliştirmelerin kaydedildi!",
    es: "El modo batalla (Paso 3) se activará después. ¡Tu mascota y mejoras están guardadas!",
    pt: "O modo de batalha (Etapa 3) será ativado a seguir. Seu mascote e melhorias estão salvos!",
    de: "Der Kampfmodus (Schritt 3) wird als Nächstes aktiviert. Dein Haustier und deine Upgrades sind gespeichert!",
    fr: "Le mode combat (Étape 3) sera connecté ensuite. Ton familier et tes améliorations sont sauvegardés !"
  },

  pet_cloud_cat: {
    ru: "Облачный Кот",
    en: "Cloud Cat",
    tr: "Bulut Kedisi",
    es: "Gato Nuboso",
    pt: "Gato das Nuvens",
    de: "Wolkenkatze",
    fr: "Chat des nuages"
  },
  pet_thunder_dog: {
    ru: "Грозовой Пёс",
    en: "Thunder Dog",
    tr: "Gök Gürültüsü Köpeği",
    es: "Perro Trueno",
    pt: "Cão do Trovão",
    de: "Donnerhund",
    fr: "Chien Tonnerre"
  },
  pet_sky_dragon: {
    ru: "Небесный Дракончик",
    en: "Sky Dragonet",
    tr: "Gökyüzü Ejderhası",
    es: "Dragón Celeste",
    pt: "Dragonete Celeste",
    de: "Himmelsdrache",
    fr: "Dragonnet céleste"
  },
  pet_star_fox: {
    ru: "Звёздный Лис",
    en: "Star Fox",
    tr: "Yıldız Tilkisi",
    es: "Zorro Estelar",
    pt: "Raposa Estelar",
    de: "Sternenfuchs",
    fr: "Renard étoilé"
  },
  pet_turbo_owl: {
    ru: "Турбо-Сова",
    en: "Turbo Owl",
    tr: "Turbo Baykuş",
    es: "Búho Turbo",
    pt: "Coruja Turbo",
    de: "Turbo-Eule",
    fr: "Hibou Turbo"
  },
  pet_index_button: {
    ru: "Справочник питомцев",
    en: "Pet guide",
    tr: "Evcil hayvan rehberi",
    es: "Guía de mascotas",
    pt: "Guia de mascotes",
    de: "Haustierführer",
    fr: "Guide des familiers"
  },
  pet_index_title: {
    ru: "Справочник питомцев",
    en: "Pet Guide",
    tr: "Evcil Hayvan Rehberi",
    es: "Guía de mascotas",
    pt: "Guia de mascotes",
    de: "Haustierführer",
    fr: "Guide des familiers"
  },
  pet_index_unknown: {
    ru: "Неизвестный питомец",
    en: "Unknown pet",
    tr: "Bilinmeyen evcil hayvan",
    es: "Mascota desconocida",
    pt: "Mascote desconhecido",
    de: "Unbekanntes Haustier",
    fr: "Familier inconnu"
  },
  pet_index_locked: {
    ru: "Пока не найден",
    en: "Not discovered yet",
    tr: "Henüz keşfedilmedi",
    es: "Aún no descubierto",
    pt: "Ainda não descoberto",
    de: "Noch nicht entdeckt",
    fr: "Pas encore découvert"
  },
  pet_index_damage: {
    ru: "Средний урон: {damage}",
    en: "Avg. damage: {damage}",
    tr: "Ort. hasar: {damage}",
    es: "Daño medio: {damage}",
    pt: "Dano médio: {damage}",
    de: "Durchschnittsschaden: {damage}",
    fr: "Dégâts moyens : {damage}"
  },
  pet_index_hp: {
    ru: "HP: {hp}",
    en: "HP: {hp}",
    tr: "Can: {hp}",
    es: "PV: {hp}",
    pt: "PV: {hp}",
    de: "LP: {hp}",
    fr: "PV : {hp}"
  },
  pet_bonus_feed: {
    ru: "Награда кормом в бою +{percent}%",
    en: "Battle feed reward +{percent}%",
    tr: "Savaş yem ödülü +%{percent}",
    es: "Recompensa de alimento en batalla +{percent}%",
    pt: "Recompensa de comida na batalha +{percent}%",
    de: "Futterbelohnung im Kampf +{percent}%",
    fr: "Récompense de nourriture en combat +{percent}%"
  },
  pet_bonus_damage: {
    ru: "Урон +{percent}%",
    en: "Damage +{percent}%",
    tr: "Hasar +%{percent}",
    es: "Daño +{percent}%",
    pt: "Dano +{percent}%",
    de: "Schaden +{percent}%",
    fr: "Dégâts +{percent}%"
  },
  pet_bonus_attack_speed: {
    ru: "Скорость атаки +{percent}%",
    en: "Attack speed +{percent}%",
    tr: "Saldırı hızı +%{percent}",
    es: "Velocidad de ataque +{percent}%",
    pt: "Velocidade de ataque +{percent}%",
    de: "Angriffsgeschwindigkeit +{percent}%",
    fr: "Vitesse d'attaque +{percent}%"
  },
  pet_bonus_critical_chance: {
    ru: "Шанс критического удара {percent}%",
    en: "{percent}% critical hit chance",
    tr: "Kritik vuruş şansı %{percent}",
    es: "{percent}% de probabilidad de golpe crítico",
    pt: "{percent}% de chance de golpe crítico",
    de: "{percent}% kritische Trefferchance",
    fr: "{percent} % de chances de coup critique"
  },

  rarity_common: {
    ru: "Обычный",
    en: "Common",
    tr: "Yaygın",
    es: "Común",
    pt: "Comum",
    de: "Gewöhnlich",
    fr: "Commun"
  },
  rarity_rare: {
    ru: "Редкий",
    en: "Rare",
    tr: "Nadir",
    es: "Raro",
    pt: "Raro",
    de: "Selten",
    fr: "Rare"
  },
  rarity_epic: {
    ru: "Эпический",
    en: "Epic",
    tr: "Destansı",
    es: "Épico",
    pt: "Épico",
    de: "Episch",
    fr: "Épique"
  },
  rarity_legendary: {
    ru: "Легендарный",
    en: "Legendary",
    tr: "Efsanevi",
    es: "Legendario",
    pt: "Lendário",
    de: "Legendär",
    fr: "Légendaire"
  },
  pet_drop_title: {
    ru: "Шансы выпадения питомца за победу",
    en: "Pet drop chances per victory",
    tr: "Zafer başına evcil hayvan düşme şansı",
    es: "Probabilidades de obtener mascota por victoria",
    pt: "Chances de mascote por vitória",
    de: "Chance auf ein Haustier pro Sieg",
    fr: "Chances d'obtenir un familier par victoire"
  },
  pity_remaining: {
    ru: "До гаранта: {count} выпадений без Legendary",
    en: "Pity: {count} non-Legendary drops until guarantee",
    tr: "Garantiye kalan: {count} Efsanevi olmayan düşüş",
    es: "Garantía: {count} obtenciones no legendarias hasta asegurarla",
    pt: "Garantia: {count} recompensas não lendárias até a garantia",
    de: "Garantie: {count} nicht-legendarische Belohnungen bis zur Garantie",
    fr: "Garantie : {count} obtenus non légendaires avant la garantie"
  },
  pity_next: {
    ru: "Следующая награда гарантированно легендарная!",
    en: "The next reward is guaranteed Legendary!",
    tr: "Bir sonraki ödül kesinlikle Efsanevi!",
    es: "¡La próxima recompensa será legendaria garantizada!",
    pt: "A próxima recompensa é garantidamente lendária!",
    de: "Die nächste Belohnung ist garantiert legendär!",
    fr: "La prochaine récompense est garantie légendaire !"
  },
  pity_reward: {
    ru: "Гарант сработал!",
    en: "Pity guarantee!",
    tr: "Garanti devrede!",
    es: "¡Garantía activada!",
    pt: "Garantia ativada!",
    de: "Garantie ausgelöst!",
    fr: "Garantie déclenchée !"
  },
  pet_level: {
    ru: "Уровень {level}",
    en: "Level {level}",
    tr: "Seviye {level}",
    es: "Nivel {level}",
    pt: "Nível {level}",
    de: "Stufe {level}",
    fr: "Niveau {level}"
  },
  pet_duplicate_progress: {
    ru: "Дубликаты до повышения: {count}/{required}",
    en: "Duplicates to next level: {count}/{required}",
    tr: "Sonraki seviye için kopya: {count}/{required}",
    es: "Duplicados para subir de nivel: {count}/{required}",
    pt: "Duplicatas para subir de nível: {count}/{required}",
    de: "Duplikate bis zur nächsten Stufe: {count}/{required}",
    fr: "Doublons jusqu'au niveau suivant : {count}/{required}"
  },
  pet_power_bonus: {
    ru: "Сила +{percent}%",
    en: "Power +{percent}%",
    tr: "Güç +%{percent}",
    es: "Poder +{percent}%",
    pt: "Poder +{percent}%",
    de: "Kraft +{percent}%",
    fr: "Puissance +{percent}%"
  },
  pet_duplicate: {
    ru: "Дубликат питомца",
    en: "Pet duplicate",
    tr: "Evcil hayvan kopyası",
    es: "Mascota duplicada",
    pt: "Mascote duplicado",
    de: "Haustier-Duplikat",
    fr: "Doublon de familier"
  },
  pet_level_up: {
    ru: "Питомец улучшен!",
    en: "Pet upgraded!",
    tr: "Evcil hayvan geliştirildi!",
    es: "¡Mascota mejorada!",
    pt: "Mascote aprimorado!",
    de: "Haustier verbessert!",
    fr: "Familier amélioré !"
  },
  pet_max_level: {
    ru: "Максимальный уровень",
    en: "Maximum level",
    tr: "Maksimum seviye",
    es: "Nivel máximo",
    pt: "Nível máximo",
    de: "Maximalstufe",
    fr: "Niveau maximum"
  }
};

// Get translation for key in current language
function translate(key) {
  const entry = DICTIONARY[key];
  if (!entry) return key;
  return entry[currentLang] || entry.en;
}

// Set language
function setLang(lang) {
  if (SUPPORTED_LANGS.includes(lang)) {
    currentLang = lang;
    try {
      localStorage.setItem("airpets_lang", lang);
    } catch (e) {}
    try {
      document.dispatchEvent(new Event("languageChanged"));
    } catch (e) {}
  }
}

window.t = translate;
window.setLang = setLang;

Object.defineProperty(window, "currentLang", {
  get: function() { return currentLang; },
  enumerable: true
});
