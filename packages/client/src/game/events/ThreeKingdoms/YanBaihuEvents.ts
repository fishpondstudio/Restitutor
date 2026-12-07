import { $t, L } from "../../../utils/i18n";
import type { ConditionChecks } from "../../logic/Calculation";
import { tkGovernorDeathEffect } from "../../logic/GovernorLogic";
import { isTKCharacterRulerChecks } from "../../logic/TKCharacterLogic";
import { requirePeaceBetweenChecks } from "../../logic/TreatyLogic";
import { EventImage } from "../EventImages";
import type { IGameEventConfig } from "../GameEventTypes";

export const YanBaihuEvents = {
   YanBaihuEvent1: {
      name: () => $t(L.KingOfVirtueOfEasternWu),
      desc: () => $t(L.KingOfVirtueOfEasternWuDesc),
      image: EventImage.TKYanBaihuWuStockade,
      condition: {
         province: new Set(["YanBaihu"]),
         conditions: function* (province, save): ConditionChecks {
            yield* isTKCharacterRulerChecks("YanBaihu", province, save);
         },
      },
      buttons: [
         {
            label: () => $t(L.MusterTheHillClansUnderOurBanner),
            resources: { military: 50 },
            modifiers: { Manpower: { type: "multiply", value: 0.1, duration: 36 } },
         },
         {
            label: () => $t(L.ShareDuesWithTheLocalStrongmen),
            resources: { administrative: 50 },
            modifiers: { Stability: { type: "add", value: 10, duration: 36 } },
         },
      ],
   },
   YanBaihuEvent2: {
      name: () => $t(L.YanYuRidesNorth),
      desc: () => $t(L.YanYuRidesNorthDesc),
      image: EventImage.TKYanBaihuYanYuDeparture,
      condition: {
         province: new Set(["YanBaihu"]),
         year: [195, Number.POSITIVE_INFINITY],
         onMap: { SunCe: true },
         conditions: function* (province, save): ConditionChecks {
            yield* isTKCharacterRulerChecks("YanBaihu", province, save);
            yield* requirePeaceBetweenChecks(province, "SunCe", save);
         },
      },
      buttons: [
         {
            label: () => $t(L.SendYanYuToDemandHalfJiangdong),
            modifiers: { WarPower: { type: "multiply", value: 0.1, duration: 36 } },
            casusBelli: { SunCe: { casusBelli: "ConquestMission", duration: 60 } },
            attitudes: { SunCe: { type: "add", value: -20, duration: 60 } },
         },
         {
            label: () => $t(L.KeepYanYuAndFortifyTheHillPasses),
            resources: { military: 50 },
            modifiers: { Defense: { type: "multiply", value: 0.1, duration: 36 } },
         },
      ],
   },
   YanBaihuEvent3: {
      name: () => $t(L.AcrossTheQiantang),
      desc: () => $t(L.AcrossTheQiantangDesc),
      image: EventImage.TKAllianceGathering,
      condition: {
         province: new Set(["YanBaihu"]),
         year: [196, Number.POSITIVE_INFINITY],
         onMap: { WangLang: true },
         conditions: function* (province, save): ConditionChecks {
            yield* isTKCharacterRulerChecks("YanBaihu", province, save);
            yield* requirePeaceBetweenChecks(province, "WangLang", save);
         },
      },
      buttons: [
         {
            label: () => $t(L.SeekASouthernPactWithWangLang),
            resources: { diplomatic: 50 },
            modifiers: { Stability: { type: "add", value: 10, duration: 36 } },
            attitudes: { WangLang: { type: "add", value: 30, duration: 60 } },
         },
         {
            label: () => $t(L.RaidKuaijisGranariesBeforeHeMoves),
            resources: { military: 50 },
            modifiers: { Defense: { type: "multiply", value: 0.1, duration: 36 } },
            casusBelli: { WangLang: { casusBelli: "ConquestMission", duration: 60 } },
            attitudes: { WangLang: { type: "add", value: -30, duration: 60 } },
         },
      ],
   },
   YanBaihuEvent4: {
      name: () => $t(L.BreakTheLittleConqueror),
      desc: () => $t(L.BreakTheLittleConquerorDesc),
      image: EventImage.TKRiverGarrison,
      condition: {
         province: new Set(["YanBaihu"]),
         annexAndCore: { SunCe: 3 },
      },
      buttons: [
         {
            label: () => $t(L.TurnSunCesCampsIntoOurGarrisons),
            resources: { military: 100 },
            modifiers: { Manpower: { type: "multiply", value: 0.1, duration: 36 } },
         },
         {
            label: () => $t(L.SeizeTheRiverGrainForOurVillages),
            resources: { administrative: 100 },
            modifiers: { TileOutput: { type: "multiply", value: 0.1, duration: 36 } },
         },
      ],
   },
   YanBaihuEvent5: {
      name: () => $t(L.TheAmbushInTheHillsOfYuhang),
      desc: () => $t(L.TheAmbushInTheHillsOfYuhangDesc),
      image: EventImage.TKYanBaihuYuhangPines,
      condition: {
         province: new Set(["YanBaihu"]),
         year: [197, Number.POSITIVE_INFINITY],
         conditions: function* (province, save): ConditionChecks {
            yield* isTKCharacterRulerChecks("YanBaihu", province, save);
         },
      },
      buttons: [
         {
            label: () => $t(L.CarryTheWhiteTigersSealOnward),
            custom: [tkGovernorDeathEffect("YanBaihu")],
         },
      ],
   },
   YanBaihuEvent6: {
      name: () => $t(L.TheSouthernShoreOfKuaiji),
      desc: () => $t(L.TheSouthernShoreOfKuaijiDesc),
      image: EventImage.TKDistrictIntegration,
      condition: {
         province: new Set(["YanBaihu"]),
         annexAndCore: { WangLang: 5 },
      },
      buttons: [
         {
            label: () => $t(L.TaxTheRichEstatesOfShanyin),
            resources: { administrative: 100 },
            modifiers: { LandTax: { type: "multiply", value: 0.1, duration: 36 } },
         },
         {
            label: () => $t(L.RecruitFromKuaijisHillCounties),
            resources: { military: 100 },
            modifiers: { Manpower: { type: "multiply", value: 0.1, duration: 36 } },
         },
      ],
   },
   YanBaihuEvent7: {
      name: () => $t(L.LordOfTheShanyueHills),
      desc: () => $t(L.LordOfTheShanyueHillsDesc),
      image: EventImage.TKMountainReconciliation,
      condition: {
         province: new Set(["YanBaihu"]),
         annexAndCore: { LiuYao: 8 },
      },
      buttons: [
         {
            label: () => $t(L.BringTheHillHeadmenIntoOurOffices),
            resources: { administrative: 100 },
            modifiers: { GoverningCapacity: { type: "add", value: 50 } },
         },
         {
            label: () => $t(L.FormMountainBrigadesForOurMarches),
            resources: { military: 100 },
            modifiers: { GoverningCapacity: { type: "add", value: 50 } },
         },
      ],
   },
   YanBaihuEvent8: {
      name: () => $t(L.HarborsFromDongyeToWu),
      desc: () => $t(L.HarborsFromDongyeToWuDesc),
      image: EventImage.TKCoastalShipping,
      condition: {
         province: new Set(["YanBaihu"]),
         annexAndCore: { SunCe: Number.POSITIVE_INFINITY, WangLang: Number.POSITIVE_INFINITY },
      },
      buttons: [
         {
            label: () => $t(L.CharterMerchantJunksAlongTheCoast),
            modifiers: {
               TradeCapacity: { type: "add", value: 1 },
               TradeProfit: { type: "multiply", value: 0.1, duration: 60 },
            },
         },
         {
            label: () => $t(L.TurnTheCoastalBaysIntoShipyards),
            modifiers: {
               ProductionCapacity: { type: "add", value: 5 },
               TileOutput: { type: "multiply", value: 0.1, duration: 60 },
            },
         },
      ],
   },
   YanBaihuEvent9: {
      name: () => $t(L.AcrossTheYangtze),
      desc: () => $t(L.AcrossTheYangtzeDesc),
      image: EventImage.TKArmyProvisioning,
      condition: {
         province: new Set(["YanBaihu"]),
         annexAndCore: { YuanShu: 5, TaoQian: 5 },
      },
      buttons: [
         {
            label: () => $t(L.FillOurWarDepotsNorthOfTheRiver),
            resources: { military: 100 },
            modifiers: { WarPower: { type: "multiply", value: 0.15, duration: 60 } },
         },
         {
            label: () => $t(L.SurveyTheNorthernPlainsForRevenue),
            resources: { administrative: 100 },
            modifiers: { LandTax: { type: "multiply", value: 0.15, duration: 60 } },
         },
      ],
   },
   YanBaihuEvent10: {
      name: () => $t(L.ATigerOnTheNorthernPlains),
      desc: () => $t(L.ATigerOnTheNorthernPlainsDesc),
      image: EventImage.TKNorthernConsolidation,
      condition: {
         province: new Set(["YanBaihu"]),
         annexAndCore: {
            YuanShu: Number.POSITIVE_INFINITY,
            TaoQian: Number.POSITIVE_INFINITY,
            CaoCao: Number.POSITIVE_INFINITY,
         },
      },
      buttons: [
         {
            label: () => $t(L.CharterANorthernRevenueBureau),
            modifiers: {
               GoverningCapacity: { type: "add", value: 100 },
               LandTax: { type: "multiply", value: 0.1 },
            },
         },
         {
            label: () => $t(L.RaisePermanentNorthernLevies),
            modifiers: {
               GoverningCapacity: { type: "add", value: 100 },
               Manpower: { type: "multiply", value: 0.1 },
            },
         },
         {
            label: () => $t(L.SeatASecondCourtBeyondTheHuai),
            modifiers: {
               GoverningCapacity: { type: "add", value: 100 },
               RegionalCapitalCount: { type: "add", value: 1 },
            },
         },
      ],
   },
} as const satisfies Record<string, IGameEventConfig>;
