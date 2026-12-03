import { $t, L } from "../../../utils/i18n";
import type { ConditionChecks } from "../../logic/Calculation";
import { tkGovernorDeathEffect } from "../../logic/GovernorLogic";
import { isTKCharacterRulerChecks } from "../../logic/TKCharacterLogic";
import { requirePeaceBetweenChecks } from "../../logic/TreatyLogic";
import { EventImage } from "../EventImages";
import type { IGameEventConfig } from "../GameEventTypes";

export const ShiXieEvents = {
   ShiXieEvent1: {
      name: () => $t(L.FourBrothersOfJiaozhou),
      desc: () => $t(L.FourBrothersOfJiaozhouDesc),
      image: EventImage.TKShiXieLuyLauProcession,
      condition: {
         province: new Set(["ShiXie"]),
         conditions: function* (province, save): ConditionChecks {
            yield* isTKCharacterRulerChecks("ShiXie", province, save);
         },
      },
      buttons: [
         {
            label: () => $t(L.ConfirmOurBrothersInTheirPosts),
            resources: { administrative: 50 },
            modifiers: { Stability: { type: "add", value: 10, duration: 36 } },
         },
         {
            label: () => $t(L.WelcomeTheSouthSeaMerchants),
            resources: { diplomatic: 50 },
            modifiers: { TileOutput: { type: "multiply", value: 0.1, duration: 36 } },
         },
      ],
   },
   ShiXieEvent2: {
      name: () => $t(L.ThePearlWharvesOfNanhai),
      desc: () => $t(L.ThePearlWharvesOfNanhaiDesc),
      image: EventImage.TKRiverPortCommerce,
      condition: {
         province: new Set(["ShiXie"]),
         annexAndCore: { LiuYao: 5 },
      },
      buttons: [
         {
            label: () => $t(L.LicenseThePearlAndSpiceWharves),
            resources: { diplomatic: 50 },
            modifiers: {
               TradeProfit: { type: "multiply", value: 0.1, duration: 60 },
               TileOutput: { type: "multiply", value: 0.1, duration: 60 },
            },
         },
         {
            label: () => $t(L.EnrollTheCoastalHouseholds),
            resources: { military: 50 },
            modifiers: {
               Manpower: { type: "multiply", value: 0.1, duration: 60 },
               WarPower: { type: "multiply", value: 0.1, duration: 60 },
            },
         },
      ],
   },
   ShiXieEvent3: {
      name: () => $t(L.ScholarsAtLuyLau),
      desc: () => $t(L.ScholarsAtLuyLauDesc),
      image: EventImage.TKScholarlyPatronage,
      condition: {
         province: new Set(["ShiXie"]),
         year: [197, Number.POSITIVE_INFINITY],
         conditions: function* (province, save): ConditionChecks {
            yield* isTKCharacterRulerChecks("ShiXie", province, save);
         },
      },
      buttons: [
         {
            label: () => $t(L.EndowLecturesOnTheClassics),
            resources: { administrative: 50 },
            modifiers: { AdministrativePoint: { type: "add", value: 1, duration: 60 } },
         },
         {
            label: () => $t(L.EmployTheNorthernClerksAtCourt),
            resources: { diplomatic: 50 },
            modifiers: { DiplomaticPoint: { type: "add", value: 1, duration: 60 } },
         },
      ],
   },
   ShiXieEvent4: {
      name: () => $t(L.NorthOfTheFiveRidges),
      desc: () => $t(L.NorthOfTheFiveRidgesDesc),
      image: EventImage.TKMountainPassPreparation,
      condition: {
         province: new Set(["ShiXie"]),
         annexAndCore: { LiuBiao: 5 },
      },
      buttons: [
         {
            label: () => $t(L.OpenTheRidgeRoadsToGrainCarts),
            resources: { administrative: 100 },
            modifiers: { TileOutput: { type: "multiply", value: 0.1, duration: 36 } },
         },
         {
            label: () => $t(L.RaiseLeviesAlongTheFiveRidges),
            resources: { military: 100 },
            modifiers: { Manpower: { type: "multiply", value: 0.1, duration: 36 } },
         },
      ],
   },
   ShiXieEvent5: {
      name: () => $t(L.TwoEnvoysInTheSouth),
      desc: () => $t(L.TwoEnvoysInTheSouthDesc),
      image: EventImage.TKShiXieTwoEnvoys,
      condition: {
         province: new Set(["ShiXie"]),
         year: [203, Number.POSITIVE_INFINITY],
         onMap: { LiuBiao: true, CaoCao: true },
         conditions: function* (province, save): ConditionChecks {
            yield* isTKCharacterRulerChecks("ShiXie", province, save);
            yield* requirePeaceBetweenChecks(province, "LiuBiao", save);
         },
      },
      buttons: [
         {
            label: () => $t(L.AcceptTheImperialSealFromXu),
            resources: { consulPoint: 2 },
            attitudes: { CaoCao: { type: "add", value: 30, duration: 60 } },
            casusBelli: { LiuBiao: { casusBelli: "ConquestMission", duration: 60 } },
         },
         {
            label: () => $t(L.ReceiveLiuBiaosEnvoyInPeace),
            resources: { diplomatic: 100 },
            attitudes: { LiuBiao: { type: "add", value: 30, duration: 60 } },
         },
      ],
   },
   ShiXieEvent6: {
      name: () => $t(L.TheHighlandRoadToZangke),
      desc: () => $t(L.TheHighlandRoadToZangkeDesc),
      image: EventImage.TKMountainReconciliation,
      condition: {
         province: new Set(["ShiXie"]),
         annexAndCore: { LiuZhang: 5 },
      },
      buttons: [
         {
            label: () => $t(L.WorkTheHighlandMinesAndSaltWells),
            resources: { administrative: 100 },
            modifiers: {
               LandTax: { type: "multiply", value: 0.1, duration: 60 },
               TileOutput: { type: "multiply", value: 0.1, duration: 60 },
            },
         },
         {
            label: () => $t(L.EnlistHillGuidesAndReportToCourt),
            resources: { military: 100, generalSkillPoint: 2, consulPoint: 2 },
         },
      ],
   },
   ShiXieEvent7: {
      name: () => $t(L.TributeOfPearlsAndIvory),
      desc: () => $t(L.TributeOfPearlsAndIvoryDesc),
      image: EventImage.TKShiXieSouthernTribute,
      condition: {
         province: new Set(["ShiXie"]),
         year: [210, Number.POSITIVE_INFINITY],
         onMap: { SunCe: true },
         conditions: function* (province, save): ConditionChecks {
            yield* isTKCharacterRulerChecks("ShiXie", province, save);
            yield* requirePeaceBetweenChecks(province, "SunCe", save);
         },
      },
      buttons: [
         {
            label: () => $t(L.SendPearlsAndSpiceToJiangdong),
            resources: { gold: -500, diplomatic: 100 },
            attitudes: { SunCe: { type: "add", value: 40, duration: 60 } },
            modifiers: { TradeProfit: { type: "multiply", value: 0.15, duration: 60 } },
         },
         {
            label: () => $t(L.TurnBuZhiAwayAndKeepOurCoin),
            resources: { military: 100 },
            modifiers: { Defense: { type: "multiply", value: 0.15, duration: 60 } },
            attitudes: { SunCe: { type: "add", value: -20, duration: 60 } },
         },
      ],
   },
   ShiXieEvent8: {
      name: () => $t(L.FromLuyLauToTheYangtze),
      desc: () => $t(L.FromLuyLauToTheYangtzeDesc),
      image: EventImage.TKSouthernConsolidation,
      condition: {
         province: new Set(["ShiXie"]),
         annexAndCore: { LiuYao: 10, SunCe: Number.POSITIVE_INFINITY },
      },
      buttons: [
         {
            label: () => $t(L.CharterTheSouthernSeaLanes),
            modifiers: {
               TradeCapacity: { type: "add", value: 1 },
               TradeProfit: { type: "multiply", value: 0.1, duration: 60 },
            },
         },
         {
            label: () => $t(L.BuildShipyardsAlongTheCoast),
            modifiers: {
               ProductionCapacity: { type: "add", value: 5 },
               TileOutput: { type: "multiply", value: 0.1, duration: 60 },
            },
         },
      ],
   },
   ShiXieEvent9: {
      name: () => $t(L.IncenseBesideTheCarriage),
      desc: () => $t(L.IncenseBesideTheCarriageDesc),
      image: EventImage.TKShiXieIncenseMourning,
      condition: {
         province: new Set(["ShiXie"]),
         year: [226, Number.POSITIVE_INFINITY],
         conditions: function* (province, save): ConditionChecks {
            yield* isTKCharacterRulerChecks("ShiXie", province, save);
         },
      },
      buttons: [
         {
            label: () => $t(L.BurnIncenseForTheOldGovernor),
            custom: [tkGovernorDeathEffect("ShiXie")],
         },
      ],
   },
   ShiXieEvent10: {
      name: () => $t(L.MasterOfTheSouthernRivers),
      desc: () => $t(L.MasterOfTheSouthernRiversDesc),
      image: EventImage.TKRegionalAssembly,
      condition: {
         province: new Set(["ShiXie"]),
         annexAndCore: { LiuBiao: 15, LiuZhang: 15 },
      },
      buttons: [
         {
            label: () => $t(L.SeatANorthernCourtOnTheYangtze),
            modifiers: {
               GoverningCapacity: { type: "add", value: 100 },
               RegionalCapitalCount: { type: "add", value: 1 },
            },
         },
         {
            label: () => $t(L.BindTheSouthernPeoplesUnderOurLaw),
            modifiers: {
               GoverningCapacity: { type: "add", value: 100 },
               ToleratedCulture: { type: "add", value: 1 },
            },
         },
         {
            label: () => $t(L.OpenABureauOfSouthernCommerce),
            modifiers: {
               GoverningCapacity: { type: "add", value: 100 },
               TradeProfit: { type: "multiply", value: 0.1 },
            },
         },
      ],
   },
} as const satisfies Record<string, IGameEventConfig>;
