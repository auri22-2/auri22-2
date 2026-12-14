// Poki SDK v2 bridge for AirPets: Battle in the Clouds.
"use strict";

const POKI_LOCAL_MODE = window.location.protocol === "file:" ||
  ["localhost", "127.0.0.1", "::1"].includes(window.location.hostname);
let pokiScriptPromise = null;

window.PokiBridge = {
  isMock: POKI_LOCAL_MODE,
  initialized: false,
  loadingFinished: false,
  gameplayActive: false,
  fullscreenAdActive: false,
  _initPromise: null,

  init() {
    if (this._initPromise) return this._initPromise;

    this._initPromise = Promise.resolve().then(() => {
      if (POKI_LOCAL_MODE && !window.PokiSDK) {
        this.isMock = true;
        this.initialized = true;
        return null;
      }

      return (pokiScriptPromise || Promise.resolve()).then(() => {
        if (!window.PokiSDK) {
          if (POKI_LOCAL_MODE) {
            this.isMock = true;
            this.initialized = true;
            return null;
          }
          throw new Error("Poki SDK was not available after loading.");
        }

        return window.PokiSDK.init().then(() => {
          this.isMock = false;
          this.initialized = true;
          return window.PokiSDK;
        });
      });
    }).catch((error) => {
      console.error("Poki SDK initialization failed:", error);
      this.isMock = POKI_LOCAL_MODE;
      this.initialized = true;
      return null;
    });

    return this._initPromise;
  },

  gameLoadingFinished() {
    if (this.loadingFinished) return;
    this.loadingFinished = true;
    if (window.PokiSDK && !this.isMock) {
      try {
        window.PokiSDK.gameLoadingFinished();
      } catch (error) {
        console.error("PokiSDK.gameLoadingFinished failed:", error);
      }
    }
  },

  gameplayStart() {
    if (this.gameplayActive) return;
    this.gameplayActive = true;
    if (window.PokiSDK && !this.isMock) {
      try {
        window.PokiSDK.gameplayStart();
      } catch (error) {
        console.error("PokiSDK.gameplayStart failed:", error);
      }
    }
  },

  gameplayStop() {
    if (!this.gameplayActive) return;
    this.gameplayActive = false;
    if (window.PokiSDK && !this.isMock) {
      try {
        window.PokiSDK.gameplayStop();
      } catch (error) {
        console.error("PokiSDK.gameplayStop failed:", error);
      }
    }
  },

  showFullscreen(onClose) {
    this.gameplayStop();
    if (this.fullscreenAdActive) return;
    this.fullscreenAdActive = true;

    const wasMuted = window.SoundFX ? window.SoundFX.muted : false;
    if (window.SoundFX) window.SoundFX.muted = true;
    let completed = false;
    const finish = () => {
      if (completed) return;
      completed = true;
      if (window.SoundFX) window.SoundFX.muted = wasMuted;
      this.fullscreenAdActive = false;
      if (typeof onClose === "function") onClose();
    };

    this.init().then(() => {
      if (window.PokiSDK && !this.isMock) {
        try {
          Promise.resolve(window.PokiSDK.commercialBreak()).then(finish).catch((error) => {
            console.error("PokiSDK.commercialBreak failed:", error);
            finish();
          });
        } catch (error) {
          console.error("PokiSDK.commercialBreak failed:", error);
          finish();
        }
      } else if (POKI_LOCAL_MODE) {
        window.setTimeout(finish, 800);
      } else {
        console.error("Poki fullscreen ad is unavailable.");
        finish();
      }
    });
  },

  showRewarded(onRewarded, onClose) {
    this.gameplayStop();
    if (this.fullscreenAdActive) return;
    this.fullscreenAdActive = true;

    const wasMuted = window.SoundFX ? window.SoundFX.muted : false;
    if (window.SoundFX) window.SoundFX.muted = true;
    let completed = false;
    const finish = (rewarded) => {
      if (completed) return;
      completed = true;
      if (window.SoundFX) window.SoundFX.muted = wasMuted;
      this.fullscreenAdActive = false;
      if (rewarded && typeof onRewarded === "function") onRewarded();
      if (typeof onClose === "function") onClose();
    };

    this.init().then(() => {
      if (window.PokiSDK && !this.isMock) {
        try {
          Promise.resolve(window.PokiSDK.rewardedBreak()).then((rewarded) => {
            finish(rewarded === true);
          }).catch((error) => {
            console.error("PokiSDK.rewardedBreak failed:", error);
            finish(false);
          });
        } catch (error) {
          console.error("PokiSDK.rewardedBreak failed:", error);
          finish(false);
        }
      } else if (POKI_LOCAL_MODE) {
        window.setTimeout(() => finish(true), 800);
      } else {
        console.error("Poki rewarded ad is unavailable.");
        finish(false);
      }
    });
  }
};

window.YandexBridge = window.PokiBridge;

if (POKI_LOCAL_MODE) {
  window.PokiBridge.init();
} else {
  pokiScriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://game-cdn.poki.com/scripts/v2/poki-sdk.js";
    script.async = true;
    script.onload = resolve;
    script.onerror = () => reject(new Error("Unable to load Poki SDK v2."));
    document.head.appendChild(script);
  });
}
