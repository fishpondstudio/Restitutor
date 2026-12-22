import { Checkbox, Slider } from "@mantine/core";
import {
   cls,
   entriesOf,
   formatNumber,
   formatPercent,
   formatPercentDelta,
   hasFlag,
   setFlag,
} from "@project/shared/src/utils/Helper";
import { useState } from "react";
import {
   MakeGovernorGeneralAction,
   RecruitGeneralAction,
   UpgradeGeneralSkillAction,
} from "../game/actions/ArmyGeneralAction";
import { finalizeCondition } from "../game/actions/GameAction";
import { getGovernmentTierName, getStrategistSlots } from "../game/definitions/GovernmentTier";
import { durationToString, Modifiers } from "../game/definitions/Modifier";
import { getResourceName } from "../game/definitions/ProvinceResources";
import { ProvinceStatNames } from "../game/definitions/ProvinceStats";
import { TimedActions } from "../game/definitions/TimedAction";
import { GameOptionUpdated, GameStateUpdated } from "../game/Events";
import { GameOptionFlag } from "../game/GameOption";
import {
   ArmyCounterBonus,
   ArmyMoraleMonthlyIncrease,
   dismissGeneral,
   GeneralArmyMaintenancePct,
   getArmyComposition,
   getArmyMaintenanceCost,
   getCurrentGeneral,
   getProvinceManpower,
   getStartingGeneralSkillPoint,
   getStrategistWarPowerBonus,
   getUnitWarPower,
   getWarPower,
   hasGeneralCondition,
   MaxArmyMaintenance,
   MaxConscription,
   MinArmyMaintenance,
   MinConscription,
   setArmyComposition,
   setProvinceArmyMaintenance,
   setProvinceTargetConscription,
   UnitPowerUpgradeBonus,
} from "../game/logic/ArmyLogic";
import { getProvinceStat } from "../game/logic/ProvinceLogic";
import { getProvinceResource, provinceResourceOf } from "../game/logic/ResourceLogic";
import { hasScenarioFlag } from "../game/logic/ScenarioLogic";
import { TimedActionDescComp } from "../game/logic/TimedActionDescComp";
import {
   getTimedActionCooldownLeft,
   getTimedActionTimeLeft,
   timedActionConditions,
} from "../game/logic/TimedActionLogic";
import { getTKCharacterTierToPercentage } from "../game/logic/TKCharacterLogic";
import { TKCharacterTier } from "../game/ThreeKingdoms/TKCharacter";
import { G } from "../utils/Global";
import { refreshOnTypedEvent } from "../utils/Hook";
import { $t, L } from "../utils/i18n";
import { hideModal, ModalComp, ModalTitleBar } from "../utils/ModalManager";
import { ActionButton } from "./ActionButton";
import { BreakdownComp } from "./BreakdownComp";
import { BreakdownRow, BreakdownTooltip } from "./BreakdownRow";
import { CharacterSlotCapacityComp } from "./CharacterSlotCapacityComp";
import { ConfirmModal } from "./ConfirmModal";
import { showPanel } from "./common/ShowPanel";
import { FloatingTip } from "./components/FloatingTip";
import { html } from "./components/RenderHTMLComp";
import { ProvinceResourceImages } from "./ProvinceResourceImages";
import { StrategistSlotComp } from "./StrategistSlotComp";
import { TimedActionButton } from "./TimedActionButton";
import { Grid2, Grid3 } from "./UIConstant";
import { WarPowerRow } from "./WarPowerTooltip";

export function ArmySingletonModal(): React.ReactNode {
   refreshOnTypedEvent(GameStateUpdated);
   const [draft, setDraft] = useState<{
      ranged: number;
      cavalry: number;
   }>();
   const { ranged, cavalry } = draft ?? getArmyComposition(G.save.state.playerProvince, G.save);
   const infantry = 100 - ranged - cavalry;
   const manpower = getProvinceManpower(G.save.state.playerProvince, G.save);
   const composition = { infantry, ranged, cavalry };
   const maintenanceCost = getArmyMaintenanceCost({ composition }, G.save.state.playerProvince, G.save);
   const actualConscription = getProvinceStat("actualConscription", G.save.state.playerProvince, G.save);
   const targetConscription = getProvinceStat("targetConscription", G.save.state.playerProvince, G.save);
   const armyMorale = getProvinceStat("armyMorale", G.save.state.playerProvince, G.save);
   const armyMaintenance = getProvinceStat("armyMaintenance", G.save.state.playerProvince, G.save);
   return (
      <ModalComp size="lg" title={<ModalTitleBar title={$t(L.ArmyAndWarPower)} dismiss />}>
         <BreakdownRow className="m10" name={$t(L.TotalManpower)} breakdown={manpower} />
         <div className="h1">{$t(L.ConscriptionAndStandingArmy)}</div>
         <div className="mx10 my5" id="ArmyModal_TargetConscription">
            {$t(L.TargetConscription)}
         </div>
         <TargetConscriptionSlider />
         <div className="h20" />
         <div className="divider" />
         <div className="row g5 mx10 my5">
            <div className="f1">{$t(L.ActualConscription)}</div>
            {targetConscription > actualConscription && (
               <FloatingTip label={() => $t(L.ActualConscriptionIncreasingAt$1PerMonth, "1%")}>
                  <div className="mi sm text-green">trending_up</div>
               </FloatingTip>
            )}
            {formatNumber(actualConscription)}%
            {targetConscription > actualConscription && (
               <>
                  <div className="mi sm">arrow_right_alt</div>
                  <div>{formatNumber(targetConscription)}%</div>
               </>
            )}
         </div>
         <div className="row g5 mx10 my5 text-display text-lg">
            <div className="f1">{$t(L.StandingArmy)}</div>
            {targetConscription > actualConscription && (
               <FloatingTip label={() => $t(L.ActualConscriptionIncreasingAt$1PerMonth, "1%")}>
                  <div className="mi sm text-green">trending_up</div>
               </FloatingTip>
            )}
            {formatNumber(manpower.value * (actualConscription / 100))}
            {targetConscription > actualConscription && (
               <>
                  <div className="mi sm">arrow_right_alt</div>
                  <div>{formatNumber(manpower.value * (targetConscription / 100))}</div>
               </>
            )}
         </div>
         <div className="h1 row g5">
            <div className="f1">{$t(L.ArmyComposition)}</div>
            {draft ? (
               <>
                  <ActionButton
                     className="text-sm"
                     action={() => {
                        const current = getArmyComposition(G.save.state.playerProvince, G.save);
                        return {
                           condition: finalizeCondition([
                              ...timedActionConditions(
                                 { action: "AdjustArmyComposition" },
                                 G.save.state.playerProvince,
                                 G.save,
                              ),
                              {
                                 name: $t(L.ArmyCompositionHasChanged),
                                 value: draft.ranged !== current.ranged || draft.cavalry !== current.cavalry,
                              },
                           ]),
                           execute: () => {
                              setArmyComposition(draft.ranged, draft.cavalry, G.save.state.playerProvince, G.save);
                              setDraft(undefined);
                           },
                        };
                     }}
                  >
                     {$t(L.Apply)}
                  </ActionButton>
                  <button className="btn text-sm" onClick={() => setDraft(undefined)}>
                     {$t(L.Cancel)}
                  </button>
               </>
            ) : (
               <ActionButton
                  className="text-sm"
                  action={() => ({
                     condition: finalizeCondition(
                        timedActionConditions({ action: "AdjustArmyComposition" }, G.save.state.playerProvince, G.save),
                     ),
                     execute: () => setDraft(getArmyComposition(G.save.state.playerProvince, G.save)),
                  })}
               >
                  <div className="row g5">
                     <div className="mi xs">tune</div>
                     <div>{$t(L.Adjust)}</div>
                  </div>
               </ActionButton>
            )}
         </div>
         <div className="row g0 my5 text-sm">
            <div className="f1">
               <div className="mx10 my5 row">
                  <div className="f1">{$t(L.Infantry)}</div>
                  <div>{infantry}%</div>
               </div>
               <BreakdownRow
                  className="mx10 my5"
                  name={$t(L.UnitPower)}
                  breakdown={getUnitWarPower("infantry", G.save.state.playerProvince, G.save)}
                  tooltip={(element) => (
                     <>
                        <div className="m10">
                           {html($t(L.InfantryCountersCavalryAndIsCounteredByRangedUnits))}
                           <div className="h5" />
                           {html(
                              $t(L.InfantryEffectivenessIncreaseDesc$1$2, "1%", formatPercent(0.01 * ArmyCounterBonus)),
                           )}
                           <div className="h5" />
                           {html(
                              $t(L.InfantryEffectivenessDecreaseDesc$1$2, "1%", formatPercent(0.01 * ArmyCounterBonus)),
                           )}
                        </div>
                        {element}
                     </>
                  )}
               />
               <div className="mx10 my5">
                  <Slider
                     styles={{ thumb: { display: "none" } }}
                     value={infantry}
                     disabled
                     min={0}
                     max={100}
                     step={1}
                  />
               </div>
            </div>
            <div className="divider vertical" />
            <div className="f1">
               <div className="mx10 my5 row">
                  <div className="f1">{$t(L.Ranged)}</div>
                  <div>{ranged}%</div>
               </div>
               <BreakdownRow
                  className="mx10 my5"
                  name={$t(L.UnitPower)}
                  breakdown={getUnitWarPower("ranged", G.save.state.playerProvince, G.save)}
                  tooltip={(element) => (
                     <>
                        <div className="m10">
                           {html($t(L.RangedUnitsCounterInfantryAndAreCounteredByCavalry))}
                           <div className="h5" />
                           {html(
                              $t(L.RangedEffectivenessIncreaseDesc$1$2, "1%", formatPercent(0.01 * ArmyCounterBonus)),
                           )}
                           <div className="h5" />
                           {html(
                              $t(L.RangedEffectivenessDecreaseDesc$1$2, "1%", formatPercent(0.01 * ArmyCounterBonus)),
                           )}
                        </div>
                        {element}
                     </>
                  )}
               />
               <div className="mx10 my5">
                  <Slider
                     min={0}
                     max={100}
                     step={1}
                     value={ranged}
                     disabled={!draft}
                     onChange={(value) =>
                        setDraft((current) =>
                           current ? { ranged: value, cavalry: Math.min(current.cavalry, 100 - value) } : current,
                        )
                     }
                  />
               </div>
            </div>
            <div className="divider vertical" />
            <div className="f1">
               <div className="mx10 my5 row">
                  <div className="f1">{$t(L.Cavalry)}</div>
                  <div>{cavalry}%</div>
               </div>
               <BreakdownRow
                  className="mx10 my5"
                  name={$t(L.UnitPower)}
                  breakdown={getUnitWarPower("cavalry", G.save.state.playerProvince, G.save)}
                  tooltip={(element) => (
                     <>
                        <div className="m10">
                           {html($t(L.CavalryCountersRangedUnitsAndIsCounteredByInfantry))}
                           <div className="h5" />
                           {html(
                              $t(L.CavalryEffectivenessIncreaseDesc$1$2, "1%", formatPercent(0.01 * ArmyCounterBonus)),
                           )}
                           <div className="h5" />
                           {html(
                              $t(L.CavalryEffectivenessDecreaseDesc$1$2, "1%", formatPercent(0.01 * ArmyCounterBonus)),
                           )}
                        </div>
                        {element}
                     </>
                  )}
               />
               <div className="mx10 my5">
                  <Slider
                     min={0}
                     max={100}
                     step={1}
                     value={cavalry}
                     disabled={!draft}
                     onChange={(value) =>
                        setDraft((current) =>
                           current ? { cavalry: value, ranged: Math.min(current.ranged, 100 - value) } : current,
                        )
                     }
                  />
               </div>
            </div>
         </div>
         <div className="h1 row g5">
            <div>{$t(L.ArmyGeneral)}</div>
            <GeneralStatusComp />
            <div className="f1" />
            <FloatingTip label={() => <GeneralSkillPointTooltip />} className="p0" fixedWidth>
               <div className="row g5">
                  <div>
                     {getProvinceResource("generalSkillPoint", G.save.state.playerProvince, G.save)}{" "}
                     {getResourceName("generalSkillPoint", G.save.state.scenario)}
                  </div>
                  <img
                     src={ProvinceResourceImages.generalSkillPoint}
                     className="icon-block"
                     style={{ height: "2.1rem" }}
                  />
               </div>
            </FloatingTip>
         </div>
         <div className="m10" style={Grid3}>
            <ActionButton
               id="ArmyModal_RecruitGeneral"
               action={() => RecruitGeneralAction(G.save.state.playerProvince, G.save)}
               tooltip={(element) => {
                  return (
                     <>
                        <TimedActionDescComp action="RecruitAGeneral" />
                        <div className="h2">{$t(L.MonthlyGoldCost)}</div>
                        <div className="mx10 my5">
                           {$t(L.$1ArmyMaintenanceCost, formatPercentDelta(GeneralArmyMaintenancePct))}
                        </div>
                        {element}
                        <StartingGeneralSkillPointsComp />
                     </>
                  );
               }}
            >
               {TimedActions.RecruitAGeneral.name()}
            </ActionButton>
            <ActionButton
               id="ArmyModal_MakeGovernorGeneral"
               action={() => MakeGovernorGeneralAction(G.save.state.playerProvince, G.save)}
               tooltip={(element) => (
                  <>
                     <div className="m10">
                        {html($t(L.AppointingLeaderAsGeneralDoesNotCostGold$1$2$3$4, "10%", "1", "1", "1"))}
                     </div>
                     {element}
                     <StartingGeneralSkillPointsComp />
                  </>
               )}
            >
               {$t(L.AppointLeaderAsGeneral)}
            </ActionButton>
            <ActionButton
               action={() => ({
                  condition: finalizeCondition([hasGeneralCondition(G.save.state.playerProvince, G.save)]),
                  execute: () => {
                     dismissGeneral(G.save.state.playerProvince, G.save);
                  },
               })}
               tooltip={(element) => (
                  <>
                     <div className="m10">
                        {$t(L.DismissingGeneralWillRemoveFromCommand)} <div className="h10" />
                        <div className="text-yellow">
                           {$t(
                              L.AfterDismissalWeMustWait$1BeforeAppointingANewGeneral,
                              durationToString(TimedActions.GeneralAppointment.cooldown),
                           )}
                        </div>
                        <div className="h10" />
                        {$t(L.GeneralSkillPointsCarryover)}
                     </div>
                     {element}
                  </>
               )}
            >
               {$t(L.DismissGeneral)}
            </ActionButton>
         </div>
         <div className="m10"></div>
         <div className="m10" style={Grid3}>
            <UpgradeSkillButton skill="infantrySkill" id="ArmyModal_UpgradeInfantrySkill" />
            <UpgradeSkillButton skill="rangedSkill" id="ArmyModal_UpgradeRangedSkill" />
            <UpgradeSkillButton skill="cavalrySkill" id="ArmyModal_UpgradeCavalrySkill" />
         </div>
         {hasScenarioFlag("TKCharacter", G.save) && <StrategistComp />}
         <div className="h1">{$t(L.Actions)}</div>
         <div className="m10" style={Grid3}>
            <TimedActionButton timedAction="UpgradeRations" />
            <TimedActionButton timedAction="RefitArmor" />
            <TimedActionButton timedAction="ServiceWeapons" />
         </div>
         <div className="h1">{$t(L.MaintenanceAndMorale)}</div>
         <div className="mx10 my5" id="ArmyModal_ArmyMaintenance">
            {$t(L.ArmyMaintenance)}
         </div>
         <ArmyMaintenanceSlider />
         <div className="h20" />
         <div className="divider" />
         <div className="row mx10 my5">
            <div className="f1">{$t(L.CurrentMorale)}</div>
            {armyMaintenance > armyMorale && (
               <FloatingTip
                  label={() =>
                     $t(
                        L.MoraleIsIncreasingAt$1PerMonthToReachArmyMaintenance,
                        formatPercent(ArmyMoraleMonthlyIncrease / 100),
                     )
                  }
               >
                  <div className="mi sm text-green">trending_up</div>
               </FloatingTip>
            )}
            <div>{armyMorale}%</div>
         </div>
         <div className="h1">{$t(L.MonthlyCostAndWarPower)}</div>
         <BreakdownRow className="mx10 my5" name={$t(L.MonthlyGoldCost)} breakdown={maintenanceCost} />
         <WarPowerRow
            className="mx10 my5 text-display text-lg"
            name={$t(L.WarPower)}
            breakdown={getWarPower({ composition }, G.save.state.playerProvince, G.save)}
         />
      </ModalComp>
   );
}

function StrategistComp(): React.ReactNode {
   const state = G.save.state.provinces[G.save.state.playerProvince];
   if (!state) {
      return null;
   }
   const warPowerBonus = getStrategistWarPowerBonus(G.save.state.playerProvince, G.save);
   return (
      <>
         <div className="h1 row g5">
            <BreakdownTooltip
               formatFunc={formatPercentDelta}
               breakdown={warPowerBonus}
               tooltip={(element) => (
                  <>
                     <div className="m10">
                        {$t(
                           L.StrategistWarPowerBonusDesc$1,
                           entriesOf(TKCharacterTier)
                              .map(
                                 ([key, name]) =>
                                    `${name()} (${formatPercentDelta(getTKCharacterTierToPercentage(key))})`,
                              )
                              .join(", "),
                        )}
                     </div>
                     {element}
                  </>
               )}
            >
               <div className="row g5">
                  <div>{$t(L.Strategists)}</div>
                  <div className={cls(warPowerBonus.value > 0 ? "text-green" : "text-dimmed")}>
                     ({$t(L.$1WarPower, formatPercentDelta(warPowerBonus.value))})
                  </div>
               </div>
            </BreakdownTooltip>
            <div className="f1" />
            <CharacterSlotCapacityComp />
         </div>
         <div className="m10" style={Grid2}>
            {getStrategistSlots().map((slot) => {
               return <StrategistSlotComp key={slot} slot={slot} />;
            })}
         </div>
      </>
   );
}

function TargetConscriptionSlider(): React.ReactNode {
   const [preview, setPreview] = useState<number>();
   const currentValue = getProvinceStat("targetConscription", G.save.state.playerProvince, G.save);
   return (
      <Slider
         className="m10"
         value={preview ?? currentValue}
         onChange={setPreview}
         onChangeEnd={(value) => {
            const province = G.save.state.playerProvince;
            const previousValue = getProvinceStat("targetConscription", province, G.save);
            if (value === previousValue) {
               setPreview(undefined);
               return;
            }
            const apply = () => {
               setPreview(undefined);
               if (G.save.state.playerProvince !== province) {
                  return;
               }
               setProvinceTargetConscription(value, province, G.save);
               GameStateUpdated.emit();
            };
            if (
               value < previousValue &&
               value < getProvinceStat("actualConscription", province, G.save) &&
               !hasFlag(G.save.options.flag, GameOptionFlag.SkipConscriptionReductionConfirmation)
            ) {
               let skipConfirmation = false;
               showPanel(ConfirmModal, {
                  title: $t(L.LowerTargetConscription),
                  message: (
                     <>
                        <div className="box red">
                           <div className="row mx10 my5 g5">
                              <div>{$t(L.TargetConscription)}</div>
                              <div className="f1" />
                              <div>{formatPercent(previousValue / 100)}</div>
                              <div className="mi sm text-red">arrow_right_alt</div>
                              <div>{formatPercent(value / 100)}</div>
                           </div>
                           <div className="row mx10 my5 g5">
                              <div>{$t(L.ActualConscription)}</div>
                              <div className="f1" />
                              <div>{formatPercent(getProvinceStat("actualConscription", province, G.save) / 100)}</div>
                              <div className="mi sm text-red">arrow_right_alt</div>
                              <div>{formatPercent(value / 100)}</div>
                           </div>
                        </div>
                        <div className="mt10 text-sm text-dimmed">
                           {html(
                              $t(
                                 L.ConscriptionReductionWarning$1$2$2,
                                 formatPercent(previousValue / 100),
                                 formatPercent(value / 100),
                              ),
                           )}
                        </div>
                        <Checkbox
                           className="mt10"
                           label={$t(L.DontShowThisConfirmationAgain)}
                           defaultChecked={false}
                           onChange={(event) => {
                              skipConfirmation = event.currentTarget.checked;
                           }}
                        />
                     </>
                  ),
                  onCancel: () => setPreview(undefined),
                  confirm: {
                     id: "ArmyModal_LowerTargetConscriptionConfirm",
                     label: $t(L.Confirm),
                     onClick: () => {
                        if (G.save.state.playerProvince === province && skipConfirmation) {
                           G.save.options.flag = setFlag(
                              G.save.options.flag,
                              GameOptionFlag.SkipConscriptionReductionConfirmation,
                           );
                           GameOptionUpdated.emit();
                        }
                        apply();
                        hideModal();
                     },
                  },
               });
               return;
            }
            apply();
         }}
         min={MinConscription}
         max={MaxConscription}
         marks={[
            { value: 5, label: "5%" },
            { value: 10, label: "10%" },
            { value: 15, label: "15%" },
            { value: 20, label: "20%" },
            { value: 25, label: "25%" },
            { value: 30, label: "30%" },
            { value: 35, label: "35%" },
            { value: 40, label: "40%" },
            { value: 45, label: "45%" },
            { value: 50, label: "50%" },
         ]}
      />
   );
}

function ArmyMaintenanceSlider(): React.ReactNode {
   const [preview, setPreview] = useState<number>();
   const currentValue = getProvinceStat("armyMaintenance", G.save.state.playerProvince, G.save);
   return (
      <Slider
         className="m10"
         value={preview ?? currentValue}
         onChange={setPreview}
         onChangeEnd={(value) => {
            const save = G.save;
            const province = save.state.playerProvince;
            const previousValue = getProvinceStat("armyMaintenance", province, save);
            if (value === previousValue) {
               setPreview(undefined);
               return;
            }
            const apply = () => {
               setPreview(undefined);
               if (G.save !== save || G.save.state.playerProvince !== province) {
                  return;
               }
               setProvinceArmyMaintenance(value, province, save);
               GameStateUpdated.emit();
            };
            if (
               value < previousValue &&
               value < getProvinceStat("armyMorale", province, save) &&
               !hasFlag(save.options.flag, GameOptionFlag.SkipArmyMaintenanceReductionConfirmation)
            ) {
               let skipConfirmation = false;
               showPanel(ConfirmModal, {
                  title: $t(L.LowerArmyMaintenance),
                  message: (
                     <>
                        <div className="box red">
                           <div className="row mx10 my5 g5">
                              <div>{$t(L.ArmyMaintenance)}</div>
                              <div className="f1" />
                              <div>{formatPercent(previousValue / 100)}</div>
                              <div className="mi sm text-red">arrow_right_alt</div>
                              <div>{formatPercent(value / 100)}</div>
                           </div>
                           <div className="row mx10 my5 g5">
                              <div>{$t(L.CurrentMorale)}</div>
                              <div className="f1" />
                              <div>{formatPercent(getProvinceStat("armyMorale", province, save) / 100)}</div>
                              <div className="mi sm text-red">arrow_right_alt</div>
                              <div>{formatPercent(value / 100)}</div>
                           </div>
                        </div>
                        <div className="mt10 text-sm text-dimmed">
                           {html(
                              $t(
                                 L.ArmyMaintenanceReductionWarning$1$2$2,
                                 formatPercent(previousValue / 100),
                                 formatPercent(value / 100),
                              ),
                           )}
                        </div>
                        <Checkbox
                           className="mt10"
                           label={$t(L.DontShowThisConfirmationAgain)}
                           defaultChecked={false}
                           onChange={(event) => {
                              skipConfirmation = event.currentTarget.checked;
                           }}
                        />
                     </>
                  ),
                  onCancel: () => setPreview(undefined),
                  confirm: {
                     id: "ArmyModal_LowerArmyMaintenanceConfirm",
                     label: $t(L.Confirm),
                     onClick: () => {
                        if (G.save === save && G.save.state.playerProvince === province && skipConfirmation) {
                           save.options.flag = setFlag(
                              save.options.flag,
                              GameOptionFlag.SkipArmyMaintenanceReductionConfirmation,
                           );
                           GameOptionUpdated.emit();
                        }
                        apply();
                        hideModal();
                     },
                  },
               });
               return;
            }
            apply();
         }}
         min={MinArmyMaintenance}
         max={MaxArmyMaintenance}
         marks={[
            { value: 50, label: "50%" },
            { value: 60, label: "60%" },
            { value: 70, label: "70%" },
            { value: 80, label: "80%" },
            { value: 90, label: "90%" },
            { value: 100, label: "100%" },
         ]}
      />
   );
}

function UpgradeSkillButton({
   skill,
   id,
}: {
   skill: "infantrySkill" | "rangedSkill" | "cavalrySkill";
   id?: string;
}): React.ReactNode {
   return (
      <ActionButton
         id={id}
         action={() => UpgradeGeneralSkillAction(skill, G.save.state.playerProvince, G.save)}
         tooltip={(element) => (
            <>
               <div className="m10">{$t(L.GeneralSkillBasePowerDesc$1, formatPercent(UnitPowerUpgradeBonus))}</div>
               {element}
            </>
         )}
         className="btn"
      >
         <div>{ProvinceStatNames[skill]()}</div>
         <div className="fixed-right text-roman mr10">
            {getProvinceStat(skill, G.save.state.playerProvince, G.save)}
         </div>
      </ActionButton>
   );
}

function GeneralSkillPointTooltip(): React.ReactNode {
   const skillPoints = provinceResourceOf("generalSkillPoint", G.save.state.playerProvince, G.save);
   return (
      <>
         <div className="h2">{getResourceName("generalSkillPoint", G.save.state.scenario)}</div>
         <div className="row m10">
            <div className="f1">{$t(L.AvailableEarned)}</div>
            <div>
               {skillPoints[0] - skillPoints[1]}/{skillPoints[0]}
            </div>
         </div>
         <div className="divider" />
         <div className="m10">{html($t(L.GeneralSkillPointsFromWar))}</div>
         <div className="m10 text-primary">{$t(L.GeneralSkillPointsCarryover)}</div>
      </>
   );
}

function GeneralStatusComp(): React.ReactNode {
   const state = G.save.state.provinces[G.save.state.playerProvince];
   const currentGeneral = getCurrentGeneral(G.save.state.playerProvince, G.save);
   const timeLeft = getTimedActionTimeLeft("RecruitAGeneral", G.save.state.playerProvince, G.save);
   const cooldownLeft = getTimedActionCooldownLeft("GeneralAppointment", G.save.state.playerProvince, G.save);
   return (
      <>
         {currentGeneral === undefined && (
            <FloatingTip
               label={() =>
                  cooldownLeft > 0
                     ? $t(L.AfterDismissalWeMustWait$1BeforeAppointingANewGeneral, durationToString(cooldownLeft))
                     : $t(L.GeneralIsCurrentlyVacantConsiderAppointingAGeneral)
               }
            >
               <div className="row g5 text-yellow">
                  {cooldownLeft > 0 ? (
                     <div>({$t(L.$1Cooldown, durationToString(cooldownLeft))})</div>
                  ) : (
                     <div className="mi sm">warning</div>
                  )}
               </div>
            </FloatingTip>
         )}
         {state && currentGeneral === "Governor" && (
            <FloatingTip label={() => $t(L.OurLeaderIsCurrentlyInCommand)}>
               <div className="ml5 text-dimmed">({getGovernmentTierName(state.tier, G.save.state.scenario)})</div>
            </FloatingTip>
         )}
         {currentGeneral === "Recruit" && (
            <FloatingTip label={() => $t(L.TimeLeftBeforeTheCurrentGeneralRetires)}>
               <div className={cls("ml5", timeLeft < 12 ? "text-yellow" : "text-dimmed")}>
                  ({$t(L.$1Left, durationToString(timeLeft))})
               </div>
            </FloatingTip>
         )}
      </>
   );
}

function StartingGeneralSkillPointsComp(): React.ReactNode {
   const startingGeneralSkillPoints = getStartingGeneralSkillPoint(G.save.state.playerProvince, G.save);
   if (startingGeneralSkillPoints.value <= 0) {
      return null;
   }
   return (
      <>
         <div className="h2">{Modifiers.StartingGeneralSkillPoint.name()}</div>
         <BreakdownComp breakdown={startingGeneralSkillPoints} />
      </>
   );
}
