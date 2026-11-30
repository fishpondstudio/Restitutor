import { $t, L } from "../../../utils/i18n";
import { Province } from "../../definitions/Province";
import type { ConditionChecks } from "../../logic/Calculation";
import { tkGovernorDeathEffect } from "../../logic/GovernorLogic";
import { isCoreTileChecks } from "../../logic/MissionLogic";
import { isTKCharacterRulerChecks } from "../../logic/TKCharacterLogic";
import { requirePeaceBetweenChecks, requireWarBetweenChecks } from "../../logic/TreatyLogic";
import { EventImage } from "../EventImages";
import type { IGameEventConfig } from "../GameEventTypes";

export const LiuZhangEvents = {
   LiuZhangEvent1: {
      name: () => $t(L.LiuYansSeal),
      desc: () => $t(L.LiuYansSealDesc),
      image: EventImage.TKRegionalAssembly,
      condition: {
         province: new Set(["LiuZhang"]),
         year: [194, Number.POSITIVE_INFINITY],
         conditions: function* (province, save): ConditionChecks {
            yield* isTKCharacterRulerChecks("LiuZhang", province, save);
         },
      },
      buttons: [
         {
            label: () => $t(L.ReceiveTheOfficersOfYi),
            resources: { administrative: 100 },
            modifiers: { Stability: { type: "add", value: 10, duration: 36 } },
         },
         {
            label: () => $t(L.ReviewTheDongzhouTroops),
            resources: { military: 100 },
            modifiers: { Manpower: { type: "multiply", value: 0.1, duration: 36 } },
         },
      ],
   },
   LiuZhangEvent2: {
      name: () => $t(L.WatchfiresAboveShu),
      desc: () => $t(L.WatchfiresAboveShuDesc),
      image: EventImage.TKMountainPassPreparation,
      condition: {
         province: new Set(["LiuZhang"]),
         annexAndCore: { ZhangLu: 5 },
      },
      buttons: [
         {
            label: () => $t(L.EscortTheLandSurveyors),
            resources: { military: 50 },
            modifiers: { LandTax: { type: "multiply", value: 0.15, duration: 36 } },
         },
         {
            label: () => $t(L.GiveTheMuleteersShelter),
            resources: { diplomatic: 50 },
            modifiers: { TradeProfit: { type: "multiply", value: 0.15, duration: 36 } },
         },
      ],
   },
   LiuZhangEvent3: {
      name: () => $t(L.TheManWhoRaisedUs),
      desc: () => $t(L.TheManWhoRaisedUsDesc),
      image: EventImage.TKMilitaryAppointments,
      condition: {
         province: new Set(["LiuZhang"]),
         year: [200, Number.POSITIVE_INFINITY],
         conditions: function* (province, save): ConditionChecks {
            yield* isTKCharacterRulerChecks("LiuZhang", province, save);
         },
      },
      buttons: [
         {
            label: () => $t(L.MusterTheDongzhouTroops),
            modifiers: {
               WarPower: { type: "multiply", value: 0.1, duration: 36 },
               Stability: { type: "add", value: -10, duration: 36 },
            },
         },
         {
            label: () => $t(L.HearTheGrievancesOfYi),
            modifiers: {
               Stability: { type: "add", value: 10, duration: 36 },
               Manpower: { type: "multiply", value: -0.1, duration: 36 },
            },
         },
      ],
   },
   LiuZhangEvent4: {
      name: () => $t(L.ThePackTrainsOfTheSouth),
      desc: () => $t(L.ThePackTrainsOfTheSouthDesc),
      image: EventImage.TKHexiRelay,
      condition: {
         province: new Set(["LiuZhang"]),
         annexAndCore: { ShiXie: 10 },
      },
      buttons: [
         {
            label: () => $t(L.LicenseTheReturningMerchants),
            resources: { gold: 1000 },
            modifiers: { TradeProfit: { type: "multiply", value: 0.2, duration: 36 } },
         },
         {
            label: () => $t(L.EnterTheRoadsideHouseholds),
            resources: { administrative: 100 },
            modifiers: { Manpower: { type: "multiply", value: 0.2, duration: 36 } },
         },
      ],
   },
   LiuZhangEvent5: {
      name: () => $t(L.PilotsOfTheEasternWaters),
      desc: () => $t(L.PilotsOfTheEasternWatersDesc),
      image: EventImage.TKRiverGarrison,
      condition: {
         province: new Set(["LiuZhang"]),
         annexAndCore: { LiuBiao: 10 },
      },
      buttons: [
         {
            label: () => $t(L.TrainPilotsForTheGrainBoats),
            resources: { diplomatic: 100 },
            modifiers: {
               TileOutput: { type: "multiply", value: 0.1, duration: 36 },
               TradeProfit: { type: "multiply", value: 0.1, duration: 36 },
            },
         },
         {
            label: () => $t(L.TrainPilotsForTheTroopBoats),
            resources: { military: 100 },
            modifiers: {
               WarPower: { type: "multiply", value: 0.1, duration: 36 },
               Manpower: { type: "multiply", value: 0.1, duration: 36 },
            },
         },
      ],
   },
   LiuZhangEvent6: {
      name: () => $t(L.AMemorialAtTheGate),
      desc: () => $t(L.AMemorialAtTheGateDesc),
      image: EventImage.TKPublicProclamation,
      condition: {
         province: new Set(["LiuZhang"]),
         year: [211, Number.POSITIVE_INFINITY],
         onMap: { LiuBei: true, ZhangLu: true },
         conditions: function* (province, save): ConditionChecks {
            yield* isCoreTileChecks(Province.LiuZhang.capital, province, save);
            yield* requirePeaceBetweenChecks(province, "LiuBei", save);
         },
      },
      buttons: [
         {
            label: () => $t(L.RideOnToWelcomeTheDelegation),
            resources: { diplomatic: 100 },
            attitudes: { LiuBei: { type: "add", value: 30, duration: 60 } },
         },
         {
            label: () => $t(L.DismountAndHearWangLei),
            resources: { military: 100 },
            modifiers: { Defense: { type: "multiply", value: 0.1, duration: 60 } },
         },
      ],
   },
   LiuZhangEvent7: {
      name: () => $t(L.AYearOfGrain),
      desc: () => $t(L.AYearOfGrainDesc),
      image: EventImage.TKYijingGranaries,
      condition: {
         province: new Set(["LiuZhang"]),
         year: [214, Number.POSITIVE_INFINITY],
         onMap: { LiuBei: true },
         conditions: function* (province, save): ConditionChecks {
            yield* isCoreTileChecks(Province.LiuZhang.capital, province, save);
            yield* requireWarBetweenChecks(province, "LiuBei", save);
         },
      },
      buttons: [
         {
            label: () => $t(L.IssueGrainToTheHouseholds),
            resources: { diplomatic: 50 },
            modifiers: {
               Stability: { type: "add", value: 10, duration: 36 },
               Defense: { type: "multiply", value: -0.1, duration: 36 },
            },
         },
         {
            label: () => $t(L.KeepTheGarrisonProvisioned),
            resources: { military: 50 },
            modifiers: {
               Defense: { type: "multiply", value: 0.1, duration: 36 },
               Stability: { type: "add", value: -10, duration: 36 },
            },
         },
      ],
   },
   LiuZhangEvent8: {
      name: () => $t(L.TheTwoSidesOfTheMountain),
      desc: () => $t(L.TheTwoSidesOfTheMountainDesc),
      image: EventImage.TKArmyProvisioning,
      condition: {
         province: new Set(["LiuZhang"]),
         annexAndCore: { ZhangLu: 10, LiJue: 5 },
      },
      buttons: [
         {
            label: () => $t(L.EndowTheMountainStoreyards),
            resources: { administrative: 100 },
            modifiers: { TileOutput: { type: "multiply", value: 0.1, duration: 60 } },
         },
         {
            label: () => $t(L.BringTheNorthernLeviesSouth),
            resources: { military: 100 },
            modifiers: { Manpower: { type: "multiply", value: 0.1, duration: 60 } },
         },
      ],
   },
   LiuZhangEvent9: {
      name: () => $t(L.ThePetitionsAtHisDoor),
      desc: () => $t(L.ThePetitionsAtHisDoorDesc),
      image: EventImage.TKJingzhouMourning,
      condition: {
         province: new Set(["LiuZhang"]),
         year: [220, Number.POSITIVE_INFINITY],
         conditions: function* (province, save): ConditionChecks {
            yield* isTKCharacterRulerChecks("LiuZhang", province, save);
         },
      },
      buttons: [
         {
            label: () => $t(L.PassTheSealToTheNextGovernor),
            custom: [tkGovernorDeathEffect("LiuZhang")],
         },
      ],
   },
   LiuZhangEvent10: {
      name: () => $t(L.WhereTheBrocadeGoes),
      desc: () => $t(L.WhereTheBrocadeGoesDesc),
      image: EventImage.TKRiverPortCommerce,
      condition: {
         province: new Set(["LiuZhang"]),
         annexAndCore: { LiuBiao: 15, ShiXie: 15 },
      },
      buttons: [
         {
            label: () => $t(L.SeatTheMagistratesAtTheRiverPort),
            modifiers: {
               ToleratedCulture: { type: "add", value: 1 },
               RegionalCapitalCount: { type: "add", value: 1 },
            },
         },
         {
            label: () => $t(L.SendTheBrocadeToTheCourt),
            resources: { mandate: 1 },
            modifiers: {
               GoverningCapacity: { type: "add", value: 100 },
            },
         },
      ],
   },
} as const satisfies Record<string, IGameEventConfig>;
