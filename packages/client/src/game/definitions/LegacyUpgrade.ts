import { $t, L } from "../../utils/i18n";
import type { IBaseModifier, Modifier } from "./Modifier";

interface IBaseLegacyUpgradeDefinition {
   requires: LegacyUpgrade[];
   position: [number, number];
}

export interface ILegacyUpgradeModifier extends IBaseLegacyUpgradeDefinition {
   modifiers: Partial<Record<Modifier, IBaseModifier>>;
}

export interface ILegacyUpgradeDefinition extends IBaseLegacyUpgradeDefinition {
   name: () => string;
   desc: () => string;
}

export class LegacyUpgradeDefinitions {
   Administrative1: ILegacyUpgradeModifier = {
      requires: [],
      position: [0, 0],
      modifiers: {
         AdministrativePoint: { type: "add", value: 1 },
      },
   } as const;
   Administrative2: ILegacyUpgradeModifier = {
      requires: ["Administrative1"],
      position: [0, 1],
      modifiers: {
         AdministrativePoint: { type: "add", value: 1 },
      },
   } as const;
   Administrative3: ILegacyUpgradeModifier = {
      requires: ["Administrative2"],
      position: [0, 2],
      modifiers: {
         AdministrativePoint: { type: "add", value: 1 },
      },
   } as const;
   Administrative4: ILegacyUpgradeModifier = {
      requires: ["Administrative3"],
      position: [0, 3],
      modifiers: {
         AdministrativePoint: { type: "add", value: 1 },
      },
   } as const;
   Administrative5: ILegacyUpgradeModifier = {
      requires: ["Administrative4"],
      position: [0, 4],
      modifiers: {
         AdministrativePoint: { type: "add", value: 1 },
      },
   } as const;
   Administrative6: ILegacyUpgradeModifier = {
      requires: ["Administrative5"],
      position: [0, 5],
      modifiers: {
         AdministrativePoint: { type: "add", value: 1 },
      },
   } as const;
   Administrative7: ILegacyUpgradeModifier = {
      requires: ["Administrative6"],
      position: [0, 6],
      modifiers: {
         AdministrativePoint: { type: "add", value: 1 },
      },
   } as const;
   Diplomatic1: ILegacyUpgradeModifier = {
      requires: ["Administrative1"],
      position: [1, 0],
      modifiers: {
         DiplomaticPoint: { type: "add", value: 1 },
      },
   } as const;
   Diplomatic2: ILegacyUpgradeModifier = {
      requires: ["Diplomatic1"],
      position: [2, 0],
      modifiers: {
         DiplomaticPoint: { type: "add", value: 1 },
      },
   } as const;
   Diplomatic3: ILegacyUpgradeModifier = {
      requires: ["Diplomatic2"],
      position: [3, 0],
      modifiers: {
         DiplomaticPoint: { type: "add", value: 1 },
      },
   } as const;
   Diplomatic4: ILegacyUpgradeModifier = {
      requires: ["Diplomatic3"],
      position: [4, 0],
      modifiers: {
         DiplomaticPoint: { type: "add", value: 1 },
      },
   } as const;
   Diplomatic5: ILegacyUpgradeModifier = {
      requires: ["Diplomatic4"],
      position: [5, 0],
      modifiers: {
         DiplomaticPoint: { type: "add", value: 1 },
      },
   } as const;
   Diplomatic6: ILegacyUpgradeModifier = {
      requires: ["Diplomatic5"],
      position: [6, 0],
      modifiers: {
         DiplomaticPoint: { type: "add", value: 1 },
      },
   } as const;
   Military1: ILegacyUpgradeModifier = {
      requires: ["Administrative1"],
      position: [-1, 0],
      modifiers: {
         MilitaryPoint: { type: "add", value: 1 },
      },
   } as const;

   Military2: ILegacyUpgradeModifier = {
      requires: ["Military1"],
      position: [-2, 0],
      modifiers: {
         MilitaryPoint: { type: "add", value: 1 },
      },
   } as const;
   Military3: ILegacyUpgradeModifier = {
      requires: ["Military2"],
      position: [-3, 0],
      modifiers: {
         MilitaryPoint: { type: "add", value: 1 },
      },
   } as const;
   Military4: ILegacyUpgradeModifier = {
      requires: ["Military3"],
      position: [-4, 0],
      modifiers: {
         MilitaryPoint: { type: "add", value: 1 },
      },
   } as const;
   Military5: ILegacyUpgradeModifier = {
      requires: ["Military4"],
      position: [-5, 0],
      modifiers: {
         MilitaryPoint: { type: "add", value: 1 },
      },
   } as const;
   Military6: ILegacyUpgradeModifier = {
      requires: ["Military5"],
      position: [-6, 0],
      modifiers: {
         MilitaryPoint: { type: "add", value: 1 },
      },
   } as const;
   Military7: ILegacyUpgradeModifier = {
      requires: ["Military6"],
      position: [-7, 0],
      modifiers: {
         MilitaryPoint: { type: "add", value: 1 },
      },
   } as const;
   GoverningCapacity1: ILegacyUpgradeModifier = {
      requires: ["Administrative2"],
      position: [1, 2],
      modifiers: {
         GoverningCapacity: { type: "add", value: 200 },
      },
   } as const;
   GoverningCapacity2: ILegacyUpgradeModifier = {
      requires: ["GoverningCapacity1"],
      position: [1, 3],
      modifiers: {
         GoverningCapacity: { type: "add", value: 200 },
      },
   } as const;
   GoverningCapacity3: ILegacyUpgradeModifier = {
      requires: ["GoverningCapacity2"],
      position: [1, 4],
      modifiers: {
         GoverningCapacity: { type: "add", value: 200 },
      },
   } as const;
   GoverningCapacity4: ILegacyUpgradeModifier = {
      requires: ["GoverningCapacity3"],
      position: [1, 5],
      modifiers: {
         GoverningCapacity: { type: "add", value: 200 },
      },
   } as const;
   GoverningCapacity5: ILegacyUpgradeModifier = {
      requires: ["GoverningCapacity4"],
      position: [1, 6],
      modifiers: {
         GoverningCapacity: { type: "add", value: 200 },
      },
   } as const;
   MakeCore1: ILegacyUpgradeModifier = {
      requires: ["ChristianityYearly1"],
      position: [3, 4],
      modifiers: {
         MakeCoreCost: { type: "multiply", value: -0.2 },
      },
   } as const;
   MakeCore2: ILegacyUpgradeModifier = {
      requires: ["MakeCore1"],
      position: [3, 5],
      modifiers: {
         MakeCoreCost: { type: "multiply", value: -0.2 },
      },
   } as const;
   MakeCore3: ILegacyUpgradeModifier = {
      requires: ["MakeCore2"],
      position: [3, 6],
      modifiers: {
         MakeCoreCost: { type: "multiply", value: -0.2 },
      },
   } as const;
   MakeCore4: ILegacyUpgradeModifier = {
      requires: ["MakeCore3"],
      position: [3, 7],
      modifiers: {
         MakeCoreCost: { type: "multiply", value: -0.2 },
      },
   } as const;
   InfrastructureUpgrade1: ILegacyUpgradeModifier = {
      requires: ["Defense1"],
      position: [5, 6],
      modifiers: {
         InfrastructureUpgradeCost: { type: "multiply", value: -0.2 },
      },
   } as const;
   Defense1: ILegacyUpgradeModifier = {
      requires: ["MakeCore1"],
      position: [4, 5],
      modifiers: {
         Defense: { type: "multiply", value: 0.1 },
      },
   } as const;
   Defense2: ILegacyUpgradeModifier = {
      requires: ["Defense1"],
      position: [4, 6],
      modifiers: {
         Defense: { type: "multiply", value: 0.1 },
      },
   } as const;
   Defense3: ILegacyUpgradeModifier = {
      requires: ["Defense2"],
      position: [4, 7],
      modifiers: {
         Defense: { type: "multiply", value: 0.1 },
      },
   } as const;
   Prestige1: ILegacyUpgradeModifier = {
      requires: ["Diplomatic1"],
      position: [2, -1],
      modifiers: {
         Prestige: { type: "multiply", value: 0.1 },
      },
   } as const;
   Prestige2: ILegacyUpgradeModifier = {
      requires: ["Prestige1"],
      position: [3, -1],
      modifiers: {
         Prestige: { type: "multiply", value: 0.1 },
      },
   } as const;
   Prestige3: ILegacyUpgradeModifier = {
      requires: ["Prestige2"],
      position: [4, -1],
      modifiers: {
         Prestige: { type: "multiply", value: 0.1 },
      },
   } as const;
   Prestige4: ILegacyUpgradeModifier = {
      requires: ["Prestige3"],
      position: [5, -1],
      modifiers: {
         Prestige: { type: "multiply", value: 0.1 },
      },
   } as const;
   Prestige5: ILegacyUpgradeModifier = {
      requires: ["Prestige4"],
      position: [6, -1],
      modifiers: {
         Prestige: { type: "multiply", value: 0.1 },
      },
   } as const;
   AttitudeOnTrade: ILegacyUpgradeDefinition = {
      requires: ["InfiltrationRate1"],
      position: [6, 5],
      name: () => $t(L.$1AttitudeForEachTrade, "+10"),
      desc: () => $t(L.EachActiveTradeWithAProvinceIncreasesItsAttitudeTowardsUsBy$1, "10"),
   } as const;
   ImproveRelationsRate1: ILegacyUpgradeModifier = {
      requires: ["ProductionUpgrade1"],
      position: [4, -2],
      modifiers: {
         ImproveRelationsRate: { type: "multiply", value: 0.5 },
      },
   } as const;
   ImproveRelationsRate2: ILegacyUpgradeModifier = {
      requires: ["ImproveRelationsRate1"],
      position: [5, -2],
      modifiers: {
         ImproveRelationsRate: { type: "multiply", value: 0.5 },
      },
   } as const;
   TileOutput1: ILegacyUpgradeModifier = {
      requires: ["Diplomatic1"],
      position: [2, 1],
      modifiers: {
         TileOutput: { type: "multiply", value: 0.1 },
      },
   } as const;
   TileOutput2: ILegacyUpgradeModifier = {
      requires: ["TileOutput1"],
      position: [3, 1],
      modifiers: {
         TileOutput: { type: "multiply", value: 0.1 },
      },
   } as const;
   TileOutput3: ILegacyUpgradeModifier = {
      requires: ["TileOutput2"],
      position: [4, 1],
      modifiers: {
         TileOutput: { type: "multiply", value: 0.1 },
      },
   } as const;
   TileOutput4: ILegacyUpgradeModifier = {
      requires: ["TileOutput3"],
      position: [5, 1],
      modifiers: {
         TileOutput: { type: "multiply", value: 0.1 },
      },
   } as const;
   TileOutput5: ILegacyUpgradeModifier = {
      requires: ["TileOutput4"],
      position: [6, 1],
      modifiers: {
         TileOutput: { type: "multiply", value: 0.1 },
      },
   } as const;
   ProductionUpgrade1: ILegacyUpgradeModifier = {
      requires: ["Prestige1"],
      position: [3, -2],
      modifiers: {
         ProductionUpgradeCost: { type: "multiply", value: -0.2 },
      },
   } as const;
   DominionPointsCapacity1: ILegacyUpgradeModifier = {
      requires: ["RangedUnitPower1"],
      position: [-4, 3],
      modifiers: {
         DominionPointsCapacity: { type: "add", value: 5 },
      },
   } as const;
   DominionPointsCapacity2: ILegacyUpgradeModifier = {
      requires: ["DominionPointsCapacity1"],
      position: [-5, 3],
      modifiers: {
         DominionPointsCapacity: { type: "add", value: 5 },
      },
   } as const;
   DominionPointsCapacity3: ILegacyUpgradeModifier = {
      requires: ["DominionPointsCapacity2"],
      position: [-6, 3],
      modifiers: {
         DominionPointsCapacity: { type: "add", value: 5 },
      },
   } as const;
   DominionPointsCapacity4: ILegacyUpgradeModifier = {
      requires: ["DominionPointsCapacity3"],
      position: [-7, 3],
      modifiers: {
         DominionPointsCapacity: { type: "add", value: 5 },
      },
   } as const;
   InfiltrationOnDeclaringWar: ILegacyUpgradeDefinition = {
      name: () => $t(L.$1InfiltrationWhenDeclaringWar, "+25"),
      desc: () => $t(L.InfiltrationOnDeclaringWarDesc$1, "+25"),
      requires: ["DominionPointsCapacity1"],
      position: [-5, 4],
   } as const;
   TruceDuration1: ILegacyUpgradeModifier = {
      requires: ["InfiltrationOnDeclaringWar"],
      position: [-6, 4],
      modifiers: {
         TruceDuration: { type: "multiply", value: -0.2 },
      },
   } as const;
   DominionPointsYearly1: ILegacyUpgradeModifier = {
      requires: ["TileOutput1"],
      position: [3, 2],
      modifiers: {
         DominionPointsYearly: { type: "multiply", value: 0.5 },
      },
   } as const;
   DominionPointsYearly2: ILegacyUpgradeModifier = {
      requires: ["DominionPointsYearly1"],
      position: [4, 2],
      modifiers: {
         DominionPointsYearly: { type: "multiply", value: 0.5 },
      },
   } as const;
   DominionPointsYearly3: ILegacyUpgradeModifier = {
      requires: ["DominionPointsYearly2"],
      position: [5, 2],
      modifiers: {
         DominionPointsYearly: { type: "multiply", value: 0.5 },
      },
   } as const;
   DominionPointsYearly4: ILegacyUpgradeModifier = {
      requires: ["DominionPointsYearly3"],
      position: [6, 2],
      modifiers: {
         DominionPointsYearly: { type: "multiply", value: 0.5 },
      },
   } as const;
   InfiltrationRate1: ILegacyUpgradeModifier = {
      requires: ["CultureConversionCost1"],
      position: [5, 4],
      modifiers: {
         InfiltrationRate: { type: "multiply", value: 0.5 },
      },
   } as const;
   InfiltrationRate2: ILegacyUpgradeModifier = {
      requires: ["InfiltrationRate1"],
      position: [6, 4],
      modifiers: {
         InfiltrationRate: { type: "multiply", value: 0.5 },
      },
   } as const;
   CultureConversionCost1: ILegacyUpgradeModifier = {
      requires: ["DominionPointsYearly1"],
      position: [4, 3],
      modifiers: {
         CultureConversionCost: { type: "multiply", value: -0.1 },
      },
   } as const;
   CultureConversionCost2: ILegacyUpgradeModifier = {
      requires: ["CultureConversionCost1"],
      position: [5, 3],
      modifiers: {
         CultureConversionCost: { type: "multiply", value: -0.1 },
      },
   } as const;
   Diplomat1: ILegacyUpgradeModifier = {
      requires: ["ProductionUpgrade1"],
      position: [4, -3],
      modifiers: {
         Diplomat: { type: "add", value: 1 },
      },
   } as const;
   Diplomat2: ILegacyUpgradeModifier = {
      requires: ["Diplomat1"],
      position: [5, -3],
      modifiers: {
         Diplomat: { type: "add", value: 1 },
      },
   } as const;
   DiplomaticRange1: ILegacyUpgradeModifier = {
      requires: ["Diplomat1"],
      position: [5, -4],
      modifiers: {
         DiplomaticRange: { type: "add", value: 5 },
      },
   } as const;
   TradeCapacity1: ILegacyUpgradeModifier = {
      requires: ["ProductionCapacity1"],
      position: [-1, -2],
      modifiers: {
         TradeCapacity: { type: "add", value: 1 },
      },
   } as const;
   TradeCapacity2: ILegacyUpgradeModifier = {
      requires: ["TradeCapacity1"],
      position: [-1, -3],
      modifiers: {
         TradeCapacity: { type: "add", value: 1 },
      },
   } as const;
   TradeCapacity3: ILegacyUpgradeModifier = {
      requires: ["TradeCapacity2"],
      position: [-1, -4],
      modifiers: {
         TradeCapacity: { type: "add", value: 1 },
      },
   } as const;
   TradeCapacity4: ILegacyUpgradeModifier = {
      requires: ["TradeCapacity3"],
      position: [-1, -5],
      modifiers: {
         TradeCapacity: { type: "add", value: 1 },
      },
   } as const;
   TradeProfitForAttitude: ILegacyUpgradeDefinition = {
      name: () => $t(L.$1TradeProfitPerPositiveAttitude, "+1%"),
      desc: () => $t(L.AttitudeTradeProfit$1, "1%"),
      requires: ["TradeProfit1"],
      position: [2, -3],
   } as const;
   Manpower1: ILegacyUpgradeModifier = {
      requires: ["TradeCapacity1"],
      position: [-2, -3],
      modifiers: {
         Manpower: { type: "multiply", value: 0.1 },
      },
   } as const;
   Manpower2: ILegacyUpgradeModifier = {
      requires: ["Manpower1"],
      position: [-2, -4],
      modifiers: {
         Manpower: { type: "multiply", value: 0.1 },
      },
   } as const;
   Manpower3: ILegacyUpgradeModifier = {
      requires: ["Manpower2"],
      position: [-2, -5],
      modifiers: {
         Manpower: { type: "multiply", value: 0.1 },
      },
   } as const;
   TileMaintenance1: ILegacyUpgradeModifier = {
      requires: ["Manpower1"],
      position: [-3, -4],
      modifiers: {
         TileMaintenance: { type: "multiply", value: -0.1 },
      },
   } as const;
   ToleratedCulture1: ILegacyUpgradeModifier = {
      requires: ["TileMaintenance1"],
      position: [-3, -5],
      modifiers: {
         ToleratedCulture: { type: "add", value: 1 },
      },
   } as const;
   ResearchCost1: ILegacyUpgradeModifier = {
      requires: ["TradeProfitForAttitude"],
      position: [3, -4],
      modifiers: {
         ResearchCost: { type: "multiply", value: -0.1 },
      },
   } as const;
   ToleratedReligion1: ILegacyUpgradeModifier = {
      requires: ["ResearchCost1"],
      position: [3, -5],
      modifiers: {
         ToleratedReligion: { type: "add", value: 1 },
      },
   } as const;
   LandTax1: ILegacyUpgradeModifier = {
      requires: ["Stability1"],
      position: [-2, 3],
      modifiers: {
         LandTax: { type: "multiply", value: 0.1 },
      },
   } as const;
   LandTax2: ILegacyUpgradeModifier = {
      requires: ["LandTax1"],
      position: [-2, 4],
      modifiers: {
         LandTax: { type: "multiply", value: 0.1 },
      },
   } as const;
   LandTax3: ILegacyUpgradeModifier = {
      requires: ["LandTax2"],
      position: [-2, 5],
      modifiers: {
         LandTax: { type: "multiply", value: 0.1 },
      },
   } as const;
   LandTax4: ILegacyUpgradeModifier = {
      requires: ["LandTax3"],
      position: [-2, 6],
      modifiers: {
         LandTax: { type: "multiply", value: 0.1 },
      },
   } as const;
   AdvisorCost1: ILegacyUpgradeModifier = {
      requires: ["RegionalCapitalCount1"],
      position: [-4, 5],
      modifiers: {
         AdvisorCost: { type: "multiply", value: -0.1 },
      },
   } as const;
   AdvisorCost2: ILegacyUpgradeModifier = {
      requires: ["AdvisorCost1"],
      position: [-4, 6],
      modifiers: {
         AdvisorCost: { type: "multiply", value: -0.1 },
      },
   } as const;
   RegionalCapitalCount1: ILegacyUpgradeModifier = {
      requires: ["LandTax1"],
      position: [-3, 4],
      modifiers: {
         RegionalCapitalCount: { type: "add", value: 1 },
      },
   } as const;
   RegionalCapitalCount2: ILegacyUpgradeModifier = {
      requires: ["RegionalCapitalCount1"],
      position: [-3, 5],
      modifiers: {
         RegionalCapitalCount: { type: "add", value: 1 },
      },
   } as const;
   RegionalCapitalCount3: ILegacyUpgradeModifier = {
      requires: ["RegionalCapitalCount2"],
      position: [-3, 6],
      modifiers: {
         RegionalCapitalCount: { type: "add", value: 1 },
      },
   } as const;
   TradeProfit1: ILegacyUpgradeModifier = {
      requires: ["ProductionCapacity1"],
      position: [1, -2],
      modifiers: {
         TradeProfit: { type: "multiply", value: 0.1 },
      },
   } as const;
   TradeProfit2: ILegacyUpgradeModifier = {
      requires: ["TradeProfit1"],
      position: [1, -3],
      modifiers: {
         TradeProfit: { type: "multiply", value: 0.1 },
      },
   } as const;
   TradeProfit3: ILegacyUpgradeModifier = {
      requires: ["TradeProfit2"],
      position: [1, -4],
      modifiers: {
         TradeProfit: { type: "multiply", value: 0.1 },
      },
   } as const;
   TradeProfit4: ILegacyUpgradeModifier = {
      requires: ["TradeProfit3"],
      position: [1, -5],
      modifiers: {
         TradeProfit: { type: "multiply", value: 0.1 },
      },
   } as const;
   BuildingSlot1: ILegacyUpgradeModifier = {
      requires: ["TradeProfitForAttitude"],
      position: [2, -4],
      modifiers: {
         BuildingSlot: { type: "add", value: 1 },
      },
   } as const;
   BuildingSlot2: ILegacyUpgradeModifier = {
      requires: ["BuildingSlot1"],
      position: [2, -5],
      modifiers: {
         BuildingSlot: { type: "add", value: 1 },
      },
   } as const;
   ChristianityYearly1: ILegacyUpgradeModifier = {
      requires: ["GoverningCapacity1"],
      position: [2, 3],
      modifiers: {
         ChristianityYearly: { type: "add", value: 1 },
      },
   } as const;
   ChristianityYearly2: ILegacyUpgradeModifier = {
      requires: ["ChristianityYearly1"],
      position: [2, 4],
      modifiers: {
         ChristianityYearly: { type: "add", value: 1 },
      },
   } as const;
   ChristianityYearly3: ILegacyUpgradeModifier = {
      requires: ["ChristianityYearly2"],
      position: [2, 5],
      modifiers: {
         ChristianityYearly: { type: "add", value: 1 },
      },
   } as const;
   ChristianityYearly4: ILegacyUpgradeModifier = {
      requires: ["ChristianityYearly3"],
      position: [2, 6],
      modifiers: {
         ChristianityYearly: { type: "add", value: 1 },
      },
   } as const;
   Stability1: ILegacyUpgradeModifier = {
      requires: ["Administrative2"],
      position: [-1, 2],
      modifiers: {
         Stability: { type: "add", value: 10 },
      },
   } as const;
   Stability2: ILegacyUpgradeModifier = {
      requires: ["Stability1"],
      position: [-1, 3],
      modifiers: {
         Stability: { type: "add", value: 10 },
      },
   } as const;
   Stability3: ILegacyUpgradeModifier = {
      requires: ["Stability2"],
      position: [-1, 4],
      modifiers: {
         Stability: { type: "add", value: 10 },
      },
   } as const;
   Stability4: ILegacyUpgradeModifier = {
      requires: ["Stability3"],
      position: [-1, 5],
      modifiers: {
         Stability: { type: "add", value: 10 },
      },
   } as const;
   Stability5: ILegacyUpgradeModifier = {
      requires: ["Stability4"],
      position: [-1, 6],
      modifiers: {
         Stability: { type: "add", value: 10 },
      },
   } as const;
   ProductionCapacity1: ILegacyUpgradeModifier = {
      requires: ["Administrative1"],
      position: [0, -1],
      modifiers: {
         ProductionCapacity: { type: "add", value: 5 },
      },
   } as const;
   ProductionCapacity2: ILegacyUpgradeModifier = {
      requires: ["ProductionCapacity1"],
      position: [0, -2],
      modifiers: {
         ProductionCapacity: { type: "add", value: 5 },
      },
   } as const;
   ProductionCapacity3: ILegacyUpgradeModifier = {
      requires: ["ProductionCapacity2"],
      position: [0, -3],
      modifiers: {
         ProductionCapacity: { type: "add", value: 5 },
      },
   } as const;
   ProductionCapacity4: ILegacyUpgradeModifier = {
      requires: ["ProductionCapacity3"],
      position: [0, -4],
      modifiers: {
         ProductionCapacity: { type: "add", value: 5 },
      },
   } as const;
   ProductionCapacity5: ILegacyUpgradeModifier = {
      requires: ["ProductionCapacity4"],
      position: [0, -5],
      modifiers: {
         ProductionCapacity: { type: "add", value: 5 },
      },
   } as const;
   ArmyMaintenance1: ILegacyUpgradeModifier = {
      requires: ["Military1"],
      position: [-2, 1],
      modifiers: {
         ArmyMaintenance: { type: "multiply", value: -0.1 },
      },
   } as const;
   InfantryUnitPower1: ILegacyUpgradeModifier = {
      requires: ["ArmyMaintenance1"],
      position: [-3, 1],
      modifiers: {
         InfantryUnitPower: { type: "multiply", value: 0.5 },
      },
   } as const;
   InfantryUnitPower2: ILegacyUpgradeModifier = {
      requires: ["InfantryUnitPower1"],
      position: [-4, 1],
      modifiers: {
         InfantryUnitPower: { type: "multiply", value: 0.5 },
      },
   } as const;
   InfantryUnitPower3: ILegacyUpgradeModifier = {
      requires: ["InfantryUnitPower2"],
      position: [-5, 1],
      modifiers: {
         InfantryUnitPower: { type: "multiply", value: 0.5 },
      },
   } as const;
   InfantryUnitPower4: ILegacyUpgradeModifier = {
      requires: ["InfantryUnitPower3"],
      position: [-6, 1],
      modifiers: {
         InfantryUnitPower: { type: "multiply", value: 0.5 },
      },
   } as const;
   InfantryUnitPower5: ILegacyUpgradeModifier = {
      requires: ["InfantryUnitPower4"],
      position: [-7, 1],
      modifiers: {
         InfantryUnitPower: { type: "multiply", value: 0.5 },
      },
   } as const;
   RangedUnitPower1: ILegacyUpgradeModifier = {
      requires: ["ArmyMaintenance1"],
      position: [-3, 2],
      modifiers: {
         RangedUnitPower: { type: "multiply", value: 0.5 },
      },
   } as const;
   RangedUnitPower2: ILegacyUpgradeModifier = {
      requires: ["RangedUnitPower1"],
      position: [-4, 2],
      modifiers: {
         RangedUnitPower: { type: "multiply", value: 0.5 },
      },
   } as const;
   RangedUnitPower3: ILegacyUpgradeModifier = {
      requires: ["RangedUnitPower2"],
      position: [-5, 2],
      modifiers: {
         RangedUnitPower: { type: "multiply", value: 0.5 },
      },
   } as const;
   RangedUnitPower4: ILegacyUpgradeModifier = {
      requires: ["RangedUnitPower3"],
      position: [-6, 2],
      modifiers: {
         RangedUnitPower: { type: "multiply", value: 0.5 },
      },
   } as const;
   RangedUnitPower5: ILegacyUpgradeModifier = {
      requires: ["RangedUnitPower4"],
      position: [-7, 2],
      modifiers: {
         RangedUnitPower: { type: "multiply", value: 0.5 },
      },
   } as const;
   CavalryUnitPower1: ILegacyUpgradeModifier = {
      requires: ["PopulationUpgrade1"],
      position: [-3, -1],
      modifiers: {
         CavalryUnitPower: { type: "multiply", value: 0.5 },
      },
   } as const;
   CavalryUnitPower2: ILegacyUpgradeModifier = {
      requires: ["CavalryUnitPower1"],
      position: [-4, -1],
      modifiers: {
         CavalryUnitPower: { type: "multiply", value: 0.5 },
      },
   } as const;
   CavalryUnitPower3: ILegacyUpgradeModifier = {
      requires: ["CavalryUnitPower2"],
      position: [-5, -1],
      modifiers: {
         CavalryUnitPower: { type: "multiply", value: 0.5 },
      },
   } as const;
   CavalryUnitPower4: ILegacyUpgradeModifier = {
      requires: ["CavalryUnitPower3"],
      position: [-6, -1],
      modifiers: {
         CavalryUnitPower: { type: "multiply", value: 0.5 },
      },
   } as const;
   CavalryUnitPower5: ILegacyUpgradeModifier = {
      requires: ["CavalryUnitPower4"],
      position: [-7, -1],
      modifiers: {
         CavalryUnitPower: { type: "multiply", value: 0.5 },
      },
   } as const;
   WarScore1: ILegacyUpgradeModifier = {
      requires: ["PopulationUpgrade1"],
      position: [-3, -2],
      modifiers: {
         WarScore: { type: "multiply", value: -0.1 },
      },
   } as const;
   WarPower1: ILegacyUpgradeModifier = {
      requires: ["WarScore1"],
      position: [-4, -2],
      modifiers: {
         WarPower: { type: "multiply", value: 0.1 },
      },
   } as const;
   WarPower2: ILegacyUpgradeModifier = {
      requires: ["WarPower1"],
      position: [-5, -2],
      modifiers: {
         WarPower: { type: "multiply", value: 0.1 },
      },
   } as const;
   WarPower3: ILegacyUpgradeModifier = {
      requires: ["WarPower2"],
      position: [-6, -2],
      modifiers: {
         WarPower: { type: "multiply", value: 0.1 },
      },
   } as const;
   WarPower4: ILegacyUpgradeModifier = {
      requires: ["WarPower3"],
      position: [-7, -2],
      modifiers: {
         WarPower: { type: "multiply", value: 0.1 },
      },
   } as const;
   PopulationUpgrade1: ILegacyUpgradeModifier = {
      requires: ["Military1"],
      position: [-2, -1],
      modifiers: {
         PopulationUpgradeCost: { type: "multiply", value: -0.2 },
      },
   } as const;
   StartingGeneralSkillPoint1: ILegacyUpgradeModifier = {
      requires: ["WarScore1"],
      position: [-4, -3],
      modifiers: {
         StartingGeneralSkillPoint: { type: "add", value: 2 },
      },
   } as const;
   StartingGeneralSkillPoint2: ILegacyUpgradeModifier = {
      requires: ["StartingGeneralSkillPoint1"],
      position: [-5, -3],
      modifiers: {
         StartingGeneralSkillPoint: { type: "add", value: 2 },
      },
   } as const;
   StartingGeneralSkillPoint3: ILegacyUpgradeModifier = {
      requires: ["StartingGeneralSkillPoint2"],
      position: [-6, -3],
      modifiers: {
         StartingGeneralSkillPoint: { type: "add", value: 2 },
      },
   } as const;
   StartingGeneralSkillPoint4: ILegacyUpgradeModifier = {
      requires: ["StartingGeneralSkillPoint3"],
      position: [-7, -3],
      modifiers: {
         StartingGeneralSkillPoint: { type: "add", value: 2 },
      },
   } as const;
}

export type LegacyUpgrade = keyof LegacyUpgradeDefinitions;
export const LegacyUpgrades = new LegacyUpgradeDefinitions();
