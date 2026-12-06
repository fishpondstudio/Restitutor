import { $t, L } from "../../../utils/i18n";
import type { ConditionChecks } from "../../logic/Calculation";
import { tkGovernorDeathEffect } from "../../logic/GovernorLogic";
import { isTKCharacterRulerChecks } from "../../logic/TKCharacterLogic";
import { EventImage } from "../EventImages";
import type { IGameEventConfig } from "../GameEventTypes";

export const LiuYaoEvents = {
   LiuYaoEvent1: {
      name: () => $t(L.AnInspectorWithoutHisSeat),
      desc: () => $t(L.AnInspectorWithoutHisSeatDesc),
      image: EventImage.TKRegionalAdministration,
      condition: {
         province: new Set(["LiuYao"]),
         onMap: { YuanShu: true },
         conditions: function* (province, save): ConditionChecks {
            yield* isTKCharacterRulerChecks("LiuYao", province, save);
         },
      },
      buttons: [
         {
            label: () => $t(L.AssertOurCommissionAgainstYuanShu),
            casusBelli: {
               YuanShu: { casusBelli: "ImperialMandate", duration: 60 },
            },
            resources: { diplomatic: 50 },
         },
         {
            label: () => $t(L.StaffTheInspectoratesOffices),
            resources: { administrative: 100 },
         },
      ],
   },
   LiuYaoEvent2: {
      name: () => $t(L.TheRiverbankGarrisons),
      desc: () => $t(L.TheRiverbankGarrisonsDesc),
      image: EventImage.TKRiverGarrison,
      condition: {
         province: new Set(["LiuYao"]),
         year: [195, Number.POSITIVE_INFINITY],
         onMap: { YuanShu: true },
         conditions: function* (province, save): ConditionChecks {
            yield* isTKCharacterRulerChecks("LiuYao", province, save);
         },
      },
      buttons: [
         {
            label: () => $t(L.FortifyTheRiverLandings),
            modifiers: { Defense: { type: "multiply", value: 0.1, duration: 36 } },
         },
         {
            label: () => $t(L.MusterTheCountyLevies),
            modifiers: { Manpower: { type: "multiply", value: 0.1, duration: 36 } },
         },
      ],
   },
   LiuYaoEvent3: {
      name: () => $t(L.GeneralWhoInspiresMartialMight),
      desc: () => $t(L.GeneralWhoInspiresMartialMightDesc),
      image: EventImage.TKPublicProclamation,
      condition: {
         province: new Set(["LiuYao"]),
         year: [196, Number.POSITIVE_INFINITY],
         onMap: { SunCe: true },
      },
      buttons: [
         {
            label: () => $t(L.AssertOurMandateAgainstTheSunClan),
            modifiers: { WarPower: { type: "multiply", value: 0.1, duration: 36 } },
            casusBelli: {
               SunCe: { casusBelli: "ImperialMandate", duration: 60 },
            },
         },
         {
            label: () => $t(L.SendEnvoysAndGuardTheRiver),
            modifiers: { Defense: { type: "multiply", value: 0.1, duration: 36 } },
            resources: { diplomatic: 50 },
         },
      ],
   },
   LiuYaoEvent4: {
      name: () => $t(L.TurnBackTheSunBanners),
      desc: () => $t(L.TurnBackTheSunBannersDesc),
      image: EventImage.TKDistrictIntegration,
      condition: {
         province: new Set(["LiuYao"]),
         annexAndCore: { SunCe: 3 },
      },
      buttons: [
         {
            label: () => $t(L.EnrollTheCapturedDistrictLevies),
            resources: { military: 100 },
            modifiers: { Manpower: { type: "multiply", value: 0.1, duration: 36 } },
         },
         {
            label: () => $t(L.RestoreTheVillagesToProduction),
            resources: { administrative: 100 },
            modifiers: { TileOutput: { type: "multiply", value: 0.1, duration: 36 } },
         },
      ],
   },
   LiuYaoEvent5: {
      name: () => $t(L.ZeRongsBetrayal),
      desc: () => $t(L.ZeRongsBetrayalDesc),
      image: EventImage.TKCouncilDeliberation,
      condition: {
         province: new Set(["LiuYao"]),
         year: [197, Number.POSITIVE_INFINITY],
         conditions: function* (province, save): ConditionChecks {
            yield* isTKCharacterRulerChecks("LiuYao", province, save);
         },
      },
      buttons: [
         {
            label: () => $t(L.StrengthenTheCountyMagistracies),
            resources: { administrative: 50 },
            modifiers: { Stability: { type: "add", value: 10, duration: 36 } },
         },
         {
            label: () => $t(L.GatherTheLoyalCountyLevies),
            resources: { military: 50 },
            modifiers: { Manpower: { type: "multiply", value: 0.1, duration: 36 } },
         },
      ],
   },
   LiuYaoEvent6: {
      name: () => $t(L.TheInspectorsUnfinishedWork),
      desc: () => $t(L.TheInspectorsUnfinishedWorkDesc),
      image: EventImage.TKJingzhouMourning,
      condition: {
         province: new Set(["LiuYao"]),
         year: [198, Number.POSITIVE_INFINITY],
         conditions: function* (province, save): ConditionChecks {
            yield* isTKCharacterRulerChecks("LiuYao", province, save);
         },
      },
      buttons: [
         {
            label: () => $t(L.MournHimAndContinueTheGovernment),
            custom: [tkGovernorDeathEffect("LiuYao")],
         },
      ],
   },
   LiuYaoEvent7: {
      name: () => $t(L.TheWhiteTigersDistricts),
      desc: () => $t(L.TheWhiteTigersDistrictsDesc),
      image: EventImage.TKMountainReconciliation,
      condition: {
         province: new Set(["LiuYao"]),
         annexAndCore: { YanBaihu: Number.POSITIVE_INFINITY },
      },
      buttons: [
         {
            label: () => $t(L.SurveyTheFieldsAndSettleTheDues),
            resources: { administrative: 100 },
            modifiers: { LandTax: { type: "multiply", value: 0.1, duration: 36 } },
         },
         {
            label: () => $t(L.EnrollTheHillGuidesInOurArmies),
            resources: { military: 100 },
            modifiers: { Manpower: { type: "multiply", value: 0.1, duration: 36 } },
         },
      ],
   },
   LiuYaoEvent8: {
      name: () => $t(L.MarketsAlongTheSouthernCoast),
      desc: () => $t(L.MarketsAlongTheSouthernCoastDesc),
      image: EventImage.TKRiverPortCommerce,
      condition: {
         province: new Set(["LiuYao"]),
         annexAndCore: { WangLang: 5, ShiXie: 5 },
      },
      buttons: [
         {
            label: () => $t(L.CharterTheCoastalMerchants),
            modifiers: {
               TradeCapacity: { type: "add", value: 1 },
               TradeProfit: { type: "multiply", value: 0.1, duration: 60 },
            },
         },
         {
            label: () => $t(L.SupplyTheMarketsFromOurWorkshops),
            modifiers: {
               ProductionCapacity: { type: "add", value: 5 },
               TileOutput: { type: "multiply", value: 0.1, duration: 60 },
            },
         },
      ],
   },
   LiuYaoEvent9: {
      name: () => $t(L.AcrossTheRiverIntoHuainan),
      desc: () => $t(L.AcrossTheRiverIntoHuainanDesc),
      image: EventImage.TKRegionalAdministration,
      condition: {
         province: new Set(["LiuYao"]),
         annexAndCore: { YuanShu: 5 },
      },
      buttons: [
         {
            label: () => $t(L.ExtendTheInspectoratesOffices),
            resources: { administrative: 100 },
            modifiers: { GoverningCapacity: { type: "add", value: 50 } },
         },
         {
            label: () => $t(L.OrganizeTheNorthernMilitaryPosts),
            resources: { military: 100 },
            modifiers: { GoverningCapacity: { type: "add", value: 50 } },
         },
      ],
   },
   LiuYaoEvent10: {
      name: () => $t(L.TheRiverAndTheHuai),
      desc: () => $t(L.TheRiverAndTheHuaiDesc),
      image: EventImage.TKRegionalAssembly,
      condition: {
         province: new Set(["LiuYao"]),
         annexAndCore: { YuanShu: Number.POSITIVE_INFINITY, LiuBiao: 10 },
      },
      buttons: [
         {
            label: () => $t(L.EstablishASecondRegionalSeat),
            modifiers: {
               GoverningCapacity: { type: "add", value: 100 },
               RegionalCapitalCount: { type: "add", value: 1 },
            },
         },
         {
            label: () => $t(L.EstablishABureauOfRiverCommerce),
            modifiers: {
               GoverningCapacity: { type: "add", value: 100 },
               TradeProfit: { type: "multiply", value: 0.1 },
            },
         },
      ],
   },
} as const satisfies Record<string, IGameEventConfig>;
