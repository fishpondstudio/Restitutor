import { $t, L } from "../../utils/i18n";
import type { SaveGame } from "../GameState";
import { getResourceName } from "./ProvinceResources";

export interface ICasusBelliConfig {
   name: () => string;
   effect?: (save: SaveGame) => string;
}

export const _CasusBelli = {
   None: {
      name: () => $t(L.None),
   },
   DiplomaticDispute: {
      name: () => $t(L.DiplomaticDispute),
      effect: () => $t(L.$1PrestigeFor$2YearsAfterDeclaringWar, "-10%", "5"),
   },
   HumiliateRival: {
      name: () => $t(L.HumiliateRival),
      effect: () => $t(L.$1WarPowerFor$2YearsAfterDeclaringWar, "+10%", "5"),
   },
   ContestedImperium: {
      name: () => $t(L.CasusBelliContestedImperium),
      effect: () => $t(L.PostwarStabilityRegardlessOfOutcome$1$2, "-10", "2"),
   },
   ConquestMission: {
      name: () => $t(L.ConquestMission),
      effect: () => $t(L.$1WarScoreWhenWarGoalHasMoreThanOneTile, "-10%"),
   },
   ReligiousWar: {
      name: () => $t(L.ReligiousWar),
      effect: () => $t(L.$1WarScoreWhenDefendersReligionIsDifferentFromOurs, "-10%"),
   },
   DemandRejected: {
      name: () => $t(L.DemandRejected),
      effect: () => $t(L.$1PrestigeFor$2YearsAfterDeclaringWar, "+10%", "5"),
   },
   PublicEnemy: {
      name: () => $t(L.PublicEnemy),
      effect: () => $t(L.$1WarPowerFor$2YearsAfterDeclaringWar, "+20%", "2"),
   },
   ImperialMandate: {
      name: () => $t(L.CasusBelliImperialMandate),
      effect: (save) => $t(L.Gain$1$2AfterDeclaringWar, "+1", getResourceName("consulPoint", save.state.scenario)),
   },
   Reconquista: {
      name: () => $t(L.Reconquista),
      effect: () => $t(L.TilesOriginallyOwnedByUsContribute$1LessToWarScore, "20%"),
   },
   BarbarianRaid: {
      name: () => $t(L.BarbarianRaid),
      effect: () => $t(L.StartingARaidDoesNotCostDiplomaticPointsAndIsNotLimitedByDiplomaticRange),
   },
   BreachOfThePeace: {
      name: () => $t(L.BreachOfThePeace),
      effect: () => $t(L.$1WarScoreWhenAttackersPrestigeIsHigherThanDefenders, "-10%"),
   },
} satisfies Record<string, ICasusBelliConfig>;

export const CasusBelli = _CasusBelli as Record<CasusBelli, ICasusBelliConfig>;
export type CasusBelli = keyof typeof _CasusBelli;
