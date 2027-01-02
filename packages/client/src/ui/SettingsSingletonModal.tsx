import { ScrollArea, SegmentedControl, Select, Slider, Switch } from "@mantine/core";
import {
   entriesOf,
   formatNumber,
   hasFlag,
   range,
   safeParseFloat,
   safeParseInt,
   toggleFlag,
} from "@project/shared/src/utils/Helper";
import { Fragment, useEffect, useState } from "react";
import MusicCredits from "../assets/music/Credits.txt?raw";
import SoundCredits from "../assets/sounds/Credits.txt?raw";
import { DiscordUrl, PatchNotesUrl, SteamCommunityUrl, SteamUrl } from "../game/definitions/Constant";
import { GameOptionUpdated } from "../game/Events";
import { GameOptionFlag } from "../game/GameOption";
import { getWebglRenderInfo } from "../game/GetWebglRenderInfo";
import { loadFromFile, resetGame, saveGame, saveToFile } from "../game/LoadSave";
import { showError, showSuccess } from "../game/logic/AlertLogic";
import { getShortcutKey, isShortcutEqual, makeShortcut } from "../game/Shortcut";
import { DefaultShortcuts, Shortcut, type Shortcut as ShortcutId } from "../game/ShortcutDefinition";
import { getVersion } from "../game/Version";
import { isSteam, openUrl, SteamClient } from "../rpc/SteamClient";
import { G, GameFlags } from "../utils/Global";
import { refreshOnTypedEvent } from "../utils/Hook";
import { $t, L } from "../utils/i18n";
import { ModalTitleBar } from "../utils/ModalManager";
import { ChangeLanguageComp } from "./ChangeLanguageComp";
import { ConfirmModal } from "./ConfirmModal";
import { showPanel } from "./common/ShowPanel";
import { applyUiScale } from "./common/UIScaling";
import { FloatingTip } from "./components/FloatingTip";
import { DecisiveBattlesSwitch } from "./DecisiveBattlesSwitch";
import { getImageCredits } from "./ImageCredits";
import { Todos } from "./TodoPanel";
import { Grid2 } from "./UIConstant";

type SettingsTab = "general" | "shortcuts" | "todos" | "credits";

export function SettingsSingletonModal(): React.ReactNode {
   refreshOnTypedEvent(GameOptionUpdated);
   const [tab, setTab] = useState<SettingsTab>("general");
   return (
      <div className="modal panel lg">
         <ModalTitleBar title={$t(L.Settings)} dismiss />
         <div className="row g0 stretch" style={{ minHeight: 0 }}>
            <div style={{ flex: "0 0 16rem" }}>
               <SegmentedControl
                  fullWidth
                  className="text-display p10"
                  classNames={{
                     indicator: "frame frame-thin frame-btn",
                  }}
                  styles={{
                     root: {
                        background: "none",
                        "--sc-font-size": "var(--mantine-font-size-lg)",
                     },
                     label: {
                        padding: "0.8rem 1rem",
                        textAlign: "left",
                     },
                  }}
                  orientation="vertical"
                  data={[
                     { label: $t(L.General), value: "general" },
                     { label: $t(L.Shortcuts), value: "shortcuts" },
                     { label: $t(L.Todo), value: "todos" },
                     { label: $t(L.Credits), value: "credits" },
                  ]}
                  value={tab}
                  onChange={(value) => setTab(value as SettingsTab)}
               />
            </div>
            <div className="divider vertical" />
            <ScrollArea.Autosize scrollbars="y" type="hover" className="modal-content">
               {tab === "general" && <SettingsGeneralTab />}
               {tab === "shortcuts" && <SettingsShortcutsTab />}
               {tab === "todos" && <SettingsTodoTab />}
               {tab === "credits" && <SettingsCreditsTab />}
            </ScrollArea.Autosize>
         </div>
      </div>
   );
}

const ModifierKeys = new Set(["Alt", "Control", "Meta", "Shift"]);

function SettingsCreditsTab(): React.ReactNode {
   return (
      <>
         <div className="h1">{$t(L.MusicCredits)}</div>
         <div className="m10 text-mono text-dimmed text-sm">{MusicCredits}</div>
         <div className="h1">{$t(L.ImageCredits)}</div>
         <div className="m10 text-mono text-dimmed text-sm">
            {getImageCredits().map((credit) => (
               <div key={credit}>{credit}</div>
            ))}
         </div>
         <div className="h1">{$t(L.SoundEffectsCredits)}</div>
         <div className="m10 text-mono text-dimmed text-sm">{SoundCredits}</div>
      </>
   );
}

function SettingsShortcutsTab(): React.ReactNode {
   const [recording, setRecording] = useState<ShortcutId | null>(null);

   useEffect(() => {
      if (!recording) {
         return;
      }

      const onKeyDown = (event: KeyboardEvent) => {
         event.preventDefault();
         event.stopImmediatePropagation();
         if (ModifierKeys.has(event.key)) {
            return;
         }

         const next = makeShortcut(event);
         const previous = G.save.options.shortcuts[recording];
         const conflict = (Object.keys(DefaultShortcuts) as ShortcutId[]).find(
            (shortcut) => shortcut !== recording && isShortcutEqual(G.save.options.shortcuts[shortcut], next),
         );

         if (conflict) {
            G.save.options.shortcuts[conflict] = previous;
         }
         G.save.options.shortcuts[recording] = next;
         setRecording(null);
         GameOptionUpdated.emit();
      };

      window.addEventListener("keydown", onKeyDown, true);
      return () => window.removeEventListener("keydown", onKeyDown, true);
   }, [recording]);

   return (
      <>
         <div className="m10 row">
            <div className="f1 text-sm text-dimmed">{$t(L.ClickAShortcutThenPressTheDesiredKey)}</div>
            <button
               className="btn"
               onClick={() => {
                  G.save.options.shortcuts = structuredClone(DefaultShortcuts);
                  setRecording(null);
                  GameOptionUpdated.emit();
               }}
            >
               {$t(L.ResetAll)}
            </button>
         </div>
         <div className="m10 text-dimmed"></div>
         <div className="divider" />
         {(Object.keys(DefaultShortcuts) as ShortcutId[]).map((shortcut) => {
            const isDefault = isShortcutEqual(G.save.options.shortcuts[shortcut], DefaultShortcuts[shortcut]);
            return (
               <Fragment key={shortcut}>
                  <div className="row m10">
                     <div className="f1">{Shortcut[shortcut]()}</div>
                     <button
                        className="btn"
                        style={{ minWidth: "16rem" }}
                        onClick={() => setRecording(recording === shortcut ? null : shortcut)}
                     >
                        {recording === shortcut
                           ? $t(L.PressAnyKey)
                           : (getShortcutKey(G.save.options.shortcuts[shortcut]) ?? $t(L.Unassigned))}
                     </button>
                     <button
                        className="btn"
                        disabled={isDefault}
                        title={$t(L.Reset)}
                        onClick={() => {
                           G.save.options.shortcuts[shortcut] = { ...DefaultShortcuts[shortcut] };
                           setRecording(null);
                           GameOptionUpdated.emit();
                        }}
                     >
                        <div className="mi sm">restart_alt</div>
                     </button>
                  </div>
                  <div className="divider" />
               </Fragment>
            );
         })}
      </>
   );
}

function SettingsTodoTab(): React.ReactNode {
   refreshOnTypedEvent(GameOptionUpdated);
   return (
      <>
         <div className="h1">{$t(L.ManageTodoIconsRightSide)}</div>
         {entriesOf(Todos).map(([id, todo]) => (
            <Fragment key={id}>
               <div key={id} className="row m10">
                  <img src={todo.icon(G.save)} style={{ width: "2.4rem" }} />
                  <div className="f1">
                     <div key={todo.name(G.save)}>{todo.name(G.save)}</div>
                  </div>
                  <Switch
                     checked={!G.save.options.disabledTodos.has(id)}
                     onChange={() => {
                        if (G.save.options.disabledTodos.has(id)) {
                           G.save.options.disabledTodos.delete(id);
                        } else {
                           G.save.options.disabledTodos.add(id);
                        }
                        GameOptionUpdated.emit();
                     }}
                  />
               </div>
               <div className="divider" />
            </Fragment>
         ))}
      </>
   );
}

function SettingsGeneralTab(): React.ReactNode {
   return (
      <>
         <div className="m10">
            <ChangeLanguageComp />
         </div>
         <div className="m10" style={Grid2}>
            <button
               className="btn"
               onClick={async () => {
                  try {
                     const fileName = await saveToFile(G.save);
                     if (fileName) {
                        showSuccess($t(L.GameSavedToFile$1, fileName));
                     }
                  } catch (error) {
                     if (error instanceof DOMException && error.name === "AbortError") {
                        return;
                     }
                     if (error instanceof Error && error.message === "Share canceled") {
                        return;
                     }
                     showError(String(error));
                  }
               }}
            >
               {$t(L.SaveToFile)}
               <div className="mi sm fixed-right">save</div>
            </button>
            <button
               className="btn"
               onClick={async () => {
                  try {
                     const save = await loadFromFile();
                     await saveGame(save);
                     G.save = save;
                     window.location.reload();
                  } catch (error) {
                     if (!(error instanceof DOMException && error.name === "AbortError")) {
                        showError(String(error));
                     }
                  }
               }}
            >
               {$t(L.LoadFromFile)}
               <div className="mi sm fixed-right">folder_open</div>
            </button>
            {isSteam() && (
               <button
                  className="btn"
                  onClick={async () => {
                     try {
                        if (G.save) {
                           await saveGame(G.save);
                           SteamClient.quit();
                        } else {
                           SteamClient.quit();
                        }
                     } catch (error) {
                        showError(String(error));
                     }
                  }}
               >
                  {$t(L.SaveAndExit)}
                  <div className="mi sm fixed-right">exit_to_app</div>
               </button>
            )}
         </div>
         <div className="h1">{$t(L.Gameplay)}</div>
         <div className="row m10">
            <div className="f1">{$t(L.PauseWhenAGameEventOccurs)}</div>
            <Switch
               checked={hasFlag(G.save.options.flag, GameOptionFlag.PauseGameOnEvent)}
               onChange={() => {
                  G.save.options.flag = toggleFlag(G.save.options.flag, GameOptionFlag.PauseGameOnEvent);
                  GameOptionUpdated.emit();
               }}
            />
         </div>
         <div className="row m10">
            <div className="f1">{$t(L.PauseWhenTheGameWindowLosesFocus)}</div>
            <Switch
               checked={hasFlag(G.save.options.flag, GameOptionFlag.PauseOnBlur)}
               onChange={() => {
                  G.save.options.flag = toggleFlag(G.save.options.flag, GameOptionFlag.PauseOnBlur);
                  GameOptionUpdated.emit();
               }}
            />
         </div>

         <div className="row m10">
            <div className="f1">{$t(L.SkipConfirmationWhenLoweringConscription)}</div>
            <Switch
               checked={hasFlag(G.save.options.flag, GameOptionFlag.SkipConscriptionReductionConfirmation)}
               onChange={() => {
                  G.save.options.flag = toggleFlag(
                     G.save.options.flag,
                     GameOptionFlag.SkipConscriptionReductionConfirmation,
                  );
                  GameOptionUpdated.emit();
               }}
            />
         </div>
         <div className="row m10">
            <div className="f1">{$t(L.SkipConfirmationWhenLoweringArmyMaintenance)}</div>
            <Switch
               checked={hasFlag(G.save.options.flag, GameOptionFlag.SkipArmyMaintenanceReductionConfirmation)}
               onChange={() => {
                  G.save.options.flag = toggleFlag(
                     G.save.options.flag,
                     GameOptionFlag.SkipArmyMaintenanceReductionConfirmation,
                  );
                  GameOptionUpdated.emit();
               }}
            />
         </div>
         <div className="row m10">
            <div className="f1">{$t(L.SkipConfirmationWhenUnlockingLegacyUpgrades)}</div>
            <Switch
               checked={hasFlag(G.save.options.flag, GameOptionFlag.SkipLegacyUpgradeConfirmation)}
               onChange={() => {
                  G.save.options.flag = toggleFlag(G.save.options.flag, GameOptionFlag.SkipLegacyUpgradeConfirmation);
                  GameOptionUpdated.emit();
               }}
            />
         </div>
         <div className="row m10">
            <div className="f1">{$t(L.ShowChroniclePopup)}</div>
            <div>{$t(L.Every)}</div>
            <Select
               w="8rem"
               data={["1", "2", "5", "10"]}
               value={G.save.options.chroniclePopupFrequency.toString()}
               onChange={(value) => {
                  if (value) {
                     G.save.options.chroniclePopupFrequency = safeParseInt(value, 1);
                     GameOptionUpdated.emit();
                  }
               }}
               allowDeselect={false}
               checkIconPosition="right"
            />
            <div>{$t(L.Year)}</div>
         </div>
         <DecisiveBattlesSwitch />
         <div className="h1">{$t(L.EdgePan)}</div>
         <div className="row g5 m10">
            <div>{$t(L.EdgePan)}</div>
            <FloatingTip label={() => $t(L.EdgePanDescription)}>
               <div className="mi sm">info</div>
            </FloatingTip>
            <div className="f1"></div>
            <Switch
               checked={hasFlag(G.save.options.flag, GameOptionFlag.EdgePanEnabled)}
               onChange={() => {
                  G.save.options.flag = toggleFlag(G.save.options.flag, GameOptionFlag.EdgePanEnabled);
                  GameOptionUpdated.emit();
               }}
            />
         </div>
         <div className="row g5 m10">
            <div>{$t(L.EdgePanSize)}</div>
            <div className="f1"></div>
            <Slider
               w="16rem"
               min={1}
               max={100}
               step={1}
               label={formatNumber}
               thumbLabel={$t(L.EdgePanSize)}
               value={G.save.options.edgePanSize}
               onChange={(value) => {
                  G.save.options.edgePanSize = value;
                  GameOptionUpdated.emit();
               }}
            />
         </div>
         <div className="h1">{$t(L.WASDControl)}</div>
         <div className="row g5 m10">
            <div>{$t(L.MovementSpeed)}</div>
            <FloatingTip label={() => $t(L.MapMovementSpeedDescription)}>
               <div className="mi sm">info</div>
            </FloatingTip>
            <div className="f1"></div>
            <Slider
               w="16rem"
               min={100}
               max={2000}
               step={100}
               label={formatNumber}
               value={G.save.options.wasdMovementSpeed}
               onChange={(value) => {
                  G.save.options.wasdMovementSpeed = value;
                  GameOptionUpdated.emit();
               }}
            />
         </div>
         <div className="row g5 m10">
            <div>{$t(L.MovementResponsiveness)}</div>
            <FloatingTip label={() => $t(L.MapMovementResponsivenessDescription)}>
               <div className="mi sm">info</div>
            </FloatingTip>
            <div className="f1"></div>
            <Slider
               w="16rem"
               min={1}
               max={30}
               step={1}
               label={formatNumber}
               value={G.save.options.wasdMovementResponsiveness}
               onChange={(value) => {
                  G.save.options.wasdMovementResponsiveness = value;
                  GameOptionUpdated.emit();
               }}
            />
         </div>
         <div className="h1">{$t(L.Tutorial)}</div>
         <div className="row m10">
            <div className="f1">{$t(L.ShowTutorial)}</div>
            <Switch
               checked={!hasFlag(G.save.options.flag, GameOptionFlag.HideTutorial)}
               onChange={() => {
                  G.save.options.flag = toggleFlag(G.save.options.flag, GameOptionFlag.HideTutorial);
                  GameOptionUpdated.emit();
               }}
            />
         </div>
         <div className="row m10">
            <div className="f1">{$t(L.CollapseTutorialPanel)}</div>
            <Switch
               checked={hasFlag(G.save.options.flag, GameOptionFlag.CollapseTutorial)}
               onChange={() => {
                  G.save.options.flag = toggleFlag(G.save.options.flag, GameOptionFlag.CollapseTutorial);
                  GameOptionUpdated.emit();
               }}
            />
         </div>
         <div className="h1">{$t(L.Misc)}</div>
         <div className="row m10">
            <div>{$t(L.SoundEffectsVolume)}</div>
            <div className="f1" />
            <Slider
               w="16rem"
               min={0}
               max={1}
               step={0.1}
               thumbLabel={$t(L.SoundEffectsVolume)}
               value={G.save.options.volume}
               onChange={(value) => {
                  G.save.options.volume = value;
                  GameOptionUpdated.emit();
               }}
            />
         </div>
         <div className="row m10">
            <div>{$t(L.MusicVolume)}</div>
            <div className="f1" />
            <Slider
               w="16rem"
               min={0}
               max={1}
               step={0.05}
               thumbLabel={$t(L.MusicVolume)}
               value={G.save.options.musicVolume}
               onChange={(value) => {
                  G.save.options.musicVolume = value;
                  GameOptionUpdated.emit();
               }}
            />
         </div>
         <div className="row m10">
            <div>{$t(L.UiScale)}</div>
            <div className="f1" />
            <Select
               w="8rem"
               checkIconPosition="right"
               data={range(5, 20 + 1).map((v) => `${v / 10}`)}
               value={G.save.options.uiScale.toString()}
               onChange={(value) => {
                  if (value) {
                     G.save.options.uiScale = safeParseFloat(value, 1);
                     applyUiScale(G.save.options.uiScale);
                     GameOptionUpdated.emit();
                  }
               }}
            />
         </div>
         <div className="row m10">
            <div className="f1">{$t(L.HideSteamAndDiscordButtons)}</div>
            <Switch
               checked={hasFlag(G.save.options.flag, GameOptionFlag.HideSteamDiscordButton)}
               onChange={() => {
                  G.save.options.flag = toggleFlag(G.save.options.flag, GameOptionFlag.HideSteamDiscordButton);
                  GameOptionUpdated.emit();
               }}
            />
         </div>
         {isSteam() && (
            <div className="row m10">
               <div className="f1">{$t(L.FullScreen)}</div>
               <button
                  className="btn"
                  onClick={() => {
                     SteamClient.enterFullScreen();
                  }}
               >
                  {$t(L.Enter)}
               </button>
               <button
                  className="btn"
                  onClick={() => {
                     SteamClient.exitFullScreen();
                  }}
               >
                  {$t(L.Exit)}
               </button>
            </div>
         )}
         <div className="h1">{$t(L.Version)}</div>
         <div className="m10">
            <div className="row my5">
               <div className="f1">{$t(L.GameVersion)}</div>
               <div>{getVersion()}</div>
            </div>
            <FloatingTip label={() => $t(L.YouCanOnlyLoadSaveFilesThatMatchTheSupportedSaveVersion)}>
               <div className="row my5">
                  <div className="f1">{$t(L.SupportedSaveVersion)}</div>
                  <div>{G.save.options.version}</div>
               </div>
            </FloatingTip>
            {G.pixi && (
               <div className="my5">
                  <div>{$t(L.GraphicsDebugInfo)}</div>
                  <div className="my5 text-dimmed text-sm text-mono">{getWebglRenderInfo(G.pixi)}</div>
               </div>
            )}
         </div>
         <div className="divider" />
         <div className="m10" style={Grid2}>
            {isSteam() && (
               <button
                  className="btn"
                  onClick={async () => {
                     SteamClient.openMainSaveFolder();
                  }}
               >
                  {$t(L.OpenSaveFolder)}
               </button>
            )}
            {isSteam() && (
               <button
                  className="btn"
                  onClick={async () => {
                     SteamClient.openLogFolder();
                  }}
               >
                  {$t(L.OpenLogFolder)}
               </button>
            )}
            {hasFlag(G.flags, GameFlags.Demo) ? (
               <button className="btn" onClick={() => openUrl(SteamUrl)}>
                  {$t(L.WishlistOnSteam)}
                  <div className="mi sm fixed-right">open_in_new</div>
               </button>
            ) : (
               <button className="btn row" onClick={() => openUrl(SteamCommunityUrl)}>
                  {$t(L.SteamCommunity)}
                  <div className="mi sm fixed-right">open_in_new</div>
               </button>
            )}
            <button className="btn" onClick={() => openUrl(DiscordUrl)}>
               {$t(L.JoinDiscord)}
               <div className="mi sm fixed-right">open_in_new</div>
            </button>{" "}
            <button className="btn" onClick={() => openUrl(PatchNotesUrl)}>
               {$t(L.ViewPatchNotes)}
               <div className="mi sm fixed-right">open_in_new</div>
            </button>
            <button
               className="btn text-red"
               onClick={() => {
                  showPanel(ConfirmModal, {
                     title: $t(L.HardReset),
                     message: $t(L.AreYouSureYouWantToHardResetTheGameThisCannotBeUndone),
                     confirm: {
                        label: $t(L.HardReset),
                        class: "text-red",
                        onClick: async () => {
                           await resetGame();
                           window.location.reload();
                        },
                     },
                  });
               }}
            >
               {$t(L.HardReset)}
            </button>
         </div>
      </>
   );
}
