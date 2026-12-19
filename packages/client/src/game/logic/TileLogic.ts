import {
   clamp,
   entriesOf,
   formatNumber,
   formatPercent,
   pointToTile,
   type Tile,
   tileToPoint,
} from "@project/shared/src/utils/Helper";
import { $t, L } from "../../utils/i18n";
import type { ICondition, IConditionBreakdown } from "../actions/GameAction";
import { finalizeBreakdown, finalizeCondition, type IValueBreakdown, makeValueBreakdown } from "../actions/GameAction";
import { type Building, Buildings } from "../definitions/Building";
import type { CultureReligionStatus } from "../definitions/CultureReligionStatus";
import { Price } from "../definitions/Goods";
import type { Province } from "../definitions/Province";
import type { GovernorPower } from "../definitions/ProvinceResources";
import { hasProvinceUpgrade, ProvinceUpgrades } from "../definitions/ProvinceUpgrades";
import { ChristianHeresy, isChristianReligion } from "../definitions/Religion";
import { BarbarianRaidNegativeEffect } from "../definitions/SpawnedProvince";
import { Tech } from "../definitions/Tech";
import type { Terrain } from "../definitions/Terrain";
import type { TileNameOverride } from "../definitions/TileNameOverrides";
import { TimedActions } from "../definitions/TimedAction";
import type { SaveGame } from "../GameState";
import { isLand, terrainOf } from "../Land";
import { MapGrid } from "../MapGrid";
import { getBuildingMaintenanceCost } from "./BuildingLogic";
import { cacheTile, cacheTileEvaluation, isConnectedToCapital } from "./CacheLogic";
import { defineValueGetter, type EvaluationMode, ValueCalculation } from "./Calculation";
import { EcumenicalCouncilPct } from "./EcumenicalCouncilLogic";
import { getApostolicSeeTiles, getCulturalCohesion } from "./InternalAffairsLogic";
import { tileIsOurCoreCondition } from "./MissionLogic";
import {
   attachModifier,
   attachModifierToCalculation,
   attachTileModifier,
   attachTileModifierToCalculation,
} from "./ModifierLogic";
import {
   countProvinceTiles,
   getNeighborProvinces,
   getProvinceName,
   getProvinceOverextension,
   getProvinceStability,
   getProvinceStat,
   hasStraitOfGibraltar,
} from "./ProvinceLogic";
import { getBuildingTech, hasResearched } from "./TechLogic";
import { getTimedActionTimeLeft } from "./TimedActionLogic";
import { GrainProductionLine, getGoodsTradeCount, getProvinceTrades, LivestockProductionLine } from "./TradeLogic";
import { getTreatyCount } from "./TreatyLogic";
import { getCurrentWars, type IWar } from "./WarLogic";

export function isCapital(tile: Tile, save: SaveGame): boolean {
   const data = save.state.tiles.get(tile);
   if (!data) {
      return false;
   }
   const state = save.state.provinces[data.province];
   if (!state) {
      return false;
   }
   return state.capital === tile;
}

export function isRegionalCapital(tile: Tile, save: SaveGame): boolean {
   const data = save.state.tiles.get(tile);
   if (!data) {
      return false;
   }
   if (!data.coreProvinces.has(data.province)) {
      return false;
   }
   const state = save.state.provinces[data.province];
   return state !== undefined && state.capital !== tile && state.regionalCapitals.has(tile);
}

export const RegionalCapitalGoverningCostModifier = -0.45;
export const GoverningCostPerTileDistance = 0.05;

export function getTileGoverningCost(tile: Tile, save: SaveGame): IValueBreakdown {
   const breakdown: IValueBreakdown = makeValueBreakdown({ reverse: true });
   const data = save.state.tiles.get(tile);
   if (!data) {
      return breakdown;
   }
   breakdown.add.push({
      name: $t(L.TotalUpgrades),
      value: data.infrastructure + data.production + data.population,
   });
   if (hasProvinceUpgrade("DevelopedAdministration", data.province, save)) {
      breakdown.multiply.push({
         name: ProvinceUpgrades.DevelopedAdministration.name(),
         value: -Math.min((data.infrastructure + data.production + data.population) * 0.02, 0.5),
      });
   }
   if (data.autonomy > 0) {
      breakdown.multiply.push({ name: $t(L.Autonomy), value: -data.autonomy * 0.005 });
   }
   if (data.buildings.has("Courthouse")) {
      breakdown.multiply.push({ name: Buildings.Courthouse.name(), value: -0.2 });
   }
   if (data.buildings.has("Basilica")) {
      breakdown.multiply.push({ name: Buildings.Basilica.name(), value: -0.4 });
   }
   if (
      hasProvinceUpgrade("CoastalAdministration", data.province, save) &&
      data.coreProvinces.has(data.province) &&
      isCoastal(tile)
   ) {
      breakdown.multiply.push({ name: ProvinceUpgrades.CoastalAdministration.name(), value: -0.2 });
   }
   if (hasProvinceUpgrade("HighlandAdministration", data.province, save) && data.coreProvinces.has(data.province)) {
      const terrain = getTileTerrain(tile);
      if (terrain === "Hill" || terrain === "Mountain") {
         breakdown.multiply.push({ name: ProvinceUpgrades.HighlandAdministration.name(), value: -0.25 });
      }
   }
   if (hasProvinceUpgrade("FortifiedAdministration", data.province, save)) {
      let result = 0;
      if (data.buildings.has("Castra")) {
         ++result;
      }
      if (data.buildings.has("Citadel")) {
         ++result;
      }
      if (result > 0) {
         breakdown.multiply.push({
            name: ProvinceUpgrades.FortifiedAdministration.name(),
            value: result * -0.1,
         });
      }
   }
   const distanceFromCapital = getDistanceFromNearestCapital(tile, save);
   breakdown.multiply.push({
      name: $t(L.DistanceFromNearestCapital),
      desc: $t(L.$1TilesFromNearestCapital$2PerTile, formatNumber(distanceFromCapital), "5%"),
      value: distanceFromCapital * GoverningCostPerTileDistance,
   });
   if (isCapital(tile, save)) {
      breakdown.multiply.push({ name: $t(L.IsCurrentCapital), value: -0.9 });
   } else if (isRegionalCapital(tile, save)) {
      breakdown.multiply.push({ name: $t(L.RegionalCapital), value: RegionalCapitalGoverningCostModifier });
   }
   const terrain = getTileTerrain(tile);
   if (terrain === "Mountain") {
      breakdown.multiply.push({ name: $t(L.TerrainMountain), value: +0.1 });
   }
   if (terrain === "Hill") {
      breakdown.multiply.push({ name: $t(L.TerrainHill), value: +0.05 });
   }
   if (terrain === "Forest") {
      breakdown.multiply.push({ name: $t(L.TerrainForest), value: +0.05 });
   }
   if (!data.coreProvinces.has(data.province)) {
      breakdown.multiply.push({ name: $t(L.NotCore), value: 1 });
   }
   attachTileModifier(data.modifiers.GoverningCapacity, breakdown);
   return finalizeBreakdown(breakdown);
}

export const getTileManpower = cacheTile(_getTileManpower);

function _getTileManpower(tile: Tile, save: SaveGame): IValueBreakdown {
   const breakdown: IValueBreakdown = makeValueBreakdown();
   const data = save.state.tiles.get(tile);
   if (!data) {
      return breakdown;
   }
   breakdown.add.push({
      name: $t(L.Population),
      desc: $t(L.$1PerPopulationUpgrade, "1000"),
      value: data.population * 1000,
   });
   attachTileModifier(data.modifiers.Manpower, breakdown);
   attachModifier("Manpower", breakdown, data.province, save);
   if (hasProvinceUpgrade("LevyJizya", data.province, save) && data.religion !== "Islam") {
      breakdown.multiply.push({ name: ProvinceUpgrades.LevyJizya.name(), value: -0.1 });
   }
   if (hasProvinceUpgrade("AnatolianRecruitment", data.province, save)) {
      breakdown.multiply.push({
         name: ProvinceUpgrades.AnatolianRecruitment.name(),
         value: Math.min(countProvinceTiles({ culture: "Anatolian", core: true }, data.province, save) * 0.01, 0.5),
      });
   }
   if (hasProvinceUpgrade("GrainRecruitment", data.province, save)) {
      const grainTileCount = countProvinceTiles({ core: true, goods: "grain" }, data.province, save);
      if (grainTileCount > 0) {
         breakdown.multiply.push({
            name: ProvinceUpgrades.GrainRecruitment.name(),
            value: Math.min(grainTileCount * 0.02, 0.5),
         });
      }
   }
   if (hasProvinceUpgrade("StableRecruitment", data.province, save)) {
      breakdown.multiply.push({
         name: ProvinceUpgrades.StableRecruitment.name(),
         value: Math.min(Math.max(getProvinceStability(data.province, save).value, 0) * 0.01, 0.25),
      });
   }
   if (hasProvinceUpgrade("DevelopedRecruitment", data.province, save)) {
      breakdown.multiply.push({
         name: ProvinceUpgrades.DevelopedRecruitment.name(),
         value: Math.min((data.infrastructure + data.production + data.population) * 0.01, 0.5),
      });
   }
   if (
      hasProvinceUpgrade("CapitalsOfProsperity", data.province, save) &&
      data.coreProvinces.has(data.province) &&
      isWithinDistanceFromCapital(1, tile, save)
   ) {
      breakdown.multiply.push({ name: ProvinceUpgrades.CapitalsOfProsperity.name(), value: 0.5 });
   }
   if (hasProvinceUpgrade("HighlandRecruitment", data.province, save) && data.coreProvinces.has(data.province)) {
      const terrain = getTileTerrain(tile);
      if (terrain === "Hill" || terrain === "Mountain") {
         breakdown.multiply.push({ name: ProvinceUpgrades.HighlandRecruitment.name(), value: 0.25 });
      }
   }
   if (!data.coreProvinces.has(data.province)) {
      breakdown.multiply.push({ name: $t(L.NotCore), value: -0.5 });
   }
   if (data.autonomy > 0) {
      breakdown.multiply.push({ name: $t(L.Autonomy), value: -data.autonomy * 0.01 });
   }
   const overextension = getProvinceOverextension(data.province, save).value;
   if (overextension > 0) {
      breakdown.multiply.push({ name: $t(L.Overextension), value: -overextension * 0.01 });
   }
   if (data.buildings.has("ArmyCamp")) {
      breakdown.multiply.push({ name: Buildings.ArmyCamp.name(), value: 0.2 });
   }
   if (data.buildings.has("Barracks")) {
      breakdown.multiply.push({ name: Buildings.Barracks.name(), value: 0.4 });
   }
   const fortifyBorders = getTimedActionTimeLeft("FortifyBorders", data.province, save);
   if (fortifyBorders > 0) {
      const wars = getCurrentWars(data.province, save);
      for (const war of wars) {
         for (const warTile of war.tiles) {
            if (MapGrid.distanceTile(tile, warTile) <= 1) {
               breakdown.multiply.push({
                  name: $t(L.FortifiedBorders),
                  desc: $t(L.$1MonthsLeft, formatNumber(fortifyBorders)),
                  value: 1,
               });
               break;
            }
         }
      }
   }
   if (hasProvinceUpgrade("BountifulCoastlines", data.province, save) && data.coreProvinces.has(data.province)) {
      const coastalEdgeCount = getCoastalEdgeCount(tile);
      if (coastalEdgeCount > 0) {
         breakdown.multiply.push({
            name: ProvinceUpgrades.BountifulCoastlines.name(),
            value: coastalEdgeCount * 0.1,
         });
      }
   }
   if (hasProvinceUpgrade("BountifulFrontiers", data.province, save) && data.coreProvinces.has(data.province)) {
      const frontierEdgeCount = getFrontierEdgeCount(tile, save);
      if (frontierEdgeCount > 0) {
         breakdown.multiply.push({
            name: ProvinceUpgrades.BountifulFrontiers.name(),
            value: frontierEdgeCount * 0.1,
         });
      }
   }
   if (hasProvinceUpgrade("BountifulHeartland", data.province, save) && isHeartlandTile(tile, data.province, save)) {
      breakdown.multiply.push({ name: ProvinceUpgrades.BountifulHeartland.name(), value: 0.15 });
   }
   if (data.rebellion >= 10) {
      breakdown.multiply.push({ name: $t(L.Rebellion), value: -1 });
   }
   return finalizeBreakdown(breakdown);
}

export const getTileDefense = cacheTile(_getTileDefense);

function _getTileDefense(tile: Tile, save: SaveGame): IValueBreakdown {
   const breakdown: IValueBreakdown = makeValueBreakdown();
   const data = save.state.tiles.get(tile);
   if (!data) {
      return breakdown;
   }
   breakdown.add.push({
      name: $t(L.TotalUpgrades),
      value: data.infrastructure + data.production + data.population,
   });
   attachTileModifier(data.modifiers.Defense, breakdown);
   attachModifier("Defense", breakdown, data.province, save);
   if (data.autonomy > 0) {
      breakdown.multiply.push({ name: $t(L.Autonomy), value: -data.autonomy * 0.005 });
   }
   if (data.buildings.has("Castra")) {
      breakdown.multiply.push({ name: Buildings.Castra.name(), value: 0.2 });
   }
   if (data.buildings.has("Citadel")) {
      breakdown.multiply.push({ name: Buildings.Citadel.name(), value: 0.4 });
   }
   breakdown.multiply.push({
      name: $t(L.Infrastructure),
      desc: $t(L.$1PerInfrastructureLevel, "1%"),
      value: data.infrastructure * 0.01,
   });
   const terrain = getTileTerrain(tile);
   if (terrain === "Mountain") {
      breakdown.multiply.push({ name: $t(L.TerrainMountain), value: +0.1 });
   }
   if (terrain === "Hill") {
      breakdown.multiply.push({ name: $t(L.TerrainHill), value: +0.05 });
   }
   if (terrain === "Forest") {
      breakdown.multiply.push({ name: $t(L.TerrainForest), value: +0.05 });
   }
   if (isCapital(tile, save)) {
      breakdown.multiply.push({ name: $t(L.IsCurrentCapital), value: +0.1 });
   } else if (isRegionalCapital(tile, save)) {
      breakdown.multiply.push({ name: $t(L.RegionalCapital), value: 0.05 });
   }
   if (!isConnectedToCapital(tile, save)) {
      breakdown.multiply.push({ name: $t(L.NotConnectedToCapital), value: -0.1 });
   }
   if (data.religion in ChristianHeresy) {
      const heresy = data.religion as ChristianHeresy;
      for (const council of ChristianHeresy[heresy].councils) {
         if (getTimedActionTimeLeft(council, data.province, save) > 0) {
            breakdown.multiply.push({ name: TimedActions[council].name(), value: -EcumenicalCouncilPct });
            break;
         }
      }
   }
   if (hasProvinceUpgrade("HillfortBastion", data.province, save)) {
      let hillTileCount = 0;
      for (const [tile, tileData] of save.state.tiles) {
         if (
            tileData.province === data.province &&
            tileData.coreProvinces.has(data.province) &&
            getTileTerrain(tile) === "Hill"
         ) {
            ++hillTileCount;
         }
      }
      breakdown.multiply.push({ name: ProvinceUpgrades.HillfortBastion.name(), value: hillTileCount * 0.01 });
   }
   if (data.coreProvinces.has(data.province)) {
      breakdown.multiply.push({ name: $t(L.IsCore), value: +0.1 });
      if (hasProvinceUpgrade("HellenicSolidarity", data.province, save)) {
         breakdown.multiply.push({
            name: ProvinceUpgrades.HellenicSolidarity.name(),
            value: Math.min(countProvinceTiles({ culture: "Greek", core: true }, data.province, save) * 0.01, 0.5),
         });
      }
   } else {
      breakdown.multiply.push({ name: $t(L.NotCore), value: -0.1 });
   }
   if (data.rebellion >= 10) {
      breakdown.multiply.push({ name: $t(L.Rebellion), value: -0.2 });
   }
   const unrest = getTileUnrest(tile, save);
   if (unrest.value > 0) {
      breakdown.multiply.push({ name: $t(L.UnrestMax50), value: -clamp(unrest.value / 100, 0, 0.5) });
   }
   return finalizeBreakdown(breakdown);
}

const UnrestPerActualConscription = 0.5;

export const getTileUnrest = cacheTile(_getTileUnrest);

function _getTileUnrest(tile: Tile, save: SaveGame): IValueBreakdown {
   const breakdown: IValueBreakdown = makeValueBreakdown({ reverse: true });
   const data = save.state.tiles.get(tile);
   if (!data) {
      return breakdown;
   }
   const state = save.state.provinces[data.province];
   if (!state) {
      return breakdown;
   }
   breakdown.add.push({
      name: $t(L.Stability),
      desc: $t(L.$1StabilityReducesUnrestBy$2, "1", "1"),
      value: -getProvinceStability(data.province, save).value,
   });
   breakdown.add.push({
      name: $t(L.Population),
      desc: $t(L.$1UnrestPerPopulation, "+3"),
      value: data.population * 3,
   });
   breakdown.add.push({
      name: $t(L.Production),
      desc: $t(L.$1UnrestPerProduction, "-2"),
      value: -2 * data.production,
   });
   if (isCapital(tile, save)) {
      breakdown.add.push({ name: $t(L.IsCurrentCapital), value: -50 });
   } else if (isRegionalCapital(tile, save)) {
      breakdown.add.push({ name: $t(L.RegionalCapital), value: -25 });
   }
   attachTileModifier(data.modifiers.Unrest, breakdown);
   if (data.buildings.has("Amphitheatre")) {
      breakdown.add.push({ name: Buildings.Amphitheatre.name(), value: -10 });
   }
   if (data.buildings.has("CircusMaximus")) {
      breakdown.add.push({ name: Buildings.CircusMaximus.name(), value: -20 });
   }
   if (data.coreProvinces.has(data.province)) {
      breakdown.add.push({ name: $t(L.IsCore), value: -10 });
   } else {
      breakdown.add.push({ name: $t(L.NotCore), value: +10 });
   }
   if (data.culture === state.culture) {
      breakdown.add.push({ name: $t(L.DominantCulture), value: -10 });
   } else if (state.toleratedCultures.has(data.culture)) {
      breakdown.add.push({ name: $t(L.ToleratedCulture), value: 0 });
   } else {
      breakdown.add.push({ name: $t(L.MinorCulture), value: +10 });
   }
   if (data.autonomy > 0) {
      breakdown.add.push({ name: $t(L.Autonomy), value: -data.autonomy });
   }
   if (data.religion === state.religion) {
      breakdown.add.push({ name: $t(L.DominantReligion), value: -10 });
   } else if (state.toleratedReligions.has(data.religion)) {
      breakdown.add.push({ name: $t(L.ToleratedReligion), value: 0 });
   } else {
      breakdown.add.push({ name: $t(L.MinorReligion), value: +10 });
   }
   if (hasProvinceUpgrade("ChristianTranquility", data.province, save) && isChristianReligion(data.religion)) {
      breakdown.add.push({ name: ProvinceUpgrades.ChristianTranquility.name(), value: -5 });
   }
   const conscription = getProvinceStat("actualConscription", data.province, save);
   breakdown.add.push({
      name: $t(L.Conscription$1, formatNumber(conscription)),
      desc: $t(L.$1UnrestPer$2Conscription, "0.5", "1%"),
      value: conscription * UnrestPerActualConscription,
   });

   return finalizeBreakdown(breakdown);
}

function isWithinDistanceFromCapital(distance: number, tile: Tile, save: SaveGame): boolean {
   const data = save.state.tiles.get(tile);
   if (!data) {
      return false;
   }
   const state = save.state.provinces[data.province];
   if (!state) {
      return false;
   }
   for (const capital of new Set([state.capital, ...state.regionalCapitals])) {
      if (
         save.state.tiles.get(capital)?.province === data.province &&
         MapGrid.distanceTile(tile, capital) <= distance
      ) {
         return true;
      }
   }
   return false;
}

export const getTileLandTax = cacheTile(_getTileLandTax);

function _getTileLandTax(tile: Tile, save: SaveGame): IValueBreakdown {
   const breakdown: IValueBreakdown = makeValueBreakdown();
   const data = save.state.tiles.get(tile);
   if (!data) {
      return breakdown;
   }
   breakdown.add.push({
      name: $t(L.Infrastructure),
      desc: $t(L.$1PerInfrastructureLevel, "2"),
      value: data.infrastructure * 2,
   });
   attachTileModifier(data.modifiers.LandTax, breakdown);
   attachModifier("LandTax", breakdown, data.province, save);
   if (hasProvinceUpgrade("LevyJizya", data.province, save) && data.religion !== "Islam") {
      breakdown.multiply.push({ name: ProvinceUpgrades.LevyJizya.name(), value: 0.1 });
   }
   if (
      hasProvinceUpgrade("NiloticAbundance", data.province, save) &&
      data.coreProvinces.has(data.province) &&
      data.goods === "grain"
   ) {
      breakdown.multiply.push({ name: ProvinceUpgrades.NiloticAbundance.name(), value: 0.25 });
   }
   if (hasProvinceUpgrade("MercantileTaxation", data.province, save)) {
      breakdown.multiply.push({
         name: ProvinceUpgrades.MercantileTaxation.name(),
         value: getProvinceTrades(data.province, save).size * 0.1,
      });
   }
   if (hasProvinceUpgrade("CohesiveTaxation", data.province, save)) {
      breakdown.multiply.push({
         name: ProvinceUpgrades.CohesiveTaxation.name(),
         value: getCulturalCohesion(data.province, save) * 0.2,
      });
   }
   if (hasProvinceUpgrade("ApostolicTaxation", data.province, save)) {
      let ownedApostolicSees = 0;
      for (const apostolicSee of getApostolicSeeTiles(save)) {
         if (save.state.tiles.get(apostolicSee)?.province === data.province) {
            ++ownedApostolicSees;
         }
      }
      breakdown.multiply.push({ name: ProvinceUpgrades.ApostolicTaxation.name(), value: ownedApostolicSees * 0.1 });
   }
   if (
      hasProvinceUpgrade("DefensiveMobilization", data.province, save) &&
      save.state.wars.some((war) => war.defender === data.province && war.actualWarScore < war.requiredWarScore)
   ) {
      breakdown.multiply.push({ name: ProvinceUpgrades.DefensiveMobilization.name(), value: 0.25 });
   }
   if (hasProvinceUpgrade("DevelopedTaxation", data.province, save) && data.coreProvinces.has(data.province)) {
      breakdown.multiply.push({
         name: ProvinceUpgrades.DevelopedTaxation.name(),
         value: Math.min((data.infrastructure + data.production + data.population) * 0.01, 0.25),
      });
   }
   if (hasProvinceUpgrade("ConscriptionTaxation", data.province, save)) {
      breakdown.multiply.push({
         name: ProvinceUpgrades.ConscriptionTaxation.name(),
         value: Math.min(getProvinceStat("actualConscription", data.province, save) * 0.005, 0.25),
      });
   }
   if (hasProvinceUpgrade("MilitaryTaxation", data.province, save)) {
      breakdown.multiply.push({
         name: ProvinceUpgrades.MilitaryTaxation.name(),
         value: getProvinceStat("actualConscription", data.province, save) * 0.005,
      });
   }
   if (
      hasProvinceUpgrade("CapitalsOfProsperity", data.province, save) &&
      data.coreProvinces.has(data.province) &&
      isWithinDistanceFromCapital(1, tile, save)
   ) {
      breakdown.multiply.push({ name: ProvinceUpgrades.CapitalsOfProsperity.name(), value: 0.5 });
   }
   if (hasProvinceUpgrade("TheTwoShores", data.province, save) && hasStraitOfGibraltar(data.province, save)) {
      breakdown.multiply.push({ name: ProvinceUpgrades.TheTwoShores.name(), value: 0.3 });
   }
   if (hasProvinceUpgrade("LittoralTaxDistricts", data.province, save)) {
      let tileCount = 0;
      for (const [provinceTile, provinceTileData] of save.state.tiles) {
         if (
            provinceTileData.province === data.province &&
            provinceTileData.coreProvinces.has(data.province) &&
            getCoastalEdgeCount(provinceTile) >= 3
         ) {
            tileCount++;
         }
      }
      if (tileCount > 0) {
         breakdown.multiply.push({
            name: ProvinceUpgrades.LittoralTaxDistricts.name(),
            value: tileCount * 0.01,
         });
      }
   }
   if (
      hasProvinceUpgrade("OpulentPortCities", data.province, save) &&
      data.coreProvinces.has(data.province) &&
      isCoastal(tile)
   ) {
      breakdown.multiply.push({ name: ProvinceUpgrades.OpulentPortCities.name(), value: 0.3 });
   }
   if (hasProvinceUpgrade("TreatyRevenues", data.province, save)) {
      const treatyCount = getTreatyCount(data.province, save);
      if (treatyCount > 0) {
         breakdown.multiply.push({
            name: ProvinceUpgrades.TreatyRevenues.name(),
            value: treatyCount * 0.05,
         });
      }
   }
   if (hasProvinceUpgrade("CrossroadsTaxDistricts", data.province, save)) {
      const neighboringProvinceCount = getNeighborProvinces(data.province, save).size;
      if (neighboringProvinceCount > 0) {
         breakdown.multiply.push({
            name: ProvinceUpgrades.CrossroadsTaxDistricts.name(),
            value: Math.min(neighboringProvinceCount * 0.05, 0.5),
         });
      }
   }
   if (hasProvinceUpgrade("BountifulCoastlines", data.province, save) && data.coreProvinces.has(data.province)) {
      const coastalEdgeCount = getCoastalEdgeCount(tile);
      if (coastalEdgeCount > 0) {
         breakdown.multiply.push({
            name: ProvinceUpgrades.BountifulCoastlines.name(),
            value: coastalEdgeCount * 0.1,
         });
      }
   }
   if (hasProvinceUpgrade("BountifulFrontiers", data.province, save) && data.coreProvinces.has(data.province)) {
      const frontierEdgeCount = getFrontierEdgeCount(tile, save);
      if (frontierEdgeCount > 0) {
         breakdown.multiply.push({
            name: ProvinceUpgrades.BountifulFrontiers.name(),
            value: frontierEdgeCount * 0.1,
         });
      }
   }
   if (hasProvinceUpgrade("BountifulHeartland", data.province, save) && isHeartlandTile(tile, data.province, save)) {
      breakdown.multiply.push({ name: ProvinceUpgrades.BountifulHeartland.name(), value: 0.15 });
   }
   if (data.autonomy > 0) {
      breakdown.multiply.push({ name: $t(L.Autonomy), value: -data.autonomy * 0.01 });
   }
   if (data.buildings.has("TownSquare")) {
      breakdown.multiply.push({ name: Buildings.TownSquare.name(), value: 0.2 });
   }
   if (data.buildings.has("Forum")) {
      breakdown.multiply.push({ name: Buildings.Forum.name(), value: 0.4 });
   }
   if (!data.coreProvinces.has(data.province)) {
      breakdown.multiply.push({ name: $t(L.NotCore), value: -0.5 });
   }
   save.state.wars.forEach((war) => {
      if (war.defender === data.province && war.casusBelli === "BarbarianRaid") {
         breakdown.multiply.push({
            name: $t(L.CurrentlyRaidedBy$1, getProvinceName(war.attacker, save)),
            value: BarbarianRaidNegativeEffect / 100,
         });
      }
   });
   if (hasProvinceUpgrade("CultivatedEstates", data.province, save)) {
      const tileUpgrades = data.infrastructure + data.production + data.population;
      breakdown.multiply.push({ name: ProvinceUpgrades.CultivatedEstates.name(), value: tileUpgrades * 0.01 });
   }
   const overextension = getProvinceOverextension(data.province, save).value;
   if (overextension > 0) {
      breakdown.multiply.push({ name: $t(L.Overextension), value: -overextension * 0.01 });
   }
   const terrain = getTileTerrain(tile);
   if (terrain === "Mountain") {
      breakdown.multiply.push({ name: $t(L.TerrainMountain), value: -0.25 });
   }
   if (terrain === "Hill") {
      breakdown.multiply.push({ name: $t(L.TerrainHill), value: -0.1 });
   }
   if (terrain === "Plain") {
      breakdown.multiply.push({ name: $t(L.TerrainPlain), value: +0.1 });
   }
   if (data.rebellion >= 10) {
      breakdown.multiply.push({ name: $t(L.Rebellion), value: -1 });
   }
   return finalizeBreakdown(breakdown);
}

export const ImportRangeUpgradeFactor = 10;

export const getTileOutput = cacheTile(_getTileOutput);

function _getTileOutput(tile: Tile, save: SaveGame): IValueBreakdown {
   const breakdown: IValueBreakdown = makeValueBreakdown();
   const data = save.state.tiles.get(tile);
   if (!data) {
      return breakdown;
   }
   breakdown.add.push({
      name: $t(L.Production),
      value: data.production,
   });
   attachTileModifier(data.modifiers.TileOutput, breakdown);
   attachModifier("TileOutput", breakdown, data.province, save);
   if (
      hasProvinceUpgrade("NiloticAbundance", data.province, save) &&
      data.coreProvinces.has(data.province) &&
      data.goods === "grain"
   ) {
      breakdown.multiply.push({ name: ProvinceUpgrades.NiloticAbundance.name(), value: 0.25 });
   }
   if (hasProvinceUpgrade("GrainCommerce", data.province, save)) {
      breakdown.multiply.push({
         name: ProvinceUpgrades.GrainCommerce.name(),
         value: getGoodsTradeCount(GrainProductionLine, data.province, save) * 0.1,
      });
   }
   if (hasProvinceUpgrade("LivestockCommerce", data.province, save)) {
      breakdown.multiply.push({
         name: ProvinceUpgrades.LivestockCommerce.name(),
         value: getGoodsTradeCount(LivestockProductionLine, data.province, save) * 0.1,
      });
   }
   if (hasProvinceUpgrade("TreatyProsperity", data.province, save)) {
      breakdown.multiply.push({
         name: ProvinceUpgrades.TreatyProsperity.name(),
         value: getTreatyCount(data.province, save) * 0.05,
      });
   }
   if (hasProvinceUpgrade("AbundantProvisions", data.province, save)) {
      const production = save.state.provinces[data.province]?.production;
      const capacity = (production?.bread.capacity ?? 0) + (production?.cheese.capacity ?? 0);
      breakdown.multiply.push({
         name: ProvinceUpgrades.AbundantProvisions.name(),
         value: Math.min(capacity * 0.01, 0.25),
      });
   }
   if (hasProvinceUpgrade("TextileProsperity", data.province, save)) {
      const capacity = save.state.provinces[data.province]?.production.garments.capacity ?? 0;
      breakdown.multiply.push({
         name: ProvinceUpgrades.TextileProsperity.name(),
         value: Math.min(capacity * 0.01, 0.25),
      });
   }
   if (
      hasProvinceUpgrade("DefensiveMobilization", data.province, save) &&
      save.state.wars.some((war) => war.defender === data.province && war.actualWarScore < war.requiredWarScore)
   ) {
      breakdown.multiply.push({ name: ProvinceUpgrades.DefensiveMobilization.name(), value: 0.25 });
   }
   if (hasProvinceUpgrade("CarpathianRiches", data.province, save) && data.coreProvinces.has(data.province)) {
      const terrain = getTileTerrain(tile);
      if (terrain === "Hill" || terrain === "Mountain") {
         breakdown.multiply.push({ name: ProvinceUpgrades.CarpathianRiches.name(), value: 0.25 });
      }
   }

   if (
      hasProvinceUpgrade("CapitalsOfProsperity", data.province, save) &&
      data.coreProvinces.has(data.province) &&
      isWithinDistanceFromCapital(1, tile, save)
   ) {
      breakdown.multiply.push({ name: ProvinceUpgrades.CapitalsOfProsperity.name(), value: 0.5 });
   }
   if (hasProvinceUpgrade("ProductiveInvestment", data.province, save) && data.upgradeCount > 0) {
      breakdown.multiply.push({
         name: ProvinceUpgrades.ProductiveInvestment.name(),
         value: data.upgradeCount * 0.02,
      });
   }
   if (hasProvinceUpgrade("GranaryOfTheEmpire", data.province, save)) {
      const grainTileCount = countProvinceTiles({ core: true, goods: "grain" }, data.province, save);
      if (grainTileCount > 0) {
         breakdown.multiply.push({
            name: ProvinceUpgrades.GranaryOfTheEmpire.name(),
            value: Math.min(grainTileCount * 0.01, 0.5),
         });
      }
   }
   if (hasProvinceUpgrade("BountifulCoastlines", data.province, save) && data.coreProvinces.has(data.province)) {
      const coastalEdgeCount = getCoastalEdgeCount(tile);
      if (coastalEdgeCount > 0) {
         breakdown.multiply.push({
            name: ProvinceUpgrades.BountifulCoastlines.name(),
            value: coastalEdgeCount * 0.1,
         });
      }
   }
   if (hasProvinceUpgrade("BountifulFrontiers", data.province, save) && data.coreProvinces.has(data.province)) {
      const frontierEdgeCount = getFrontierEdgeCount(tile, save);
      if (frontierEdgeCount > 0) {
         breakdown.multiply.push({
            name: ProvinceUpgrades.BountifulFrontiers.name(),
            value: frontierEdgeCount * 0.1,
         });
      }
   }
   if (hasProvinceUpgrade("BountifulHeartland", data.province, save) && isHeartlandTile(tile, data.province, save)) {
      breakdown.multiply.push({ name: ProvinceUpgrades.BountifulHeartland.name(), value: 0.15 });
   }
   if (
      hasProvinceUpgrade("OpulentPortCities", data.province, save) &&
      data.coreProvinces.has(data.province) &&
      isCoastal(tile)
   ) {
      breakdown.multiply.push({ name: ProvinceUpgrades.OpulentPortCities.name(), value: 0.3 });
   }
   if (hasProvinceUpgrade("PaxLusitana", data.province, save) && getCurrentWars(data.province, save).length === 0) {
      breakdown.multiply.push({
         name: ProvinceUpgrades.PaxLusitana.name(),
         value: 0.2,
      });
   }
   if (data.autonomy > 0) {
      breakdown.multiply.push({ name: $t(L.Autonomy), value: -data.autonomy * 0.01 });
   }
   if (data.buildings.has("Market")) {
      breakdown.multiply.push({ name: Buildings.Market.name(), value: 0.2 });
   }
   if (data.buildings.has("TradeDistrict")) {
      breakdown.multiply.push({ name: Buildings.TradeDistrict.name(), value: 0.4 });
   }
   if (!data.coreProvinces.has(data.province)) {
      breakdown.multiply.push({ name: $t(L.NotCore), value: -0.5 });
   }
   save.state.wars.forEach((war) => {
      if (war.defender === data.province && war.casusBelli === "BarbarianRaid") {
         breakdown.multiply.push({
            name: $t(L.CurrentlyRaidedBy$1, getProvinceName(war.attacker, save)),
            value: BarbarianRaidNegativeEffect / 100,
         });
      }
   });
   const overextension = getProvinceOverextension(data.province, save).value;
   if (overextension > 0) {
      breakdown.multiply.push({ name: $t(L.Overextension), value: -overextension * 0.01 });
   }
   if (hasProvinceUpgrade("SereneVineyards", data.province, save)) {
      const stability = getProvinceStability(data.province, save).value;
      if (stability > 0) {
         breakdown.multiply.push({ name: ProvinceUpgrades.SereneVineyards.name(), value: stability * 0.01 });
      }
   }
   const terrain = getTileTerrain(tile);
   if (terrain === "Mountain") {
      breakdown.multiply.push({ name: $t(L.TerrainMountain), value: -0.1 });
   }
   if (terrain === "Hill") {
      breakdown.multiply.push({ name: $t(L.TerrainHill), value: +0.1 });
   }
   if (data.rebellion >= 10) {
      breakdown.multiply.push({ name: $t(L.Rebellion), value: -1 });
   }
   return finalizeBreakdown(breakdown);
}

export const getTileGoodsTax = cacheTile(_getTileGoodsTax);

function _getTileGoodsTax(tile: Tile, save: SaveGame): number {
   const data = save.state.tiles.get(tile);
   if (!data) {
      return 0;
   }
   const goodsTaxRate = getProvinceStat("goodsTaxRate", data.province, save) / 100;
   const goodsProduction = getTileOutput(tile, save).value;
   return goodsProduction * Price[data.goods] * goodsTaxRate;
}

export function getDistanceFromNearestCapital(tile: Tile, save: SaveGame): number {
   const data = save.state.tiles.get(tile);
   if (!data) {
      return 0;
   }
   const state = save.state.provinces[data.province];
   if (!state) {
      return 0;
   }
   let distance = MapGrid.distanceTile(tile, state.capital);
   for (const capital of state.regionalCapitals) {
      if (isRegionalCapital(capital, save) && save.state.tiles.get(capital)?.province === data.province) {
         distance = Math.min(distance, MapGrid.distanceTile(tile, capital));
      }
   }
   return distance;
}

export const getTileMaintenanceCost = cacheTileEvaluation<IValueBreakdown>((tile, save, mode) => {
   const calc = new ValueCalculation({ mode, reverse: true });
   const data = save.state.tiles.get(tile);
   if (!data) {
      return calc.finish();
   }
   const state = save.state.provinces[data.province];
   if (!state) {
      return calc.finish();
   }
   const distance = getDistanceFromNearestCapital(tile, save);
   calc
      .add(distance * MaintenanceCostPerTileDistance)
      ?.describe(
         $t(L.DistanceFromNearestCapital),
         $t(
            L.$1TilesFromNearestCapital$2GoldPerTile,
            formatNumber(distance),
            formatNumber(MaintenanceCostPerTileDistance),
         ),
      );
   if (data.culture === state.culture) {
      calc.multiply(-0.1)?.describe($t(L.DominantCulture));
   } else if (state.toleratedCultures.has(data.culture)) {
      calc.multiply(0)?.describe($t(L.ToleratedCulture));
   } else {
      calc.multiply(0.1)?.describe($t(L.MinorCulture));
   }
   if (data.religion === state.religion) {
      calc.multiply(-0.1)?.describe($t(L.DominantReligion));
   } else if (state.toleratedReligions.has(data.religion)) {
      calc.multiply(0)?.describe($t(L.ToleratedReligion));
   } else {
      calc.multiply(0.1)?.describe($t(L.MinorReligion));
   }
   if (data.buildings.has("Temple")) {
      calc.multiply(-0.2)?.describe(Buildings.Temple.name());
   }
   const unevenUpgrades =
      Math.max(data.infrastructure, data.production, data.population) -
      Math.min(data.infrastructure, data.production, data.population);
   if (unevenUpgrades > 0) {
      calc
         .multiply(unevenUpgrades * 0.1)
         ?.describe($t(L.UnevenUpgrade), $t(L.UnevenUpgradeDesc$1$2, "10%", formatNumber(unevenUpgrades)));
   }
   if (data.religion in ChristianHeresy) {
      const heresy = data.religion as ChristianHeresy;
      for (const council of ChristianHeresy[heresy].councils) {
         if (getTimedActionTimeLeft(council, data.province, save) > 0) {
            calc.multiply(EcumenicalCouncilPct)?.describe(TimedActions[council].name());
            break;
         }
      }
   }
   const stability = getProvinceStability(data.province, save).value;
   if (stability > 0) {
      calc
         .multiply(-clamp(stability, 0, 50) * 0.01)
         ?.describe($t(L.FromStability), $t(L.$1PerStabilityMax$2Reduction, "1%", "50%"));
   }
   if (hasProvinceUpgrade("CulturalEfficiency", data.province, save)) {
      const culturalCohesion = getCulturalCohesion(data.province, save);
      if (culturalCohesion > 0.5) {
         calc.multiply((0.5 - culturalCohesion) * 0.4)?.describe(ProvinceUpgrades.CulturalEfficiency.name());
      }
   }
   if (
      hasProvinceUpgrade("InlandAdministration", data.province, save) &&
      data.coreProvinces.has(data.province) &&
      !isCoastal(tile)
   ) {
      calc.multiply(-0.2)?.describe(ProvinceUpgrades.InlandAdministration.name());
   }
   if (
      hasProvinceUpgrade("CoastalLogistics", data.province, save) &&
      data.coreProvinces.has(data.province) &&
      isCoastal(tile)
   ) {
      calc.multiply(-0.2)?.describe(ProvinceUpgrades.CoastalLogistics.name());
   }
   if (
      hasProvinceUpgrade("WartimeAdministration", data.province, save) &&
      getCurrentWars(data.province, save).filter((war) => war.actualWarScore < war.requiredWarScore).length > 0
   ) {
      calc.multiply(-0.1)?.describe(ProvinceUpgrades.WartimeAdministration.name());
   }
   if (data.autonomy > 0) {
      calc.multiply(-data.autonomy * 0.005)?.describe($t(L.Autonomy));
   }
   attachTileModifierToCalculation(data.modifiers.Maintenance, calc);
   attachModifierToCalculation("TileMaintenance", calc, data.province, save);
   const overextension = getProvinceOverextension(data.province, save).value;
   if (overextension > 0) {
      calc.multiply(overextension * 0.01)?.describe($t(L.FromOverextension));
   }
   return calc.finish();
});

export const MaintenanceCostPerTileDistance = 1;

export function getTileWar(tile: Tile, save: SaveGame): IWar | undefined {
   for (const war of save.state.wars) {
      if (war.tiles.has(tile)) {
         return war;
      }
   }
   return undefined;
}

export function getTileMakeCoreCost(tile: Tile, save: SaveGame): IValueBreakdown {
   const breakdown: IValueBreakdown = makeValueBreakdown({ reverse: true });
   const data = save.state.tiles.get(tile);
   if (!data) {
      return breakdown;
   }
   const state = save.state.provinces[data.province];
   if (!state) {
      return breakdown;
   }
   const totalUpgrades = data.infrastructure + data.production + data.population;
   breakdown.add.push({
      name: $t(L.TileUpgrades),
      desc: $t(L.$1AdministrativePointsPerUpgrade, "10"),
      value: totalUpgrades * 10,
   });
   const makeCoreCount = getProvinceStat("makeCoreCount", data.province, save);
   breakdown.multiply.push({
      name: $t(L.NumberOfCoresMade),
      desc: $t(L.EachCoreMadeAdds$1OfTheBaseCost$2CoresHaveBeenMade, "1%", formatNumber(makeCoreCount)),
      value: 0.01 * makeCoreCount,
   });
   if (data.culture === state.culture) {
      breakdown.multiply.push({ name: $t(L.DominantCulture), value: -0.1 });
   } else if (state.toleratedCultures.has(data.culture)) {
      breakdown.multiply.push({ name: $t(L.ToleratedCulture), value: 0 });
   } else {
      breakdown.multiply.push({ name: $t(L.MinorCulture), value: 0.1 });
   }
   if (data.religion === state.religion) {
      breakdown.multiply.push({ name: $t(L.DominantReligion), value: -0.1 });
   } else if (state.toleratedReligions.has(data.religion)) {
      breakdown.multiply.push({ name: $t(L.ToleratedReligion), value: 0 });
   } else {
      breakdown.multiply.push({ name: $t(L.MinorReligion), value: 0.1 });
   }
   attachModifier("MakeCoreCost", breakdown, data.province, save);
   return finalizeBreakdown(breakdown);
}

export function getTileConvertCultureCost(tile: Tile, save: SaveGame): IValueBreakdown {
   const breakdown = makeValueBreakdown({ reverse: true });
   const data = save.state.tiles.get(tile);
   if (!data) {
      return breakdown;
   }
   const state = save.state.provinces[data.province];
   if (!state) {
      return breakdown;
   }
   breakdown.add.push({
      name: $t(L.TileUpgrades),
      desc: $t(L.$1DiplomaticPointsPerUpgrade, "5"),
      value: (data.infrastructure + data.production + data.population) * 5,
   });
   const count = getProvinceStat("convertCultureCount", data.province, save);
   breakdown.multiply.push({
      name: $t(L.NumberOfCultureConversions),
      desc: $t(L.CultureConversionCostGrowthDesc$1$2, "2%", formatNumber(count)),
      value: 0.02 * count,
   });
   if (state.toleratedCultures.has(data.culture)) {
      breakdown.multiply.push({ name: $t(L.ToleratedCulture), value: -0.1 });
   }
   if (data.religion === state.religion) {
      breakdown.multiply.push({ name: $t(L.DominantReligion), value: -0.1 });
   } else if (state.toleratedReligions.has(data.religion)) {
      breakdown.multiply.push({ name: $t(L.ToleratedReligion), value: 0 });
   } else {
      breakdown.multiply.push({ name: $t(L.MinorReligion), value: 0.1 });
   }
   attachModifier("CultureConversionCost", breakdown, data.province, save);
   return finalizeBreakdown(breakdown);
}

export const UpgradeBaseCost = 50;
export const UpgradeCostGrowthFactor = 1.5;

export const getTileUpgradeCost = defineValueGetter(
   (tile: Tile, resource: GovernorPower, save: SaveGame, mode: EvaluationMode = "breakdown") => {
      return getTileUpgradeCostAtCount(tile, resource, save.state.tiles.get(tile)?.upgradeCount ?? 0, save, mode);
   },
);

export function getTilePillageRefund(tile: Tile, resource: GovernorPower, save: SaveGame): number {
   const upgradeCount = save.state.tiles.get(tile)?.upgradeCount ?? 0;
   if (upgradeCount - 1 < 0) {
      return 0;
   }
   return 0.5 * getTileUpgradeCostAtCount(tile, resource, upgradeCount - 1, save, "value");
}

const getTileUpgradeCostAtCount = defineValueGetter(
   (tile: Tile, resource: GovernorPower, upgradeCount: number, save: SaveGame, mode: EvaluationMode = "breakdown") => {
      const calc = new ValueCalculation({ mode, reverse: true });
      const data = save.state.tiles.get(tile);
      if (!data) {
         return calc.finish();
      }
      const state = save.state.provinces[data.province];
      if (!state) {
         return calc.finish();
      }
      calc.add(UpgradeBaseCost)?.describe($t(L.BaseValue));
      calc
         .multiply(UpgradeCostGrowthFactor ** upgradeCount - 1)
         ?.describe(
            $t(L.TileUpgrades),
            $t(L.TileUpgradesCostDesc$1$2, formatPercent(UpgradeCostGrowthFactor - 1), formatNumber(upgradeCount)),
         );
      if (data.culture === state.culture) {
         calc.multiply(-0.1)?.describe($t(L.DominantCulture));
      } else if (state.toleratedCultures.has(data.culture)) {
         calc.multiply(0)?.describe($t(L.ToleratedCulture));
      } else {
         calc.multiply(0.1)?.describe($t(L.MinorCulture));
      }
      if (data.religion === state.religion) {
         calc.multiply(-0.1)?.describe($t(L.DominantReligion));
      } else if (state.toleratedReligions.has(data.religion)) {
         calc.multiply(0)?.describe($t(L.ToleratedReligion));
      } else {
         calc.multiply(0.1)?.describe($t(L.MinorReligion));
      }
      if (resource === "administrative") {
         attachModifierToCalculation("InfrastructureUpgradeCost", calc, data.province, save);
      }
      if (resource === "diplomatic") {
         attachModifierToCalculation("ProductionUpgradeCost", calc, data.province, save);
      }
      if (resource === "military") {
         attachModifierToCalculation("PopulationUpgradeCost", calc, data.province, save);
      }
      if (
         hasProvinceUpgrade("HighlandDevelopment", data.province, save) &&
         data.coreProvinces.has(data.province) &&
         getTileTerrain(tile) === "Hill"
      ) {
         calc.multiply(-0.2)?.describe(ProvinceUpgrades.HighlandDevelopment.name());
      }

      return calc.finish();
   },
);

export function getTileBuildingCondition(
   building: Building,
   tile: Tile,
   province: Province,
   save: SaveGame,
): IConditionBreakdown {
   const buildingConfig = Buildings[building];
   const tileData = save.state.tiles.get(tile);
   const buildingSlot = getBuildingSlot(tile, save);
   const buildingCount = tileData?.buildings.size ?? 0;
   const breakdown: ICondition[] = [
      tileIsOurCoreCondition(tile, province, save),
      {
         name: $t(L.TileHasAFreeBuildingSlot),
         desc: $t(L.UsedTotalBuildingSlots$1$2, formatNumber(buildingCount), formatNumber(buildingSlot.value)),
         value: buildingSlot.value > buildingCount,
      },
      {
         name: $t(L.NotAlreadyBuilt),
         value: !!tileData && !tileData.buildings.has(building),
      },
      ...buildingConfig.conditions(tile, save),
   ];
   const tech = getBuildingTech(building);
   if (tech) {
      breakdown.push({
         name: $t(L.$1Researched, Tech[tech].name()),
         value: hasResearched(tech, province, save),
      });
   }
   return finalizeCondition(breakdown);
}

export function getNearestTile(tilesA: Tile[], tilesB: Tile[]): [Tile, Tile] | undefined {
   let nearestTile: [Tile, Tile] | undefined;
   let nearestDistance = Number.POSITIVE_INFINITY;
   for (const tileA of tilesA) {
      for (const tileB of tilesB) {
         const distance = MapGrid.distanceTile(tileA, tileB);
         if (distance < nearestDistance) {
            nearestDistance = distance;
            nearestTile = [tileA, tileB];
         }
      }
   }
   return nearestTile ?? undefined;
}

export function getCoastalEdgeCount(tile: Tile): number {
   let result = 0;
   const point = tileToPoint(tile);
   for (let dir = 0; dir < 6; dir++) {
      const neighbor = MapGrid.getNeighbor(point, dir);
      if (MapGrid.isValid(neighbor) && !isLand(pointToTile(neighbor))) {
         result++;
      }
   }
   return result;
}

export function getFrontierEdgeCount(tile: Tile, save: SaveGame): number {
   let result = 0;
   for (const neighborPoint of MapGrid.getNeighbors(tileToPoint(tile))) {
      const neighbor = pointToTile(neighborPoint);
      if (isLand(neighbor) && !save.state.tiles.has(neighbor)) {
         result++;
      }
   }
   return result;
}

export function isHeartlandTile(tile: Tile, province: Province, save: SaveGame): boolean {
   if (!isCoreTile(tile, province, save)) {
      return false;
   }
   const neighbors = MapGrid.getNeighbors(tileToPoint(tile));
   return neighbors.length === 6 && neighbors.every((neighbor) => isCoreTile(pointToTile(neighbor), province, save));
}

export function isCoastal(tile: Tile): boolean {
   const point = tileToPoint(tile);
   for (let dir = 0; dir < 6; dir++) {
      const neighbor = MapGrid.getNeighbor(point, dir);
      if (MapGrid.isValid(neighbor) && !isLand(pointToTile(neighbor))) {
         return true;
      }
   }
   return false;
}

export function getBuildingSlot(tile: Tile, save: SaveGame): IValueBreakdown {
   const result = makeValueBreakdown();
   result.add.push({ name: $t(L.BaseValue), value: 2 });
   const data = save.state.tiles.get(tile);
   if (data) {
      attachModifier("BuildingSlot", result, data.province, save);
      if (data.buildings.has("Temple")) {
         result.add.push({ name: Buildings.Temple.name(), value: 1 });
      }
      if (
         hasProvinceUpgrade("OpulentPortCities", data.province, save) &&
         data.coreProvinces.has(data.province) &&
         isCoastal(tile)
      ) {
         result.add.push({ name: ProvinceUpgrades.OpulentPortCities.name(), value: 2 });
      }
      if (hasProvinceUpgrade("MunicipalPrivilege", data.province, save) && data.coreProvinces.has(data.province)) {
         result.add.push({ name: ProvinceUpgrades.MunicipalPrivilege.name(), value: 1 });
      }
      if (
         hasProvinceUpgrade("HarbourInfrastructure", data.province, save) &&
         data.coreProvinces.has(data.province) &&
         isCoastal(tile)
      ) {
         result.add.push({ name: ProvinceUpgrades.HarbourInfrastructure.name(), value: 1 });
      }
   }
   return finalizeBreakdown(result);
}

export function isCoreTile(tile: Tile, province: Province, save: SaveGame): boolean {
   const data = save.state.tiles.get(tile);
   return data?.province === province && data.coreProvinces.has(province);
}

export function getReligionStatus(tile: Tile, save: SaveGame): CultureReligionStatus {
   const data = save.state.tiles.get(tile);
   if (!data) {
      return "Minor";
   }
   const state = save.state.provinces[data.province];
   if (!state) {
      return "Minor";
   }
   if (data.religion === state.religion) {
      return "Dominant";
   }
   if (state.toleratedReligions.has(data.religion)) {
      return "Tolerated";
   }
   return "Minor";
}

export function getCultureStatus(tile: Tile, save: SaveGame): CultureReligionStatus {
   const data = save.state.tiles.get(tile);
   if (!data) {
      return "Minor";
   }
   const state = save.state.provinces[data.province];
   if (!state) {
      return "Minor";
   }
   if (data.culture === state.culture) {
      return "Dominant";
   }
   if (state.toleratedCultures.has(data.culture)) {
      return "Tolerated";
   }
   return "Minor";
}

export function getTileTerrain(tile: Tile): Terrain {
   return terrainOf(tile) ?? "Plain";
}
export function getProvincesByDistance(tile: Tile, save: SaveGame): Province[] {
   return entriesOf(save.state.provinces)
      .sort(([p1, d1], [p2, d2]) => {
         return MapGrid.distanceTile(d1.capital, tile) - MapGrid.distanceTile(d2.capital, tile);
      })
      .map(([p]) => p);
}

export function setTileNameOverride(tile: Tile, nameOverride: TileNameOverride, save: SaveGame): void {
   const tileData = save.state.tiles.get(tile);
   if (!tileData) {
      return;
   }
   tileData.nameOverride = nameOverride;
}

export function getTotalTileUpgrade(tile: Tile, save: SaveGame): number {
   const data = save.state.tiles.get(tile);
   if (!data) {
      return 0;
   }
   return data.infrastructure + data.production + data.population;
}

export function getTileBuildingMaintenance(tile: Tile, save: SaveGame): number {
   const tileData = save.state.tiles.get(tile);
   if (!tileData) {
      return 0;
   }
   return Array.from(tileData.buildings).reduce(
      (acc, building) => acc + getBuildingMaintenanceCost(building, tile, tileData.province, save).value,
      0,
   );
}
