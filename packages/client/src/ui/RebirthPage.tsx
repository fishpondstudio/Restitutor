import { Select } from "@mantine/core";
import { cls, entriesOf, hasFlag, setFlag } from "@project/shared/src/utils/Helper";
import { Fragment, useEffect, useState } from "react";
import { unlockAchievement } from "../game/Achievement";
import { RetailSteamId } from "../game/definitions/Constant";
import { Culture } from "../game/definitions/Culture";
import { AlwaysFreeProvinces, Province } from "../game/definitions/Province";
import { getProvinceUpgradeDesc, ProvinceUpgrades } from "../game/definitions/ProvinceUpgrades";
import { Religion } from "../game/definitions/Religion";
import { GameStateUpdated } from "../game/Events";
import { getAllEvents } from "../game/events/GameEventLogic";
import { GameEvents } from "../game/events/GameEvents";
import { GameOptionFlag } from "../game/GameOption";
import { saveGame } from "../game/LoadSave";
import { showError } from "../game/logic/AlertLogic";
import { formatYear } from "../game/logic/GameDateTime";
import { getDefaultProvinceForScenario, getLegacyPointsNextRun, rebirth } from "../game/logic/LegacyUpgradeLogic";
import { getProvinceName, getProvinceOriginalGreatWorks } from "../game/logic/ProvinceLogic";
import { purchaseMobile, restorePurchaseMobile } from "../game/Mobile";
import { isMobilePlatform } from "../game/NativeUtils";
import { type Scenario, Scenarios } from "../game/scenarios/Scenarios";
import { isSteam, openUrl, SteamClient } from "../rpc/SteamClient";
import { WorldScene } from "../scenes/WorldScene";
import { G, GameFlags } from "../utils/Global";
import { refreshOnTypedEvent } from "../utils/Hook";
import { $t, L } from "../utils/i18n";
import { BreakdownComp } from "./BreakdownComp";
import { ConfirmModal } from "./ConfirmModal";
import { showPanel } from "./common/ShowPanel";
import { SidebarComp, SidebarImageHeader } from "./common/SidebarComp";
import { FloatingTip } from "./components/FloatingTip";
import { showLoading } from "./components/LoadingComp";
import { DecisiveBattlesSwitch } from "./DecisiveBattlesSwitch";
import { GreatWorkComponent } from "./GreatWorkComponent";
import { HeaderImages } from "./HeaderImages";
import { renderMarkup } from "./ParseMarkup";

export function RebirthPage(): React.ReactNode {
   refreshOnTypedEvent(GameStateUpdated);
   const [province, setProvince] = useState(G.save.state.playerProvince);
   const scenario = Scenarios[G.save.state.scenario];
   const provincialEvents = Array.from(getAllEvents(G.save.state.scenario)).filter((event) =>
      GameEvents[event].condition?.province?.has(province),
   );
   const isDemo = hasFlag(G.flags, GameFlags.Demo);
   const legacyPointsNextRun = getLegacyPointsNextRun(G.save);
   const greatWorks = Array.from(getProvinceOriginalGreatWorks(province, G.save));
   return (
      <SidebarComp title={<SidebarImageHeader image={HeaderImages.Rebirth} title={$t(L.Rebirth)} />}>
         <div className="h1">{$t(L.LegacyPointsForNextRun)}</div>
         <BreakdownComp breakdown={legacyPointsNextRun} />
         {isMobilePlatform() && hasFlag(G.flags, GameFlags.Demo) && (
            <>
               <div className="h1">{$t(L.PurchaseFullGame)}</div>
               <div className="col m10 g5">
                  <button
                     className="btn w100 py2 primary"
                     onClick={async () => {
                        try {
                           await purchaseMobile();
                        } catch (error) {
                           showError(String(error));
                           console.error(error);
                        }
                     }}
                  >
                     {$t(L.PurchaseFullGame)}
                  </button>
                  <button
                     className="btn w100 py2"
                     onClick={async () => {
                        try {
                           await restorePurchaseMobile();
                           await saveGame(G.save);
                           window.location.reload();
                        } catch (error) {
                           showError(String(error));
                           console.error(error);
                        }
                     }}
                  >
                     {$t(L.RestorePurchase)}
                  </button>
               </div>
            </>
         )}
         <div className="h1">{$t(L.Scenario)}</div>
         {entriesOf(Scenarios).map(([key, scenario]) => {
            const fullYear = scenario.startDate.getFullYear();
            return (
               <div className={cls("box m10", G.save.state.scenario === key ? "primary" : "")} key={key}>
                  <div className="h3 row text-display">
                     <div className={cls(G.save.state.scenario === key ? "text-primary" : "")}>{scenario.name()}</div>
                     <div className="text-dimmed text-sm">{formatYear(fullYear)}</div>
                     <div className="f1" />
                     <div>
                        {G.save.state.scenario === key ? (
                           <div className="mi sm text-primary">check_circle</div>
                        ) : (
                           <ScenarioButton scenario={key} />
                        )}
                     </div>
                  </div>
                  <div className="text-dimmed text-sm m10">{scenario.desc()}</div>
               </div>
            );
         })}
         <div className="h1">{$t(L.NextRunProvince)}</div>
         <FloatingTip label={() => $t(L.CurrentlyUnderDevelopmentMoreProvincesWillBeAddedSoon)}>
            <div className="mx10 my5">
               <Select
                  autoFocus={true}
                  className="w100"
                  value={province}
                  onChange={(value) => {
                     if (value) {
                        const province = value as Province;
                        setProvince(province);
                        const capital = G.save.state.provinces[province]?.capital;
                        if (capital) {
                           G.scene
                              .getCurrent(WorldScene)
                              ?.lookAt(capital, { time: 0.2 })
                              .then((scene) => scene.drawProvinceOutline(province));
                        }
                     }
                  }}
                  checkIconPosition="right"
                  allowDeselect={false}
                  data={Array.from(scenario.provinces)
                     .filter((p) => Province[p].upgrades.length > 0)
                     .sort((a, b) => {
                        return Province[a].name().localeCompare(Province[b].name());
                     })
                     .map((p) => ({
                        value: p,
                        label: `${getProvinceName(p, G.save)}${isDemo && AlwaysFreeProvinces.has(p) ? "*" : ""}`,
                     }))}
               />
            </div>
         </FloatingTip>
         {isDemo && (
            <div className="box m10 p10 text-sm yellow text-yellow">
               {$t(
                  L.ProvincesAvailableInTheFreeDemo$1,
                  Array.from(AlwaysFreeProvinces)
                     .map((p) => getProvinceName(p, G.save))
                     .join(", "),
               )}
            </div>
         )}
         <div className="m10">
            <div className="row my5">
               <div className="f1">{$t(L.Culture)}</div>
               <div>{Culture[Province[province].culture].name()}</div>
            </div>
            <div className="row my5">
               <div className="f1">{$t(L.Religion)}</div>
               <div>{Religion[Province[province].religion].name()}</div>
            </div>
            <FloatingTip
               label={() => (
                  <>
                     {provincialEvents.map((event) => {
                        const config = GameEvents[event];
                        return (
                           <div key={event}>
                              {config.name()}
                              {(config.condition?.province?.size ?? 0) > 1 && "*"}
                           </div>
                        );
                     })}
                     <div className="text-sm text-dimmed text-italic mt5">{$t(L.InheritedRegionalEvents)}</div>
                  </>
               )}
            >
               <div className="row my5">
                  <div className="f1">{$t(L.ProvincialEvents)}</div>
                  <div>{provincialEvents.length}</div>
               </div>
            </FloatingTip>
         </div>
         <div className="box m10">
            <div className="h3 row">
               <div className="f1">{$t(L.Tiles)}</div>
               <div>{Province[province].tiles.length}</div>
            </div>
            <div className="m10">
               {Province[province].tiles.map((tile, idx) => (
                  <span key={tile}>
                     {idx > 0 && ", "}
                     {renderMarkup(`<Tile>${tile}</Tile>`)}
                     {tile === Province[province].capital && "*"}
                  </span>
               ))}
            </div>
         </div>
         <div className="box m10">
            <div className="h3">{$t(L.ProvincialSpirits)}</div>
            {Province[province].upgrades.map((upgrade, idx) => (
               <Fragment key={upgrade}>
                  {idx > 0 && <div className="divider" />}
                  <div className="mx10 my5">
                     <div>{ProvinceUpgrades[upgrade].name()}</div>
                     <div className="text-dimmed text-sm">{getProvinceUpgradeDesc(upgrade, G.save)}</div>
                  </div>
               </Fragment>
            ))}
         </div>
         {greatWorks.length > 0 && (
            <div className="box m10">
               <div className="h3">{$t(L.ProvincialGreatWorks)}</div>
               {greatWorks.map((greatWork, idx) => (
                  <Fragment key={greatWork}>
                     {idx > 0 && <div className="divider" />}
                     <div className="m10">
                        <GreatWorkComponent greatWork={greatWork} />
                     </div>
                  </Fragment>
               ))}
            </div>
         )}
         <DecisiveBattlesSwitch />
         <div className="m10">
            <button
               id="RebirthPage_RebirthButton"
               disabled={isDemo && !AlwaysFreeProvinces.has(province)}
               className={cls("btn py2 w100")}
               onClick={async () => {
                  if (isDemo && !AlwaysFreeProvinces.has(province)) {
                     return;
                  }
                  showLoading();
                  rebirth(province, G.save);
                  if (legacyPointsNextRun.value >= 10) {
                     unlockAchievement("Rebirth");
                  }
                  G.save.options.flag = setFlag(G.save.options.flag, GameOptionFlag.HideTutorial);
                  await saveGame(G.save);
                  window.location.reload();
               }}
            >
               {$t(L.Rebirth)}
            </button>
         </div>
      </SidebarComp>
   );
}

// iOS/Android: Enable all for retail and only scenarios w/o steamId for demo
// Steam: Enable scenarios w/o steamId for all. Scenarios w/ steamId require DLC installed, unless in beta (not Demo)

function ScenarioButton({ scenario }: { scenario: Scenario }): React.ReactNode {
   const steamId = Scenarios[scenario].steamId;
   const [isDLCInstalled, setIsDLCInstalled] = useState(false);
   const [betaName, setBetaName] = useState("");
   useEffect(() => {
      if (isSteam()) {
         if (steamId) {
            SteamClient.isDLCInstalled(steamId).then(setIsDLCInstalled);
         }
         SteamClient.getBetaName().then(setBetaName);
      }
   }, [steamId]);
   if (!steamId || import.meta.env.DEV) {
      return <LoadScenarioButton scenario={scenario} />;
   }
   if (hasFlag(G.flags, GameFlags.Demo)) {
      return <ScenarioStorePageButton scenario={scenario} />;
   }
   if (isSteam()) {
      if (isDLCInstalled || betaName === "beta") {
         return <LoadScenarioButton scenario={scenario} />;
      }
      return <ScenarioStorePageButton scenario={scenario} />;
   }
   if (isMobilePlatform()) {
      return <LoadScenarioButton scenario={scenario} />;
   }
   return <ScenarioStorePageButton scenario={scenario} />;
}

function ScenarioStorePageButton({ scenario }: { scenario: Scenario }): React.ReactNode {
   const steamId = Scenarios[scenario].steamId ?? RetailSteamId;
   const url = `https://store.steampowered.com/app/${steamId}`;
   return (
      <div className="mi sm pointer text-primary" onClick={() => openUrl(url)}>
         open_in_new
      </div>
   );
}

function LoadScenarioButton({ scenario }: { scenario: Scenario }): React.ReactNode {
   return (
      <button
         className="btn text-sm"
         onClick={() => {
            if (hasFlag(G.flags, GameFlags.Demo)) {
               showError($t(L.ThisFeatureIsNotAvailableInTheFreeDemo));
               return;
            }
            showPanel(ConfirmModal, {
               title: $t(L.LoadANewScenario),
               message: $t(L.LoadANewScenarioConfirm),
               confirm: {
                  label: $t(L.RebirthAndLoad),
                  class: "text-primary",
                  onClick: async () => {
                     const province = getDefaultProvinceForScenario(scenario);
                     if (province) {
                        const legacyPointsNextRun = getLegacyPointsNextRun(G.save);
                        showLoading();
                        rebirth(province, G.save);
                        if (legacyPointsNextRun.value >= 10) {
                           unlockAchievement("Rebirth");
                        }
                        G.save.options.flag = setFlag(G.save.options.flag, GameOptionFlag.HideTutorial);
                        await saveGame(G.save);
                        const params = new URLSearchParams(window.location.search);
                        params.set("next", "rebirth");
                        window.location.search = params.toString();
                     }
                  },
               },
            });
         }}
      >
         {$t(L.Load)}
      </button>
   );
}
