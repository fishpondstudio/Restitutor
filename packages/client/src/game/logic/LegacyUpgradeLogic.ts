import { clamp, entriesOf, forEach, formatNumber, hasFlag, setFlag, type Tile } from "@project/shared/src/utils/Helper";
import { type Edge, MarkerType, type Node } from "@xyflow/react";
import { remToPx } from "../../ui/common/UIScaling";
import {
   LegacyUpgradeNodeHeight,
   LegacyUpgradeNodeSpacingX,
   LegacyUpgradeNodeSpacingY,
   LegacyUpgradeNodeWidth,
} from "../../ui/UIConstant";
import { $t, L } from "../../utils/i18n";
import {
   finalizeBreakdown,
   finalizeCondition,
   type ICondition,
   type IConditionBreakdown,
   type IValueBreakdown,
   makeValueBreakdown,
} from "../actions/GameAction";
import { type LegacyUpgrade, LegacyUpgrades } from "../definitions/LegacyUpgrade";
import { Modifiers, modifierValueToString } from "../definitions/Modifier";
import { Province } from "../definitions/Province";
import type { ProvinceResources } from "../definitions/ProvinceResources";
import { getResourceName } from "../definitions/ProvinceResources";
import type { ProvinceStats } from "../definitions/ProvinceStats";
import { GameOptionFlag } from "../GameOption";
import { createSaveGame, GameStateFlags, type SaveGame } from "../GameState";
import { type Scenario, Scenarios } from "../scenarios/Scenarios";
import { getTilesAnnexedAndCored } from "./ProvinceLogic";
import { addProvinceResource, getProvinceResource, provinceResourceOf } from "./ResourceLogic";

export function makeLegacyUpgradeNodes(province: Province, save: SaveGame): { nodes: Node[]; edges: Edge[] } {
   const nodes: Node[] = [];
   const edges: Edge[] = [];

   const state = save.state.provinces[province];
   if (!state) {
      return { nodes, edges };
   }

   forEach(LegacyUpgrades, (upgrade, def) => {
      const [x, y] = def.position;
      nodes.push({
         id: upgrade,
         data: { legacyUpgrade: upgrade },
         type: "LegacyUpgradeNode",
         position: {
            x: x * (remToPx(LegacyUpgradeNodeWidth) + remToPx(LegacyUpgradeNodeSpacingX)),
            y: y * (remToPx(LegacyUpgradeNodeHeight) + remToPx(LegacyUpgradeNodeSpacingY)),
         },
      });

      def.requires.forEach((required) => {
         let opacity = 0.3;
         let color = "var(--mantine-color-dark-2)";
         if (state.legacyUpgrades.has(required) && state.legacyUpgrades.has(upgrade)) {
            color = "var(--mantine-primary-color-5)";
            opacity = 1;
         } else if (canUpgradeLegacyUpgrade(upgrade, province, save) && state.legacyUpgrades.has(required)) {
            opacity = 1;
         }
         edges.push({
            id: `${required}->${upgrade}`,
            source: required,
            target: upgrade,
            markerEnd: {
               type: MarkerType.ArrowClosed,
               width: 12,
               height: 12,
               color,
            },
            style: {
               strokeWidth: 2,
               stroke: color,
               opacity,
               filter: "drop-shadow(0 0 0.5rem rgba(0, 0, 0, 0.7))",
            },
         });
      });
   });
   return { nodes, edges };
}

function getScenarioForProvince(province: Province): Scenario | null {
   for (const [key, scenario] of entriesOf(Scenarios)) {
      if (scenario.provinces.has(province)) {
         return key;
      }
   }
   return null;
}

export function getDefaultProvinceForScenario(scenario: Scenario): Province | null {
   for (const province of Scenarios[scenario].provinces) {
      if (Province[province].upgrades.length > 0) {
         return province;
      }
   }
   return null;
}

export function rebirth(province: Province, save: SaveGame): void {
   const scenario = getScenarioForProvince(province);
   if (!scenario) {
      return;
   }
   const newLegacyPoints = getLegacyPointsNextRun(save);
   // New legacy points should be calculated BEFORE adding rebirth history
   // because of the "Personal Best Bonus"
   const rebirthHistory = makeRebirthHistory(save);
   if (rebirthHistory) {
      save.options.rebirthHistory.unshift(rebirthHistory);
   }
   const newSave = createSaveGame({ scenario, province, language: save.options.language });
   addProvinceResource("legacy", newLegacyPoints.value, province, newSave);
   if (!hasFlag(save.options.flag, GameOptionFlag.DisableDecisiveBattles)) {
      newSave.state.flags = setFlag(newSave.state.flags, GameStateFlags.DecisiveBattles);
   }
   save.state = newSave.state;
}

export function getLegacyPointsNextRun(save: SaveGame): IValueBreakdown {
   const result = makeValueBreakdown();
   const [total, used] = provinceResourceOf("legacy", save.state.playerProvince, save);
   result.add.push({
      name: $t(L.LegacyPointsFromPreviousRuns),
      value: total,
   });
   const tilesAnnexedAndCored = getTilesAnnexedAndCored(save.state.playerProvince, save);
   result.add.push({
      name: $t(L.TilesAnnexedAndCored),
      value: tilesAnnexedAndCored,
      desc: $t(L.EachAnnexedAndCoredTileGrants$1LegacyPoint, "1"),
   });
   const previousBest = save.options.rebirthHistory.reduce((max, history) => {
      return Math.max(max, history.tileAnnexedAndCored);
   }, 0);
   result.add.push({
      name: $t(L.PersonalBestBonus),
      value: clamp(tilesAnnexedAndCored - previousBest, 0, Number.POSITIVE_INFINITY),
      desc: $t(L.PersonalBestBonusDesc$1$2, "1", formatNumber(previousBest)),
   });
   return finalizeBreakdown(result);
}

export function getLegacyUpgradeCost(province: Province, save: SaveGame): number {
   const state = save.state.provinces[province];
   if (!state) {
      return 0;
   }
   return 1 + state.legacyUpgrades.size;
}

export function canUpgradeLegacyUpgrade(
   upgrade: LegacyUpgrade,
   province: Province,
   save: SaveGame,
): IConditionBreakdown {
   const result: ICondition[] = [];
   const state = save.state.provinces[province];
   if (!state) {
      return finalizeCondition(result);
   }
   if (state.legacyUpgrades.has(upgrade)) {
      return finalizeCondition(result);
   }
   const cost = getLegacyUpgradeCost(province, save);
   const available = getProvinceResource("legacy", province, save);
   const def = LegacyUpgrades[upgrade];

   result.push({
      name: getResourceName("legacy", save.state.scenario),
      value: available >= cost,
      progress: [available, cost],
   });

   result.push({
      name: $t(L.Prerequisites),
      value: def.requires.length === 0 || def.requires.some((upgrade) => state?.legacyUpgrades.has(upgrade)),
   });

   return finalizeCondition(result);
}

export function getLegacyUpgradeName(upgrade: LegacyUpgrade): string {
   const def = LegacyUpgrades[upgrade];
   if ("modifiers" in def) {
      return entriesOf(def.modifiers)
         .map(([modifier, data]) => {
            return `${modifierValueToString(data)} ${Modifiers[modifier].name()}`;
         })
         .join(", ");
   }
   if ("name" in def) {
      return def.name();
   }
   return upgrade;
}

export function hasLegacyUpgrade(upgrade: LegacyUpgrade, province: Province, save: SaveGame): boolean {
   const state = save.state.provinces[province];
   if (!state) {
      return false;
   }
   return state.legacyUpgrades.has(upgrade);
}

export type IRebirthHistory = {
   scenario: Scenario;
   tick: number;
   province: Province;
   resources: ProvinceResources;
   stats: ProvinceStats;
   tiles: Map<Tile, { core: boolean }>;
   tileAnnexedAndCored: number;
};

export function makeRebirthHistory(save: SaveGame): IRebirthHistory | undefined {
   const state = save.state.provinces[save.state.playerProvince];
   // Switching scenario rebirths into a default province first; that run never ticks and is not a real run.
   if (!state || save.state.tick === 0) {
      return undefined;
   }
   return {
      scenario: save.state.scenario,
      tick: save.state.tick,
      province: save.state.playerProvince,
      resources: state.resources,
      stats: state.stats,
      tiles: new Map(
         Array.from(save.state.tiles)
            .filter(([_, data]) => data.province === save.state.playerProvince)
            .map(([tile, data]) => [tile, { core: data.coreProvinces.has(save.state.playerProvince) }]),
      ),
      tileAnnexedAndCored: getTilesAnnexedAndCored(save.state.playerProvince, save),
   };
}
