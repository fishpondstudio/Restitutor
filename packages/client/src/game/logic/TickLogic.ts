import { clamp, forEach, formatDelta, hasFlag, mapSafeAdd, range, setFlag } from "@project/shared/src/utils/Helper";
import { Fonts } from "../../Fonts";
import { WorldScene } from "../../scenes/WorldScene";
import { ChronicleModal } from "../../ui/ChronicleModal";
import { showPanel } from "../../ui/common/ShowPanel";
import { GreatWorkCompletedModal } from "../../ui/GreatWorkCompletedModal";
import { playSound } from "../../ui/Sound";
import { WarWonModal } from "../../ui/WarWonModal";
import { G, GameFlags } from "../../utils/Global";
import { GreatWork } from "../definitions/GreatWork";
import type { Province } from "../definitions/Province";
import { hasProvinceUpgrade } from "../definitions/ProvinceUpgrades";
import { GameStateUpdated, GameTimeUpdated } from "../Events";
import { showGameEventModal } from "../events/GameEventLogic";
import type { SaveGame } from "../GameState";
import { fixRelations } from "./DiplomacyLogic";
import { getGameDate, monthToDate, tickToMonth, tickToYear } from "./GameDateTime";
import { getScenarioGreatWorks } from "./GreatWorkLogic";
import { tickCourtController } from "./ImperialCourtLogic";
import { getChristianityYearly, getIslamInfluenceYearly } from "./InternalAffairsLogic";
import { getMapForegroundColor } from "./MapColor";
import { formatPersonName } from "./NameLogic";
import {
   ConsulCandidatesCount,
   ConsulElectionMonths,
   clearProvincePrestigeRankingCache,
   getProvinceStat,
   setProvinceStat,
} from "./ProvinceLogic";
import {
   addProvinceResource,
   getDominionPointsYearly,
   resetProvinceResource,
   trySpendProvinceResources,
} from "./ResourceLogic";
import { getNameGenerator, hasScenarioFlag } from "./ScenarioLogic";
import { addSocialClassInfluence, SocialClassInfluenceYearly } from "./SocialClassLogic";
import { tickAI } from "./TickAI";
import { tickProvince } from "./TickProvince";
import { getTimedActionTimeLeft } from "./TimedActionLogic";
import { rollTradeOffers } from "./TradeLogic";
import { getWarMonthlyMilitaryPoint, getWarPowerComparison, type IWar, WarLogFlag, WarResult } from "./WarLogic";

export function tickLogic(save: SaveGame, dt: number, unscaled: number): void {
   save.state.tick++;
   GameTimeUpdated.emit();
   const month = tickToMonth(save.state.tick, save);
   let updated = false;
   while (month > save.state.month) {
      tickMonth(save);
      updated = true;
      save.state.month++;
   }
   if (updated) {
      GameStateUpdated.emit();
   }
}

// 1 Jan
export const GameEventMonth = 0;
// 1 Apr
export const TickChronicleMonth = 3;
// 1 May
export const TickGreatWorkMonth = 4;
// 1 Jul
export const TickFamilyMonth = 6;

export function tickMonth(save: SaveGame): void {
   const currentMonth = getGameDate(save.state.tick, save).getMonth();
   forEach(save.state.provinces, (province) => {
      if (currentMonth === 0) {
         addProvinceResource("dominionPoint", getDominionPointsYearly(province, save).value, province, save);
      }
      tickProvince(province, save);
   });
   fixRelations(save);
   save.state.wars.forEach((war) => {
      tickWar(war, save);
   });
   if (currentMonth === 0) {
      tickYear(save);
   }
   if (currentMonth === TickChronicleMonth) {
      tickChroniclePopup(save);
   }
   if (currentMonth === TickGreatWorkMonth) {
      tickGreatWork(save);
   }
   tickAI(save);
}

export function tickYear(save: SaveGame): void {
   rollTradeOffers(save);
   clearProvincePrestigeRankingCache();
   tickConsulElection(save);
   tickCourtController(save);
   forEach(save.state.provinces, (province, state) => {
      if (state.religion === "Islam") {
         addProvinceResource("islam", getIslamInfluenceYearly(province, save).value, province, save);
      } else {
         addProvinceResource("christianity", getChristianityYearly(province, save).value, province, save);
      }
      forEach(SocialClassInfluenceYearly, (socialClass, func) => {
         addSocialClassInfluence(socialClass, func(province, save).value, province, save);
      });
   });
}

function tickGreatWork(save: SaveGame): void {
   if (hasFlag(G.flags, GameFlags.Sandbox)) {
      return;
   }
   const year = getGameDate(save.state.tick, save).getFullYear();
   for (const gw of getScenarioGreatWorks(save.state.scenario)) {
      if (GreatWork[gw].completionYear === year) {
         showPanel(GreatWorkCompletedModal, { greatWork: gw });
      }
   }
}

function tickChroniclePopup(save: SaveGame): void {
   if (hasFlag(G.flags, GameFlags.Sandbox)) {
      return;
   }
   const frequency = save.options.chroniclePopupFrequency;
   if (frequency > 0 && tickToYear(save.state.tick, save) % frequency === 0) {
      const currentYear = monthToDate(save.state.month, save).getFullYear();
      const startYear = currentYear - frequency;
      const endYear = currentYear - 1;
      const entries = save.state.chronicle.filter((entry) => {
         const year = monthToDate(entry.month, save).getFullYear();
         return year >= startYear && year <= endYear;
      });
      if (entries.length > 0) {
         showPanel(ChronicleModal, { years: [startYear, endYear] });
      }
   }
}

function tickConsulElection(save: SaveGame) {
   if (!hasScenarioFlag("Senate", save)) {
      return;
   }
   // We don't tick the first election as it will result in vacant consuls. Instead we set up two consuls as part of the initialization.
   if (save.state.month === 0) {
      return;
   }
   if (save.state.month % ConsulElectionMonths !== 0) {
      return;
   }
   const result = new Map<number, number>();
   save.state.senate.votes.forEach((votes, province) => {
      votes.forEach((idx) => {
         mapSafeAdd(result, idx, getProvinceStat("consulVotes", province, save));
      });
   });

   const elected = Array.from(result)
      .sort((a, b) => b[1] - a[1])
      .map(([idx]) => idx)
      .slice(0, 2);

   save.state.senate.electedConsuls.clear();
   elected.forEach((idx) => {
      const consul = save.state.senate.consulCandidates[idx];
      const provinces: Province[] = [];
      save.state.senate.votes.forEach((votes, province) => {
         if (votes.has(idx)) {
            provinces.push(province);
         }
      });
      save.state.senate.electedConsuls.set(consul, provinces);
   });

   forEach(save.state.provinces, (province) => {
      resetProvinceResource("consulPoint", province, save);
      if (hasProvinceUpgrade("SenatorialAuthority", province, save)) {
         addProvinceResource("consulPoint", 1, province, save);
      }
   });

   save.state.senate.votes.forEach((votes, province) => {
      let count = 0;
      elected.forEach((idx) => {
         if (votes.has(idx)) {
            count++;
         }
      });
      if (count === 2) {
         addProvinceResource("consulPoint", 3, province, save);
      } else if (count === 1) {
         addProvinceResource("consulPoint", 1, province, save);
      }
      setProvinceStat("consulVotes", 1, province, save);
   });

   save.state.senate.votes.clear();
   const nameGenerator = getNameGenerator(save.state.scenario, save.options.language);
   save.state.senate.consulCandidates = range(0, ConsulCandidatesCount).map(() =>
      formatPersonName(nameGenerator.randomName({ gender: "male" })),
   );
}

export function tickWar(war: IWar, save: SaveGame): void {
   if (war.actualWarScore >= war.requiredWarScore) {
      return;
   }
   const militaryPoints = getWarMonthlyMilitaryPoint(war);
   const successChance = getWarPowerComparison(
      war.attacker,
      war.coAttackers,
      war.defender,
      war.coDefenders,
      save,
   ).successChance;
   if (trySpendProvinceResources({ military: militaryPoints }, war.attacker, save)) {
      const rolls = [Math.random(), Math.random(), Math.random()];
      const success = rolls.filter((roll) => roll < successChance).length >= Math.ceil(rolls.length / 2);
      let flag: WarLogFlag = WarLogFlag.None;
      if (success) {
         ++war.actualWarScore;
      } else {
         const forceAttack = getTimedActionTimeLeft("ForceAttack", war.attacker, save);
         if (forceAttack > 0) {
            setProvinceStat(
               "actualConscription",
               getProvinceStat("actualConscription", war.attacker, save) * 0.95,
               war.attacker,
               save,
            );
            flag = setFlag(flag, WarLogFlag.ForceAttack);
         } else {
            --war.actualWarScore;
         }
      }
      war.log.unshift({
         month: save.state.month,
         rolls,
         successChance,
         result: success ? "Success" : "Repelled",
         flag: flag,
      });
      war.actualWarScore = clamp(war.actualWarScore, 0, war.requiredWarScore);
   } else {
      war.log.unshift({
         month: save.state.month,
         rolls: [],
         successChance,
         result: "Stalled",
         flag: WarLogFlag.None,
      });
   }
   const scene = G.scene.getCurrent(WorldScene);
   if (scene) {
      const log = war.log[0];
      const result = WarResult[log.result];
      const forceAttack = hasFlag(log.flag, WarLogFlag.ForceAttack);
      const score = forceAttack ? 0 : result.score;
      const text = `${result.name()} ${formatDelta(score)}${forceAttack ? "*" : ""}`;
      for (const tile of war.tiles) {
         scene.showFloaterText({ tile, text, color: result.color, font: Fonts.TitleFont });
         if (log.result === "Success") {
            scene.showWarEffect({ tile, color: getMapForegroundColor(war.attacker, save), animation: "ScaleDown" });
         }
         if (log.result === "Repelled") {
            scene.showWarEffect({ tile, color: getMapForegroundColor(war.defender, save), animation: "ScaleUp" });
         }
      }
   }
   if (war.actualWarScore >= war.requiredWarScore && war.attacker === save.state.playerProvince) {
      playSound("victory");
      showGameEventModal(WarWonModal, { war });
   }
}
