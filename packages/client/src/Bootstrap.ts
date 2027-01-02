import { forEach, setFlag } from "@project/shared/src/utils/Helper";
import * as Sentry from "@sentry/browser";
import { Assets, BitmapFontManager, type Spritesheet, type TextStyleFontWeight, type Texture } from "pixi.js";
import { ChineseFontOverride, FontFaces, Fonts } from "./Fonts";
import { startGameLoop } from "./GameLoop";
import { addDebugFunctions } from "./game/AddDebugFunctions";
import { SentryDSN, SupportedSaveVersion } from "./game/definitions/Constant";
import { subscribeToModifierUpdate } from "./game/definitions/ModifierUpdate";
import { createSaveGame, GameStateFlags, initNewPlayerSaveGame } from "./game/GameState";
import { loadGame, resetGameEarly, saveAndBackupGame } from "./game/LoadSave";
import { initMobile } from "./game/Mobile";
import { isMobilePlatform } from "./game/NativeUtils";
import { getVersion } from "./game/Version";
import { loadAddonMods } from "./LoadAddonMods";
import { loadGameScene } from "./LoadGameScene";
import { migrateSave } from "./MigrateSave";
import { isSteam } from "./rpc/SteamClient";
import { showPanel } from "./ui/common/ShowPanel";
import { applyUiScale } from "./ui/common/UIScaling";
import { hideLoading } from "./ui/components/LoadingComp";
import { initHighlighter } from "./ui/Highlighter";
import { IncompatibleSaveModal } from "./ui/IncompatibleSaveModal";
import { initMusic } from "./ui/Music";
import { loadSounds } from "./ui/Sound";
import { G, isDev, setLanguage } from "./utils/Global";
import { SceneManager } from "./utils/SceneManager";

export async function bootstrap(): Promise<void> {
   initErrorTracking();
   console.time("Load Assets");
   await Promise.all([Assets.init({ manifest: "./manifest.json" }), ...FontFaces.map((f) => f.load())]);
   console.timeEnd("Load Assets");
   console.time("Load Font");
   FontFaces.forEach((f) => {
      if (f.weight !== "normal" || f.style !== "normal") {
         return;
      }
      let weight = f.weight as TextStyleFontWeight;
      if (f.family === Fonts.RomanFont || f.family === Fonts.MainFont) {
         weight = "bold";
      }
      BitmapFontManager.install({
         name: f.family,
         style: {
            fill: "#ffffff",
            fontSize: 64,
            fontFamily: f.family,
            fontWeight: weight,
         },
         chars: BitmapFontManager.ASCII,
         resolution: 2,
         padding: 8,
      });
      if (f.family === Fonts.MainFont) {
         BitmapFontManager.install({
            name: `${f.family}Outline`,
            style: {
               fill: "#ffffff",
               fontSize: 64,
               fontFamily: f.family,
               fontWeight: weight,
               stroke: { color: "rgba(0, 0, 0, 0.25)", width: 8 },
               dropShadow: { alpha: 0.5, blur: 16, color: "#000000", distance: 0, angle: 0 },
            },
            chars: BitmapFontManager.ASCII,
            resolution: 2,
            padding: 8,
         });
      }
   });
   console.timeEnd("Load Font");

   console.time("Load Sprites");
   const textures: Map<string, Texture> = new Map();
   const atlasUrl: Map<string, string> = new Map();

   const bundle = await Assets.load<Spritesheet>("atlas");
   forEach(bundle.textures, (path, texture) => {
      textures.set(String(path), texture);
      atlasUrl.set(String(path), bundle.data.meta.image!);
   });

   G.textures = textures;
   G.atlasUrl = atlasUrl;
   console.timeEnd("Load Sprites");

   G.scene = new SceneManager({ app: G.pixi, textures });

   let isNewPlayer = false;

   if (import.meta.env.DEV && G.params.has("reset")) {
      await resetGameEarly();
      const params = new URLSearchParams(location.search);
      params.delete("reset");
      window.history.replaceState(window.history.state, "", `${window.location.pathname}?${params.toString()}`);
   }

   if (G.params.has("next")) {
      const params = new URLSearchParams(location.search);
      params.delete("next");
      window.history.replaceState(window.history.state, "", `${window.location.pathname}?${params.toString()}`);
   }

   try {
      G.save = await loadGame();
      migrateSave(G.save);
      if (G.save.options.version !== SupportedSaveVersion) {
         hideLoading();
         showPanel(IncompatibleSaveModal, {
            supportedVersion: SupportedSaveVersion,
            saveVersion: G.save.options.version,
         });
         return;
      }
   } catch (error) {
      console.error(error);
      isNewPlayer = true;
   }

   if (isNewPlayer) {
      G.save = createSaveGame({ scenario: "Rome192", province: "Lugdunensis", language: "en" });
      initNewPlayerSaveGame(G.save);
      G.save.state.flags = setFlag(G.save.state.flags, GameStateFlags.ShowTutorial);
      G.save.state.flags = setFlag(G.save.state.flags, GameStateFlags.DecisiveBattles);
      if (isMobilePlatform()) {
         G.save.options.uiScale = 0.7;
      }
   }

   applyUiScale(G.save.options.uiScale);
   setLanguage(G.save.options.language);
   if (G.save.options.language === "zh-CN") {
      await Promise.all(
         ChineseFontOverride.map((font) => {
            document.fonts.add(font);
            return font.load();
         }),
      );
   }
   initMobile();
   loadSounds();
   initMusic();
   addDebugFunctions();
   subscribeToModifierUpdate();
   loadGameScene();
   startGameLoop();
   hideLoading();
   initHighlighter();
   loadAddonMods();
   setInterval(() => saveAndBackupGame(G.save), isSteam() ? 60_000 : 10_000);
}

function initErrorTracking(): void {
   if (isDev()) {
      return;
   }
   Sentry.init({
      dsn: SentryDSN,
      sendDefaultPii: true,
      release: getVersion(),
   });
}
