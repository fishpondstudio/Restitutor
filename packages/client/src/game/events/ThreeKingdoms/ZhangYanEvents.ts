import { $t, L } from "../../../utils/i18n";
import type { ConditionChecks } from "../../logic/Calculation";
import { tkGovernorDeathEffect } from "../../logic/GovernorLogic";
import { isTKCharacterRulerChecks } from "../../logic/TKCharacterLogic";
import { requirePeaceBetweenChecks } from "../../logic/TreatyLogic";
import { EventImage } from "../EventImages";
import type { IGameEventConfig } from "../GameEventTypes";

export const ZhangYanEvents = {
   ZhangYanEvent1: {
      name: () => $t(L.TheBlackMountainConfederacy),
      desc: () => $t(L.TheBlackMountainConfederacyDesc),
      image: EventImage.TKZhangYanBlackMountains,
      condition: {
         province: new Set(["ZhangYan"]),
         conditions: function* (province, save): ConditionChecks {
            yield* isTKCharacterRulerChecks("ZhangYan", province, save);
         },
      },
      buttons: [
         {
            label: () => $t(L.MusterTheMountainBandsForWar),
            resources: { military: 50 },
            modifiers: { Manpower: { type: "multiply", value: 0.1, duration: 36 } },
         },
         {
            label: () => $t(L.RegisterTheValleysUnderOurSeal),
            resources: { administrative: 50 },
            modifiers: { Stability: { type: "add", value: 10, duration: 36 } },
         },
      ],
   },
   ZhangYanEvent2: {
      name: () => $t(L.EnvoysFromYouzhou),
      desc: () => $t(L.EnvoysFromYouzhouDesc),
      image: EventImage.TKAllianceGathering,
      condition: {
         province: new Set(["ZhangYan"]),
         year: [196, Number.POSITIVE_INFINITY],
         onMap: { GongsunZan: true, YuanShao: true },
         conditions: function* (province, save): ConditionChecks {
            yield* isTKCharacterRulerChecks("ZhangYan", province, save);
            yield* requirePeaceBetweenChecks(province, "GongsunZan", save);
         },
      },
      buttons: [
         {
            label: () => $t(L.SwearAMountainPactWithGongsunZan),
            resources: { diplomatic: 50 },
            casusBelli: { YuanShao: { casusBelli: "ConquestMission", duration: 60 } },
            attitudes: {
               GongsunZan: { type: "add", value: 30, duration: 60 },
               YuanShao: { type: "add", value: -30, duration: 60 },
            },
         },
         {
            label: () => $t(L.FortifyTheRidgesAndWatchBothLords),
            resources: { military: 50 },
            modifiers: {
               Defense: { type: "multiply", value: 0.1, duration: 36 },
               Stability: { type: "add", value: 10, duration: 36 },
            },
         },
      ],
   },
   ZhangYanEvent3: {
      name: () => $t(L.DownFromTheRidges),
      desc: () => $t(L.DownFromTheRidgesDesc),
      image: EventImage.TKAgriculturalSurvey,
      condition: {
         province: new Set(["ZhangYan"]),
         annexAndCore: { YuanShao: 4 },
      },
      buttons: [
         {
            label: () => $t(L.SeizeTheGrainOfTheNorthernPlains),
            resources: { administrative: 100 },
            modifiers: { TileOutput: { type: "multiply", value: 0.1, duration: 36 } },
         },
         {
            label: () => $t(L.EnrollThePlainVillagesIntoOurLevy),
            resources: { military: 100 },
            modifiers: { Manpower: { type: "multiply", value: 0.1, duration: 36 } },
         },
      ],
   },
   ZhangYanEvent4: {
      name: () => $t(L.TheSmokeOverYijing),
      desc: () => $t(L.TheSmokeOverYijingDesc),
      image: EventImage.TKZhangYanYijingSmoke,
      condition: {
         province: new Set(["ZhangYan"]),
         year: [199, Number.POSITIVE_INFINITY],
         onMap: { GongsunZan: true, YuanShao: true },
         conditions: function* (province, save): ConditionChecks {
            yield* isTKCharacterRulerChecks("ZhangYan", province, save);
            yield* requirePeaceBetweenChecks(province, "GongsunZan", save);
         },
      },
      buttons: [
         {
            label: () => $t(L.DriveOurColumnsTowardYijing),
            resources: { military: 50 },
            modifiers: { WarPower: { type: "multiply", value: 0.1, duration: 36 } },
            attitudes: {
               GongsunZan: { type: "add", value: 20, duration: 60 },
               YuanShao: { type: "add", value: -20, duration: 60 },
            },
         },
         {
            label: () => $t(L.WithdrawOurBannersToTheTaihang),
            resources: { administrative: 50 },
            modifiers: { Defense: { type: "multiply", value: 0.1, duration: 36 } },
         },
      ],
   },
   ZhangYanEvent5: {
      name: () => $t(L.BothSlopesOfTheTaihang),
      desc: () => $t(L.BothSlopesOfTheTaihangDesc),
      image: EventImage.TKMountainReconciliation,
      condition: {
         province: new Set(["ZhangYan"]),
         annexAndCore: { ZhangYang: 6 },
      },
      buttons: [
         {
            label: () => $t(L.TaxTheSaltAndIronOfTheValleys),
            resources: { administrative: 100 },
            modifiers: { LandTax: { type: "multiply", value: 0.1, duration: 36 } },
         },
         {
            label: () => $t(L.GarrisonTheWesternMountainPasses),
            resources: { military: 100 },
            modifiers: { Defense: { type: "multiply", value: 0.1, duration: 36 } },
         },
      ],
   },
   ZhangYanEvent6: {
      name: () => $t(L.MastersOfYeAndJi),
      desc: () => $t(L.MastersOfYeAndJiDesc),
      image: EventImage.TKDistrictIntegration,
      condition: {
         province: new Set(["ZhangYan"]),
         annexAndCore: { YuanShao: Number.POSITIVE_INFINITY },
      },
      buttons: [
         {
            label: () => $t(L.StaffYesHallsWithOurOwnClerks),
            resources: { administrative: 100 },
            modifiers: { GoverningCapacity: { type: "add", value: 50 } },
         },
         {
            label: () => $t(L.TurnThePlainsGarrisonsIntoOurArmy),
            resources: { military: 100 },
            modifiers: { GoverningCapacity: { type: "add", value: 50 } },
         },
      ],
   },
   ZhangYanEvent7: {
      name: () => $t(L.TheSealOfAnguo),
      desc: () => $t(L.CaoCaoOffersZhangYanAPatentDesc),
      image: EventImage.TKZhangYanAnguoPatent,
      condition: {
         province: new Set(["ZhangYan"]),
         year: [205, Number.POSITIVE_INFINITY],
         onMap: { CaoCao: true },
         conditions: function* (province, save): ConditionChecks {
            yield* isTKCharacterRulerChecks("ZhangYan", province, save);
            yield* requirePeaceBetweenChecks(province, "CaoCao", save);
         },
      },
      buttons: [
         {
            label: () => $t(L.AcceptCaoCaosPatentOfAnguo),
            resources: { diplomatic: 50, consulPoint: 2 },
            attitudes: { CaoCao: { type: "add", value: 30, duration: 60 } },
         },
         {
            label: () => $t(L.RefuseTheSealAndKeepTheHillsFree),
            resources: { military: 50, generalSkillPoint: 2 },
            modifiers: { WarPower: { type: "multiply", value: 0.1, duration: 36 } },
            attitudes: { CaoCao: { type: "add", value: -30, duration: 60 } },
         },
      ],
   },
   ZhangYanEvent8: {
      name: () => $t(L.ToTheBohaiShore),
      desc: () => $t(L.ToTheBohaiShoreDesc),
      image: EventImage.TKCoastalShipping,
      condition: {
         province: new Set(["ZhangYan"]),
         annexAndCore: { GongsunZan: 6, KongRong: 4 },
      },
      buttons: [
         {
            label: () => $t(L.CharterMerchantSailsOnTheBohai),
            modifiers: {
               TradeCapacity: { type: "add", value: 1 },
               TradeProfit: { type: "multiply", value: 0.1, duration: 60 },
            },
         },
         {
            label: () => $t(L.BuildShipyardsAndCoastalWorkshops),
            modifiers: {
               ProductionCapacity: { type: "add", value: 5 },
               TileOutput: { type: "multiply", value: 0.1, duration: 60 },
            },
         },
      ],
   },
   ZhangYanEvent9: {
      name: () => $t(L.TheNameOfZhangNiujue),
      desc: () => $t(L.TheNameOfZhangNiujueDesc),
      image: EventImage.TKMourningDispatches,
      condition: {
         province: new Set(["ZhangYan"]),
         year: [210, Number.POSITIVE_INFINITY],
         conditions: function* (province, save): ConditionChecks {
            yield* isTKCharacterRulerChecks("ZhangYan", province, save);
         },
      },
      buttons: [
         {
            label: () => $t(L.HonorHisNameAndCarryTheSealOn),
            custom: [tkGovernorDeathEffect("ZhangYan")],
         },
      ],
   },
   ZhangYanEvent10: {
      name: () => $t(L.FromTheMountainsToTheYellowRiver),
      desc: () => $t(L.FromTheMountainsToTheYellowRiverDesc),
      image: EventImage.TKNorthernConsolidation,
      condition: {
         province: new Set(["ZhangYan"]),
         annexAndCore: {
            CaoCao: Number.POSITIVE_INFINITY,
            LuBu: Number.POSITIVE_INFINITY,
            ZhangYang: Number.POSITIVE_INFINITY,
         },
      },
      buttons: [
         {
            label: () => $t(L.CharterARevenueBureauForTheNorth),
            modifiers: {
               GoverningCapacity: { type: "add", value: 100 },
               LandTax: { type: "multiply", value: 0.1 },
            },
         },
         {
            label: () => $t(L.RaisePermanentNorthernArmies),
            modifiers: {
               GoverningCapacity: { type: "add", value: 100 },
               Manpower: { type: "multiply", value: 0.1 },
            },
         },
         {
            label: () => $t(L.SeatASecondCourtOnThePlains),
            modifiers: {
               GoverningCapacity: { type: "add", value: 100 },
               RegionalCapitalCount: { type: "add", value: 1 },
            },
         },
      ],
   },
} as const satisfies Record<string, IGameEventConfig>;
