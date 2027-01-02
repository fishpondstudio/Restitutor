import {
   clamp,
   entriesOf,
   filterInPlace,
   forEach,
   hasFlag,
   keysOf,
   randOne,
   shuffle,
   type Tile,
} from "@project/shared/src/utils/Helper";
import { G, GameFlags, isDev } from "../../utils/Global";
import { AppeaseAction } from "../actions/AppeaseAction";
import { RecruitGeneralAction, UpgradeGeneralSkillAction } from "../actions/ArmyGeneralAction";
import { ConstructBuildingAction } from "../actions/BuildingActions";
import { EstablishRegionalCapitalAction } from "../actions/CapitalActions";
import { ChangeRivalAction } from "../actions/ChangeRivalAction";
import { ConvertCultureAction } from "../actions/ConvertCultureAction";
import { ConvertToChristianityAction } from "../actions/ConvertToChristianityAction";
import { CrackDownAction } from "../actions/CrackDownAction";
import { DeclareWarAction } from "../actions/DeclareWarAction";
import { DenounceAction } from "../actions/DenounceAction";
import { canDoAction, finalizeCondition, type IGameAction, printAction, tryDoAction } from "../actions/GameAction";
import { EnlistCourtSupportAction } from "../actions/ImperialInterventionActions";
import { MakeCoreAction } from "../actions/MakeCoreAction";
import { NegotiateWhitePeaceAction } from "../actions/NegotiateWhitePeaceAction";
import { ResearchTechAction } from "../actions/ResearchTechAction";
import { SetGovernmentFocusAction } from "../actions/SetGovernmentFocusAction";
import { SignPeaceTreatyAction } from "../actions/SignPeaceTreatyAction";
import { LookForLocalSpouseAction } from "../actions/SpouseActions";
import { TradeWithAction } from "../actions/TradeActions";
import { OfferAllianceAction, OfferDefensePactAction, OfferPatronageAction } from "../actions/TreatyActions";
import {
   UpgradeInfrastructureAction,
   UpgradePopulationAction,
   UpgradeProductionAction,
} from "../actions/UpgradeActions";
import { getAdvisorInitialCost, getAdvisorMonthlyCost } from "../definitions/Advisor";
import { type Building, Buildings } from "../definitions/Building";
import type { Culture } from "../definitions/Culture";
import type { IFamily } from "../definitions/Family";
import { Goods } from "../definitions/Goods";
import { type Province, Provinces } from "../definitions/Province";
import type { AIAction, BlackboardResource } from "../definitions/ProvinceAI";
import type { ProvinceResource, ProvinceResourceCosts } from "../definitions/ProvinceResources";
import { DefaultConscription } from "../definitions/ProvinceStats";
import type { Religion } from "../definitions/Religion";
import { SocialClass } from "../definitions/SocialClass";
import { MaxRaidMonths, SpawnedProvinces } from "../definitions/SpawnedProvince";
import { TimedActions } from "../definitions/TimedAction";
import type { TradeOffer } from "../definitions/Trade";
import type { SaveGame } from "../GameState";
import {
   getArmyComposition,
   MaxArmyMaintenance,
   MaxConscription,
   MinArmyMaintenance,
   MinConscription,
   setArmyComposition,
   setProvinceArmyMaintenance,
   setProvinceTargetConscription,
} from "./ArmyLogic";
import { pledgeProvinceConsulVotes } from "./AutomationLogic";
import { getBuildingMaintenanceCost } from "./BuildingLogic";
import { getProvinceTilesCached } from "./CacheLogic";
import { getBestRegionalCapitalTiles, getRegionalCapitalCount } from "./CapitalLogic";
import {
   cancelImproveRelations,
   cancelInfiltration,
   getAttitudeTowards,
   getDiplomats,
   getRelation,
   getRelations,
   improveRelations,
   infiltrate,
   RequestImperialFavorCost,
} from "./DiplomacyLogic";
import { getGameDate } from "./GameDateTime";
import { getToleratedCulture, getToleratedReligion } from "./InternalAffairsLogic";
import { getAvailablePeaceTreatyOptions } from "./PeaceTreatyLogic";
import {
   ensureProductionCapacity,
   getGoodsConsumed,
   getGoodsTraded,
   getProvinceProductionCapacity,
   getProvinceUsedProductionCapacity,
   isProductionSelfSufficient,
   optimizeProduction,
} from "./ProductionLogic";
import {
   getProvinceGoverningCapacity,
   getProvinceGoverningCost,
   getProvinceIncome,
   getProvinceStat,
   getProvincesInRange,
   pledgeProvinceConsulVotesConditions,
} from "./ProvinceLogic";
import { getProvinceResource, hasEnoughProvinceResources, trySpendProvinceResources } from "./ResourceLogic";
import { hasScenarioFlag } from "./ScenarioLogic";
import { getCheapestLockedTech } from "./TechLogic";
import { getBuildingSlot, getProvincesByDistance, getTileUnrest, getTileWar } from "./TileLogic";
import {
   getTimedActionCooldownLeft,
   getTimedActionTimeLeft,
   makeGameAction,
   timedActionConditions,
} from "./TimedActionLogic";
import { assignAICharacters } from "./TKCharacterLogic";
import { getProvinceTradeCapacity, getTradeProfit, priceTradeOffer } from "./TradeLogic";
import { getTreatyCount } from "./TreatyLogic";
import {
   calculateWarLengthForStability,
   getCurrentWars,
   getWarEstimatedTime,
   getWarMonthlyMilitaryPoint,
   getWarParticipants,
   getWarPowerComparison,
   getWarScore,
   getWarTiles,
   type IWar,
} from "./WarLogic";

const AIWarMaxUnrest = 20;
const MaxYear = 800;

export function tickAI(save: SaveGame): void {
   if (hasFlag(G.flags, GameFlags.Sandbox) && getGameDate(save.state.tick, save).getFullYear() >= MaxYear) {
      G.speed = 0;
      return;
   }
   forEach(save.state.provinces, (province, state) => {
      if (!hasFlag(G.flags, GameFlags.Sandbox) && province === save.state.playerProvince) {
         return;
      }
      doRegionalCapital(province, save);
      const tilesSorted = getProvinceTilesCached(province, save)
         .flatMap((tile) => {
            const tileData = save.state.tiles.get(tile);
            return tileData ? [[tile, tileData] as const] : [];
         })
         .sort(([tileA, tileDataA], [tileB, tileDataB]) => {
            return tileDataA.upgradeCount - tileDataB.upgradeCount;
         });

      let remainingCapacity =
         getProvinceGoverningCapacity(province, save).value - getProvinceGoverningCost(province, save).value;

      ////////// Administrative //////////
      const administrativeActions = new Set<AIAction>([]);
      if (remainingCapacity > 0) {
         administrativeActions.add("Upgrade");
      }
      const administrativeTech = getCheapestLockedTech("administrative", province, save);
      if (administrativeTech) {
         administrativeActions.add("Research");
      } else {
         administrativeActions.delete("Research");
      }
      for (const [tile, tileData] of tilesSorted) {
         if (!hasEnoughProvinceResources({ dominionPoint: 1 }, province, save)) {
            break;
         }
         if (tileData.province === province && !tileData.coreProvinces.has(province)) {
            const action = MakeCoreAction(tile, province, save);
            if (action.cost && !hasEnoughProvinceResources(action.cost, province, save)) {
               administrativeActions.clear();
            }
            if (tryDoAIHeadlessAction(action, "MakeCore", province, save)) {
               break;
            }
         }
      }
      const administrative = getPreferredActionForResource(
         "administrative",
         administrativeActions,
         state.blackboard.resources,
      );
      switch (administrative) {
         case "Research":
            if (administrativeTech) {
               tryDoAIHeadlessAction(
                  ResearchTechAction(administrativeTech, province, save),
                  "Research",
                  province,
                  save,
               );
            }
            break;
         case "Upgrade":
            for (const [tile, tileData] of tilesSorted) {
               if (remainingCapacity <= 1) {
                  break;
               }
               if (
                  tileData.infrastructure > Math.min(tileData.infrastructure, tileData.production, tileData.population)
               ) {
                  continue;
               }
               if (
                  tryDoAIHeadlessAction(UpgradeInfrastructureAction(tile, province, save), "Upgrade", province, save)
               ) {
                  --remainingCapacity;
               }
            }
            break;
      }

      ////////// Diplomatic //////////
      const diplomaticActions = new Set<AIAction>([]);
      if (remainingCapacity > 0) {
         diplomaticActions.add("Upgrade");
      }
      const diplomaticTech = getCheapestLockedTech("diplomatic", province, save);
      if (diplomaticTech) {
         diplomaticActions.add("Research");
      } else {
         diplomaticActions.delete("Research");
      }
      switch (getPreferredActionForResource("diplomatic", diplomaticActions, state.blackboard.resources)) {
         case "Research":
            if (diplomaticTech) {
               tryDoAIHeadlessAction(ResearchTechAction(diplomaticTech, province, save), "Research", province, save);
            }
            break;
         case "Upgrade":
            for (const [tile, tileData] of tilesSorted) {
               if (remainingCapacity <= 1) {
                  break;
               }
               if (tileData.production > Math.min(tileData.infrastructure, tileData.production, tileData.population)) {
                  continue;
               }
               if (tryDoAIHeadlessAction(UpgradeProductionAction(tile, province, save), "Upgrade", province, save)) {
                  --remainingCapacity;
               }
            }
            break;
      }

      ////////// Military //////////
      const militaryActions = new Set<AIAction>([]);
      if (remainingCapacity > 0) {
         militaryActions.add("Upgrade");
      }
      const militaryTech = getCheapestLockedTech("military", province, save);
      if (militaryTech) {
         militaryActions.add("Research");
      } else {
         militaryActions.delete("Research");
      }
      const warMilitaryPointCost = getCurrentWars(province, save)
         .filter((war) => war.attacker === province)
         .reduce((acc, war) => acc + getWarMonthlyMilitaryPoint(war), 0);
      if (!hasEnoughProvinceResources({ military: warMilitaryPointCost }, province, save)) {
         militaryActions.clear();
      }
      for (const [tile, tileData] of tilesSorted) {
         if (tileData.rebellion >= 10) {
            const action = CrackDownAction(tile, province, save);
            if (action.cost && !hasEnoughProvinceResources(action.cost, province, save)) {
               militaryActions.clear();
            }
            tryDoAIHeadlessAction(action, "CrackDown", province, save);
         } else if (tileData.rebellion >= 5) {
            const action = AppeaseAction(tile, province, save);
            if (action.cost && !hasEnoughProvinceResources(action.cost, province, save)) {
               administrativeActions.clear();
               diplomaticActions.clear();
            }
            tryDoAIHeadlessAction(action, "Appease", province, save);
         }
      }
      switch (getPreferredActionForResource("military", militaryActions, state.blackboard.resources)) {
         case "Research":
            if (militaryTech) {
               tryDoAIHeadlessAction(ResearchTechAction(militaryTech, province, save), "Research", province, save);
            }
            break;
         case "Upgrade":
            for (const [tile, tileData] of tilesSorted) {
               if (getTileUnrest(tile, save).value > -3) {
                  continue;
               }
               if (remainingCapacity <= 1) {
                  break;
               }
               if (tileData.population > Math.min(tileData.infrastructure, tileData.production, tileData.population)) {
                  continue;
               }
               if (tryDoAIHeadlessAction(UpgradePopulationAction(tile, province, save), "Upgrade", province, save)) {
                  --remainingCapacity;
               }
            }
            break;
      }

      if (state.loans.length > 0) {
         setProvinceTargetConscription(MinConscription, province, save);
         setProvinceArmyMaintenance(MinArmyMaintenance, province, save);
         filterInPlace(state.loans, (loan) => {
            if (trySpendProvinceResources({ gold: loan.principal + loan.interest }, province, save)) {
               return false;
            }
            return true;
         });
      }

      if (state.loans.length <= 0) {
         if (getCurrentWars(province, save).length <= 0) {
            const averageUnrest = getAverageUnrest(province, save);
            const maxTargetConscription = clamp(
               Math.floor(getProvinceStat("actualConscription", province, save) - averageUnrest),
               MinConscription,
               MaxConscription,
            );
            const targetConscription = clamp(
               DefaultConscription + getProvinceStat("defendCount", province, save) * 2,
               MinConscription,
               maxTargetConscription,
            );
            setProvinceTargetConscription(targetConscription, province, save);
            setProvinceArmyMaintenance(MaxArmyMaintenance, province, save);
         }
         constructBuildings(province, save);
         tryDoAIHeadlessAction(RecruitGeneralAction(province, save), "RecruitGeneral", province, save);
      }
      const toleratedCultureSlots = getToleratedCulture(province, save).value;
      const toleratedReligionSlots = getToleratedReligion(province, save).value;
      while (state.toleratedCultures.size < toleratedCultureSlots) {
         const culture = getCultureToTolerate(province, save);
         if (!culture) {
            break;
         }
         state.toleratedCultures.add(culture);
      }
      while (state.toleratedReligions.size < toleratedReligionSlots) {
         const religion = getReligionToTolerate(province, save);
         if (!religion) {
            break;
         }
         state.toleratedReligions.add(religion);
      }
      if (hasScenarioFlag("TKCharacter", save)) {
         assignAICharacters(province, save);
      } else {
         selectAdvisor(province, save);
      }
      doProduction(province, save);
      doTrade(province, save);
      doPolitics(province, save);
      doDenounce(province, save);
      doFocus(province, save);
      doDiplomacy(province, save);
      doArmyComposition(province, save);
      doGeneralUpgrade(province, save);
      lookForSpouse(state.governor, province, save);
      if (getTimedActionTimeLeft("BarbarianInvasions", province, save) > 0) {
         doRaid(province, save);
      } else {
         doWar(province, save);
      }
      if (hasScenarioFlag("Christianity", save)) {
         doReligion(province, save);
      }
      tryDoAIHeadlessAction(
         makeGameAction("AppointPontiff", province, save),
         "AppointPontiffEnvoyArmyStaff",
         province,
         save,
      );
      tryDoAIHeadlessAction(
         makeGameAction("AppointEnvoy", province, save),
         "AppointPontiffEnvoyArmyStaff",
         province,
         save,
      );
      tryDoAIHeadlessAction(
         makeGameAction("AppointArmyStaff", province, save),
         "AppointPontiffEnvoyArmyStaff",
         province,
         save,
      );
      if (hasEnoughProvinceResources({ dominionPoint: 1 }, province, save)) {
         for (const [tile, tileData] of tilesSorted) {
            if (tileData.coreProvinces.has(province) && tileData.culture !== state.culture) {
               if (
                  tryDoAIHeadlessAction(ConvertCultureAction(tile, province, save), "ConvertCulture", province, save)
               ) {
                  break;
               }
            }
         }
      }
   });
}

function doReligion(province: Province, save: SaveGame) {
   const state = save.state.provinces[province];
   if (!state) {
      return;
   }
   if (state.religion === "Islam") {
      return;
   }
   tryDoAIHeadlessAction(ConvertToChristianityAction(province, save), "ConvertToChristianity", province, save);
}

function doRegionalCapital(province: Province, save: SaveGame): void {
   const state = save.state.provinces[province];
   if (
      !state ||
      state.regionalCapitals.size >= getRegionalCapitalCount(province, save) ||
      getTimedActionCooldownLeft("EstablishRegionalCapital", province, save) > 0 ||
      !hasEnoughProvinceResources({ mandate: 1 }, province, save)
   ) {
      return;
   }
   const tile = getBestRegionalCapitalTiles(province, save);
   if (tile !== undefined) {
      tryDoAIHeadlessAction(
         EstablishRegionalCapitalAction(tile, province, save),
         "EstablishRegionalCapital",
         province,
         save,
      );
   }
}

function getCultureToTolerate(province: Province, save: SaveGame): Culture | undefined {
   const state = save.state.provinces[province];
   if (!state) {
      return undefined;
   }
   const counts = new Map<Culture, number>();
   let mostCommon: Culture | undefined;
   let highestCount = 0;
   for (const tileData of save.state.tiles.values()) {
      if (
         tileData.province !== province ||
         tileData.culture === state.culture ||
         state.toleratedCultures.has(tileData.culture)
      ) {
         continue;
      }
      const count = (counts.get(tileData.culture) ?? 0) + 1;
      counts.set(tileData.culture, count);
      if (count > highestCount) {
         highestCount = count;
         mostCommon = tileData.culture;
      }
   }
   return mostCommon;
}

function getReligionToTolerate(province: Province, save: SaveGame): Religion | undefined {
   const state = save.state.provinces[province];
   if (!state) {
      return undefined;
   }
   const counts = new Map<Religion, number>();
   let mostCommon: Religion | undefined;
   let highestCount = 0;
   for (const tileData of save.state.tiles.values()) {
      if (
         tileData.province !== province ||
         tileData.religion === state.religion ||
         state.toleratedReligions.has(tileData.religion)
      ) {
         continue;
      }
      const count = (counts.get(tileData.religion) ?? 0) + 1;
      counts.set(tileData.religion, count);
      if (count > highestCount) {
         highestCount = count;
         mostCommon = tileData.religion;
      }
   }
   return mostCommon;
}

function doArmyComposition(province: Province, save: SaveGame): void {
   const state = save.state.provinces[province];
   if (!state) {
      return;
   }
   if (getTimedActionCooldownLeft("AdjustArmyComposition", province, save) > 0) {
      return;
   }
   const { infantry, ranged, cavalry } = getArmyComposition(province, save);
   const reduce = state.loans.length > 0 || getProvinceIncome(province, save).income <= 0;
   const defendCount = getProvinceStat("defendCount", province, save);
   const increase = Math.round(Math.min(1, infantry / 2));
   setArmyComposition(
      reduce ? Math.max(0, ranged - 1) : clamp(ranged + increase, 0, defendCount * 2),
      reduce ? Math.max(0, cavalry - 1) : clamp(cavalry + increase, 0, defendCount),
      province,
      save,
   );
}

function doGeneralUpgrade(province: Province, save: SaveGame): void {
   for (const skill of ["infantrySkill", "rangedSkill", "cavalrySkill"] as const) {
      tryDoAIHeadlessAction(UpgradeGeneralSkillAction(skill, province, save), "UpgradeGeneralSkill", province, save);
   }
}

function doDenounce(province: Province, save: SaveGame): void {
   const state = save.state.provinces[province];
   if (!state) {
      return;
   }
   if (!finalizeCondition([...timedActionConditions({ action: "Denounce" }, province, save)]).value) {
      return;
   }
   const result = findWarGoal(province, save);
   if (!result) {
      return;
   }
   const targetProvince = save.state.tiles.get(result.tile)?.province;
   if (!targetProvince) {
      return;
   }
   tryDoAIHeadlessAction(DenounceAction(province, targetProvince, save), "Denounce", province, save);
}

function doFocus(province: Province, save: SaveGame): void {
   const governor = save.state.provinces[province]?.governor.male;
   if (!governor) {
      return;
   }
   const skills = ["administrative", "diplomatic", "military"] as const;
   const focus = skills.reduce((lowest, skill) => (governor[skill] < governor[lowest] ? skill : lowest));
   tryDoAIHeadlessAction(SetGovernmentFocusAction(focus, province, save), "SetGovernmentFocus", province, save);
}

function doProduction(province: Province, save: SaveGame): void {
   ensureProductionCapacity(province, save);
   if (
      getProvinceUsedProductionCapacity(province, save) < getProvinceProductionCapacity(province, save).value ||
      !isProductionSelfSufficient(province, save)
   ) {
      optimizeProduction(province, save);
   }
}

function doTrade(province: Province, save: SaveGame): void {
   if (getTimedActionCooldownLeft("TradeGoods", province, save) > 0) {
      return;
   }
   const state = save.state.provinces[province];
   if (!state) {
      return;
   }
   const goodsTaxRate = getProvinceStat("goodsTaxRate", province, save) / 100;
   const duration = TimedActions.TradeGoods.duration;
   const flows = new Map<Goods, { production: number; consumed: number; traded: number; storage: number }>();
   forEach(Goods, (goods) => {
      flows.set(goods, {
         production: state.production[goods].capacity * (1 - goodsTaxRate),
         consumed: getGoodsConsumed(goods, province, save),
         traded: getGoodsTraded(goods, province, save),
         storage: getProvinceResource(goods, province, save),
      });
   });
   // Trades settle before production each month, so only `duration - 1` production rounds supply the trade
   const getTotalOverDuration = (flow: { consumed: number; traded: number; storage: number }, production: number) =>
      flow.storage + (duration - 1) * (production - flow.consumed) + duration * flow.traded;
   const supply = new Map<Goods, number>();
   flows.forEach((flow, goods) => {
      const canProduce = keysOf(Goods[goods].input).every((input) => {
         const inputFlow = flows.get(input);
         return !inputFlow || getTotalOverDuration(inputFlow, inputFlow.production) >= 0;
      });
      supply.set(goods, getTotalOverDuration(flow, canProduce ? flow.production : 0) / duration);
   });
   let maxTradeCapacity: number | undefined;
   const candidates: { otherProvince: Province; offer: TradeOffer }[] = [];
   for (const [otherProvince, otherState] of entriesOf(save.state.provinces)) {
      if (otherProvince === province) {
         continue;
      }
      let tradeProfit: number | undefined;
      for (const offer of otherState.tradeOffers) {
         if (offer.theyOffer !== "gold") {
            continue;
         }
         const tradeCapacity = Math.floor((supply.get(offer.weOffer) ?? 0) / offer.weOfferAmount);
         if (tradeCapacity < 1) {
            continue;
         }
         maxTradeCapacity ??= Math.max(1, Math.floor(getProvinceTradeCapacity(province, save).value));
         tradeProfit ??= getTradeProfit(province, otherProvince, save).value;
         candidates.push({
            otherProvince,
            offer: priceTradeOffer(offer, Math.min(tradeCapacity, maxTradeCapacity), tradeProfit),
         });
      }
   }
   candidates.sort((a, b) => b.offer.theyOfferAmount - a.offer.theyOfferAmount);
   for (const { otherProvince, offer } of candidates) {
      if (tryDoAIHeadlessAction(TradeWithAction(province, otherProvince, offer, save), "TradeGoods", province, save)) {
         return;
      }
   }
}

function isRaidExpired(war: IWar): boolean {
   return war.casusBelli === "BarbarianRaid" && war.log.length >= MaxRaidMonths;
}

function doRaid(province: Province, save: SaveGame): void {
   for (const currentWar of save.state.wars.filter((war) => war.attacker === province)) {
      if (currentWar.actualWarScore >= currentWar.requiredWarScore) {
         logAI(`${province} ends raid on ${currentWar.defender} after victory`);
         const option = randOne(getAvailablePeaceTreatyOptions(currentWar, save));
         tryDoAIHeadlessAction(
            SignPeaceTreatyAction(currentWar, province, option, save),
            "SignPeaceTreaty",
            province,
            save,
         );
         continue;
      }
      if (isRaidExpired(currentWar)) {
         logAI(`${province} ends raid on ${currentWar.defender} due to timeout`);
         tryDoAIHeadlessAction(
            NegotiateWhitePeaceAction(currentWar, province, save),
            "NegotiateWhitePeace",
            province,
            save,
         );
      }
   }
   if (save.state.wars.filter((war) => war.attacker === province).length > 0) {
      return;
   }
   const candidates = keysOf(save.state.provinces).filter((p) => p !== province && !(p in SpawnedProvinces));
   shuffle(candidates);
   for (const candidate of candidates) {
      if (getAttitudeTowards(province, candidate, save).value > 0) {
         continue;
      }
      if (save.state.wars.find((war) => war.defender === candidate && war.casusBelli === "BarbarianRaid")) {
         continue;
      }
      const candidateState = save.state.provinces[candidate];
      if (!candidateState) {
         continue;
      }
      const tiles = Array.from(save.state.tiles.entries())
         .filter(
            ([t, tileData]) => tileData.province === candidate && candidateState.capital !== t && !getTileWar(t, save),
         )
         .sort(([_tileA, tileDataA], [_tileB, tileDataB]) => {
            const totalUpgradeA = tileDataA.infrastructure + tileDataA.production + tileDataA.population;
            const totalUpgradeB = tileDataB.infrastructure + tileDataB.production + tileDataB.population;
            return totalUpgradeA - totalUpgradeB;
         });
      if (tiles.length === 0) {
         continue;
      }
      const [tile, tileData] = tiles[0];
      const relation = getRelation(province, tileData.province, save);
      if (relation) {
         relation.casusBelli.set("BarbarianRaid", {
            monthsLeft: MaxRaidMonths,
         });
      }
      const { coAttackers, coDefenders } = getWarParticipants(province, tileData.province, save);
      const action = DeclareWarAction(
         province,
         coAttackers,
         tileData.province,
         coDefenders,
         new Set([tile]),
         "BarbarianRaid",
         save,
      );
      if (tryDoAIHeadlessAction(action, "DeclareWar", province, save)) {
         logAI(`${province} starts a raid on ${tileData.province}\n${printAction(action, province, save)}`);
         return;
      }
   }
}

function doWar(province: Province, save: SaveGame): void {
   for (const currentWar of getCurrentWars(province, save)) {
      if (currentWar.attacker !== province) {
         continue;
      }
      if (currentWar.actualWarScore >= currentWar.requiredWarScore) {
         logAI(`${province} signs peace treaty with ${currentWar.defender}`);
         const option = randOne(getAvailablePeaceTreatyOptions(currentWar, save));
         tryDoAIHeadlessAction(
            SignPeaceTreatyAction(currentWar, province, option, save),
            "SignPeaceTreaty",
            province,
            save,
         );
         continue;
      }
      // A raid can outlast `BarbarianInvasions`, after which it is handled here instead of in `doRaid`
      if (isRaidExpired(currentWar)) {
         logAI(`${province} ends raid on ${currentWar.defender} due to timeout`);
         tryDoAIHeadlessAction(
            NegotiateWhitePeaceAction(currentWar, province, save),
            "NegotiateWhitePeace",
            province,
            save,
         );
         continue;
      }
      if (getAverageUnrest(province, save) > AIWarMaxUnrest) {
         logAI(`${province} negotiates white peace with ${currentWar.defender} due to unrest`);
         tryDoAIHeadlessAction(
            NegotiateWhitePeaceAction(currentWar, province, save),
            "NegotiateWhitePeace",
            province,
            save,
         );
         continue;
      }
      if (
         getWarPowerComparison(
            currentWar.attacker,
            currentWar.coAttackers,
            currentWar.defender,
            currentWar.coDefenders,
            save,
         ).successChance <= 0.5
      ) {
         const action = NegotiateWhitePeaceAction(currentWar, province, save);
         logAI(`${province} negotiates white peace with ${currentWar.defender} due to low success chance`);
         tryDoAIHeadlessAction(action, "NegotiateWhitePeace", province, save);
      }
   }

   if (getCurrentWars(province, save).length > 0) {
      return;
   }

   const aiWar = G.params.get("aiWar");
   const aiDecareWarChance = aiWar ? Number.parseFloat(aiWar) : 0.2;

   if (Math.random() > aiDecareWarChance || save.state.month % 12 !== Provinces.indexOf(province) % 12) {
      return;
   }

   const warGoal = findWarGoal(province, save);
   if (!warGoal) {
      return;
   }
   const { tile, estimatedMonth } = warGoal;
   const tileData = save.state.tiles.get(tile);
   const maxWarMonths = getMaxWarMonths(province, save);
   if (estimatedMonth > maxWarMonths) {
      if (tileData) {
         logAI(
            `${province} skips declaring war on ${tileData.province} because it takes too long (${estimatedMonth} > ${maxWarMonths})`,
         );
      }
      return;
   }
   if (tileData) {
      // This is necessary because declaring war validates casus belli.
      const relation = getRelation(province, tileData.province, save);
      if (relation) {
         relation.casusBelli.set("ConquestMission", {
            monthsLeft: 12,
         });
      }
      const { coAttackers, coDefenders } = getWarParticipants(province, tileData.province, save);
      const action = DeclareWarAction(
         province,
         coAttackers,
         tileData.province,
         coDefenders,
         new Set([tile]),
         "ConquestMission",
         save,
      );
      logAI(`${province} declares war on ${tileData.province}\n${printAction(action, province, save)}`);
      tryDoAIHeadlessAction(action, "DeclareWar", province, save);
   }
}

function getDesiredTreatyCount(province: Province, save: SaveGame): number {
   return clamp(getProvinceStat("defendCount", province, save), 1, getDiplomats(province, save).value);
}

function doPolitics(province: Province, save: SaveGame): void {
   const senate = hasScenarioFlag("Senate", save);
   const court = hasScenarioFlag("ImperialCourt", save);
   if (!senate && !court) {
      return;
   }
   if (senate && finalizeCondition(pledgeProvinceConsulVotesConditions(province, save)).value) {
      pledgeProvinceConsulVotes(province, save);
   }
   if (court && getTimedActionCooldownLeft("EnlistCourtSupport", province, save) === 0) {
      for (const [contact, relation] of getRelations(province, save) ?? []) {
         if (
            relation.infiltrate.value >= RequestImperialFavorCost &&
            tryDoAIHeadlessAction(
               EnlistCourtSupportAction(province, contact, save),
               "EnlistCourtSupport",
               province,
               save,
            )
         ) {
            break;
         }
      }
   }
   if (getProvinceResource("consulPoint", province, save) > 0) {
      tryDoAIHeadlessAction(makeGameAction("RequestFunding", province, save), "RequestFunding", province, save);
   }
}

function doDiplomacy(province: Province, save: SaveGame): void {
   if (save.state.month % 12 !== Provinces.indexOf(province) % 12) {
      return;
   }
   const state = save.state.provinces[province];
   if (!state) {
      return;
   }
   const sortedProvinces = getProvincesByDistance(state.capital, save).filter((p) => p !== province);
   const part1 = sortedProvinces.slice(0, 5);
   const part2 = sortedProvinces.slice(5, 10);
   const part3 = sortedProvinces.slice(10);
   const candidates = [...shuffle(part1), ...shuffle(part2), ...shuffle(part3)];
   doTreaties(province, candidates, save);
   getRelations(province, save)?.forEach((relation, otherProvince) => {
      if (relation.treaty) {
         improveRelations(province, otherProvince, save);
         infiltrate(province, otherProvince, save);
         // If we already have a treaty, we will try to upgrade it to higher levels, but not with the player!
         if (!hasFlag(G.flags, GameFlags.Sandbox) && otherProvince === save.state.playerProvince) {
            return;
         }
         if (
            tryDoAIHeadlessAction(OfferPatronageAction(province, otherProvince, save), "OfferTreaty", province, save)
         ) {
            return;
         }
         if (tryDoAIHeadlessAction(OfferAllianceAction(province, otherProvince, save), "OfferTreaty", province, save)) {
            return;
         }
      } else {
         cancelImproveRelations(province, otherProvince, save);
         cancelInfiltration(province, otherProvince, save);
      }
   });
   const newRivals = candidates
      .filter((candidate) => getRelation(province, candidate, save)?.treaty === undefined)
      .slice(0, 2);
   for (let i = 0; i < state.rivals.length; i++) {
      const selected = newRivals[i];
      if (!selected || state.rivals[i] === selected) {
         continue;
      }
      tryDoAIHeadlessAction(ChangeRivalAction(province, i, selected, save), "ChangeRival", province, save);
   }
}

function doTreaties(province: Province, candidates: Province[], save: SaveGame): void {
   const desiredTreatyCount = getDesiredTreatyCount(province, save);
   const ourState = save.state.provinces[province];
   if (!ourState) {
      return;
   }
   for (const candidate of candidates) {
      // Conditions for treaty initiator
      const theirState = save.state.provinces[candidate];
      if (!theirState) {
         continue;
      }
      if (!hasFlag(G.flags, GameFlags.Sandbox) && province === save.state.playerProvince) {
         break;
      }
      if (!ourState.unlockedTech.has("B2")) {
         break;
      }
      if (getTimedActionTimeLeft("TreatySabotaged", province, save) > 0) {
         break;
      }
      if (getTimedActionCooldownLeft("DiplomaticTreaty", province, save) > 0) {
         break;
      }
      if (getTreatyCount(province, save) >= desiredTreatyCount) {
         break;
      }
      // Conditions for treaty recipient
      if (!hasFlag(G.flags, GameFlags.Sandbox) && candidate === save.state.playerProvince) {
         continue;
      }
      if (theirState.rivals.includes(province)) {
         continue;
      }
      if (ourState.rivals.includes(candidate)) {
         continue;
      }
      if (getTimedActionTimeLeft("TreatySabotaged", candidate, save) > 0) {
         continue;
      }
      if (getTimedActionCooldownLeft("DiplomaticTreaty", candidate, save) > 0) {
         continue;
      }
      if (getTreatyCount(candidate, save) >= getDesiredTreatyCount(candidate, save)) {
         continue;
      }
      if (tryDoAIHeadlessAction(OfferAllianceAction(province, candidate, save), "OfferTreaty", province, save)) {
         continue;
      }
      if (tryDoAIHeadlessAction(OfferDefensePactAction(province, candidate, save), "OfferTreaty", province, save)) {
      }
   }
}

const PreferredBuildings = new Set<Building>(["TownSquare", "Forum"]);
function getBuildingOrder(): Building[] {
   return keysOf(Buildings).sort((a, b) => {
      if (PreferredBuildings.has(a)) {
         return -1;
      }
      if (PreferredBuildings.has(b)) {
         return 1;
      }
      return Buildings[a].construction - Buildings[b].construction;
   });
}

function constructBuildings(province: Province, save: SaveGame): void {
   const buildingOrders = getBuildingOrder();
   const tiles = getProvinceTilesCached(province, save).sort((tileA, tileB) => {
      return (save.state.tiles.get(tileA)?.buildings.size ?? 0) - (save.state.tiles.get(tileB)?.buildings.size ?? 0);
   });
   let budget = getProvinceIncome(province, save).income;
   if (budget < 0) {
      return;
   }
   for (const tile of tiles) {
      const tileData = save.state.tiles.get(tile);
      if (!tileData) {
         continue;
      }
      if (tileData.buildings.size >= getBuildingSlot(tile, save).value) {
         continue;
      }

      for (const building of buildingOrders) {
         if (tileData.buildings.has(building)) {
            continue;
         }
         const maintenance = getBuildingMaintenanceCost(building, tile, province, save).value;
         if (budget < maintenance) {
            continue;
         }
         const action = ConstructBuildingAction(building, tile, province, save);
         if (action.cost && !hasEnoughProvinceResources(action.cost, province, save)) {
            return;
         }
         if (tryDoAIHeadlessAction(action, "Construct", province, save)) {
            budget -= maintenance;
         }
      }
   }
}

function selectAdvisor(province: Province, save: SaveGame): void {
   const state = save.state.provinces[province];
   if (!state) {
      return;
   }
   let income = getProvinceIncome(province, save).income;
   for (let i = 1; i <= 3; i++) {
      const cost = getAdvisorMonthlyCost(i, province, save).value;
      for (const [type, data] of entriesOf(state.advisors)) {
         if (income < 0 || state.loans.length > 0) {
            data.selected = null;
            continue;
         }
         if (income < cost) {
            continue;
         }
         if (data.selected && data.selected.level >= i) {
            continue;
         }
         if (trySpendProvinceResources({ gold: getAdvisorInitialCost(i, province, save).value }, province, save)) {
            income -= cost;
            data.selected = data.candidates[i - 1];
         }
      }
   }
}

function tryDoAIHeadlessAction(action: IGameAction, aiAction: AIAction, province: Province, save: SaveGame): boolean {
   if (tryDoAction(action, { headless: true }, province, save)) {
      if (action.cost) {
         const state = save.state.provinces[province];
         if (state) {
            tabulateCost(action.cost, aiAction, state.blackboard.resources);
         }
      }
      return true;
   }
   return false;
}

function tabulateCost(cost: ProvinceResourceCosts, action: AIAction, resources: BlackboardResource): void {
   forEach(cost, (resource, value) => {
      if (!resources[resource]) {
         resources[resource] = {};
      }
      if (!resources[resource][action]) {
         resources[resource][action] = 0;
      }
      resources[resource][action] += value;
   });
}

function getPreferredActionForResource(
   resource: ProvinceResource,
   candidates: Set<AIAction>,
   resources: BlackboardResource,
): AIAction | undefined {
   const actions = resources[resource];
   let preferred = candidates.values().next().value;
   if (!actions || !preferred) {
      return preferred;
   }
   for (const candidate of candidates) {
      if ((actions[candidate] ?? 0) < (actions[preferred] ?? 0)) {
         preferred = candidate;
      }
   }
   return preferred;
}

function lookForSpouse(family: IFamily, province: Province, save: SaveGame): void {
   // AI should until the age of 15 to look for spouse. Otherwise the player will never have
   // a chance to offer marriage to other provinces since all their children will be married immediately.
   if (
      (family.male && family.male.age > 15 && !family.female) ||
      (family.female && family.female.age > 15 && !family.male)
   ) {
      tryDoAIHeadlessAction(
         LookForLocalSpouseAction(randOne(keysOf(SocialClass)), family, province, save),
         "LookForSpouse",
         province,
         save,
      );
   }
   family.children.forEach((child) => {
      lookForSpouse(child, province, save);
   });
}

function findWarGoal(province: Province, save: SaveGame): { tile: Tile; estimatedMonth: number } | undefined {
   let neighbors = getProvincesInRange(1, province, save);
   if (neighbors.size <= 0) {
      neighbors = getProvincesInRange(2, province, save);
   }
   let bestTile: Tile | undefined;
   let bestEstimatedTime = Number.POSITIVE_INFINITY;
   const warTiles = getWarTiles(save);
   for (const [otherProvince, otherTiles] of neighbors) {
      // NPC should not attack the player until they have declared their 2nd war!
      if (
         !hasFlag(G.flags, GameFlags.Sandbox) &&
         otherProvince === save.state.playerProvince &&
         getProvinceStat("attackCount", save.state.playerProvince, save) <= 1
      ) {
         continue;
      }
      const { coAttackers, coDefenders } = getWarParticipants(province, otherProvince, save);
      const relation = getRelation(province, otherProvince, save);
      if (!relation) {
         continue;
      }
      if (getAttitudeTowards(province, otherProvince, save).value > 0) {
         continue;
      }
      if (!relation.casusBelli.has("ConquestMission")) {
         relation.casusBelli.set("ConquestMission", { monthsLeft: 0 });
      }
      const filteredTiles = otherTiles.filter((tile) => !warTiles.has(tile));
      const action = DeclareWarAction(
         province,
         coAttackers,
         otherProvince,
         coDefenders,
         new Set(filteredTiles),
         "ConquestMission",
         save,
      );
      if (!canDoAction(action, province, save)) {
         continue;
      }
      const successChance = getWarPowerComparison(
         province,
         coAttackers,
         otherProvince,
         coDefenders,
         save,
      ).successChance;
      if (successChance <= 0.5) {
         continue;
      }
      for (const otherTile of shuffle(filteredTiles)) {
         if (warTiles.has(otherTile)) {
            continue;
         }
         const warScore = getWarScore(province, otherProvince, new Set([otherTile]), "ConquestMission", save).value;
         const estimatedTime = getWarEstimatedTime(warScore, successChance, save);
         if (estimatedTime < bestEstimatedTime) {
            bestEstimatedTime = estimatedTime;
            bestTile = otherTile;
         }
      }
   }
   if (bestTile) {
      return { tile: bestTile, estimatedMonth: bestEstimatedTime };
   }
   return undefined;
}

function getAverageUnrest(province: Province, save: SaveGame): number {
   let unrest = 0;
   let count = 0;
   for (const [tile, tileData] of save.state.tiles) {
      if (tileData.province === province) {
         unrest += getTileUnrest(tile, save).value;
         ++count;
      }
   }
   return unrest / count;
}

function getMaxWarMonths(province: Province, save: SaveGame): number {
   const averageUnrest = getAverageUnrest(province, save);
   return clamp(
      calculateWarLengthForStability(AIWarMaxUnrest - averageUnrest, "ConquestMission"),
      0,
      Number.POSITIVE_INFINITY,
   );
}

function logAI(message?: any, ...optionalParams: any[]): void {
   if (!isDev()) {
      return;
   }
   console.log(message, ...optionalParams);
}
