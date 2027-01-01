import { $t, L } from "../../../utils/i18n";
import type { ConditionChecks } from "../../logic/Calculation";
import { tkGovernorDeathEffect } from "../../logic/GovernorLogic";
import { isTKCharacterRulerChecks } from "../../logic/TKCharacterLogic";
import { requirePeaceBetweenChecks } from "../../logic/TreatyLogic";
import { EventImage } from "../EventImages";
import type { IGameEventConfig } from "../GameEventTypes";

export const WangLangEvents = {
   WangLangEvent1: {
      name: () => $t(L.TheRitesOfKuaiji),
      desc: () => $t(L.TheRitesOfKuaijiDesc),
      image: EventImage.TKWangLangKuaijiShrine,
      condition: {
         province: new Set(["WangLang"]),
         conditions: function* (province, save): ConditionChecks {
            yield* isTKCharacterRulerChecks("WangLang", province, save);
         },
      },
      buttons: [
         {
            label: () => $t(L.AbolishTheShrinesLavishLevies),
            resources: { administrative: 50 },
            modifiers: { Stability: { type: "add", value: 10, duration: 36 } },
         },
         {
            label: () => $t(L.ConfirmTheLocalGentryInOffice),
            resources: { diplomatic: 50 },
            modifiers: { LandTax: { type: "multiply", value: 0.1, duration: 36 } },
         },
      ],
   },
   WangLangEvent2: {
      name: () => $t(L.TheCrossingAtGuling),
      desc: () => $t(L.TheCrossingAtGulingDesc),
      image: EventImage.TKWangLangGulingCrossing,
      condition: {
         province: new Set(["WangLang"]),
         year: [196, Number.POSITIVE_INFINITY],
         onMap: { SunCe: true },
         conditions: function* (province, save): ConditionChecks {
            yield* isTKCharacterRulerChecks("WangLang", province, save);
            yield* requirePeaceBetweenChecks(province, "SunCe", save);
         },
      },
      buttons: [
         {
            label: () => $t(L.HoldGulingAndDefyTheSunClan),
            resources: { military: 100 },
            modifiers: { Defense: { type: "multiply", value: 0.1, duration: 36 } },
            casusBelli: { SunCe: { casusBelli: "ConquestMission", duration: 60 } },
            attitudes: { SunCe: { type: "add", value: -20, duration: 60 } },
         },
         {
            label: () => $t(L.HeedYuFanAndParleyWithSunCe),
            resources: { diplomatic: 75 },
            modifiers: { Stability: { type: "add", value: 10, duration: 36 } },
            attitudes: { SunCe: { type: "add", value: 20, duration: 60 } },
         },
      ],
   },
   WangLangEvent3: {
      name: () => $t(L.BeyondTheQiantang),
      desc: () => $t(L.BeyondTheQiantangDesc),
      image: EventImage.TKDistrictIntegration,
      condition: {
         province: new Set(["WangLang"]),
         annexAndCore: { YanBaihu: Number.POSITIVE_INFINITY },
      },
      buttons: [
         {
            label: () => $t(L.RegisterTheEstatesOfWuCommandery),
            resources: { administrative: 100 },
            modifiers: { LandTax: { type: "multiply", value: 0.1, duration: 36 } },
         },
         {
            label: () => $t(L.EnrollTheSurrenderedHillLevies),
            resources: { military: 100 },
            modifiers: { Manpower: { type: "multiply", value: 0.1, duration: 36 } },
         },
      ],
   },
   WangLangEvent4: {
      name: () => $t(L.CaoCaosSummons),
      desc: () => $t(L.CaoCaoSummonsWangLangDesc),
      image: EventImage.TKWangLangXuSummons,
      condition: {
         province: new Set(["WangLang"]),
         year: [198, Number.POSITIVE_INFINITY],
         onMap: { CaoCao: true },
         conditions: function* (province, save): ConditionChecks {
            yield* isTKCharacterRulerChecks("WangLang", province, save);
            yield* requirePeaceBetweenChecks(province, "CaoCao", save);
         },
      },
      buttons: [
         {
            label: () => $t(L.AnswerWithCourtesyAndSendOurEnvoys),
            resources: { diplomatic: 50, consulPoint: 2 },
            attitudes: { CaoCao: { type: "add", value: 20, duration: 60 } },
         },
         {
            label: () => $t(L.DeclineTheSummonsAndGuardKuaiji),
            resources: { military: 50, generalSkillPoint: 2 },
            modifiers: { WarPower: { type: "multiply", value: 0.1, duration: 60 } },
            attitudes: { CaoCao: { type: "add", value: -20, duration: 60 } },
         },
      ],
   },
   WangLangEvent5: {
      name: () => $t(L.MastersOfTheRiverMouth),
      desc: () => $t(L.MastersOfTheRiverMouthDesc),
      image: EventImage.TKRiverPortCommerce,
      condition: {
         province: new Set(["WangLang"]),
         annexAndCore: { SunCe: Number.POSITIVE_INFINITY },
      },
      buttons: [
         {
            label: () => $t(L.OpenCustomsHousesAtTheEstuary),
            resources: { diplomatic: 100 },
            modifiers: { TradeProfit: { type: "multiply", value: 0.1, duration: 60 } },
         },
         {
            label: () => $t(L.RefitTheCapturedRiverSquadrons),
            resources: { military: 100 },
            modifiers: { WarPower: { type: "multiply", value: 0.1, duration: 60 } },
         },
      ],
   },
   WangLangEvent6: {
      name: () => $t(L.PacifyingTheInlandHills),
      desc: () => $t(L.PacifyingTheInlandHillsDesc),
      image: EventImage.TKMountainReconciliation,
      condition: {
         province: new Set(["WangLang"]),
         annexAndCore: { LiuYao: 10 },
      },
      buttons: [
         {
            label: () => $t(L.SetMagistratesOverTheInlandValleys),
            resources: { administrative: 100 },
            modifiers: { GoverningCapacity: { type: "add", value: 50 } },
         },
         {
            label: () => $t(L.GarrisonThePassesToYuzhang),
            resources: { military: 100 },
            modifiers: { GoverningCapacity: { type: "add", value: 50 } },
         },
      ],
   },
   WangLangEvent7: {
      name: () => $t(L.CommentariesAndLenientLaws),
      desc: () => $t(L.CommentariesAndLenientLawsDesc),
      image: EventImage.TKScholarlyPatronage,
      condition: {
         province: new Set(["WangLang"]),
         year: [213, Number.POSITIVE_INFINITY],
         conditions: function* (province, save): ConditionChecks {
            yield* isTKCharacterRulerChecks("WangLang", province, save);
         },
      },
      buttons: [
         {
            label: () => $t(L.EndowAcademiesForTheClassics),
            resources: { administrative: 50 },
            modifiers: { AdministrativePoint: { type: "add", value: 1, duration: 60 } },
         },
         {
            label: () => $t(L.IssueACodeOfLenientLaws),
            resources: { diplomatic: 50 },
            modifiers: { TileOutput: { type: "multiply", value: 0.1, duration: 60 } },
         },
      ],
   },
   WangLangEvent8: {
      name: () => $t(L.HomecomingToXu),
      desc: () => $t(L.HomecomingToXuDesc),
      image: EventImage.TKCoastalShipping,
      condition: {
         province: new Set(["WangLang"]),
         annexAndCore: { TaoQian: Number.POSITIVE_INFINITY, YuanShu: 5 },
      },
      buttons: [
         {
            label: () => $t(L.CharterCoastalShippingToDongye),
            modifiers: {
               TradeCapacity: { type: "add", value: 1 },
               TradeProfit: { type: "multiply", value: 0.1, duration: 60 },
            },
         },
         {
            label: () => $t(L.ExpandTheShipyardsAndWorkshops),
            modifiers: {
               ProductionCapacity: { type: "add", value: 5 },
               TileOutput: { type: "multiply", value: 0.1, duration: 60 },
            },
         },
      ],
   },
   WangLangEvent9: {
      name: () => $t(L.TheLastDebate),
      desc: () => $t(L.TheLastDebateDesc),
      image: EventImage.TKMourningDispatches,
      condition: {
         province: new Set(["WangLang"]),
         year: [228, Number.POSITIVE_INFINITY],
         conditions: function* (province, save): ConditionChecks {
            yield* isTKCharacterRulerChecks("WangLang", province, save);
         },
      },
      buttons: [
         {
            label: () => $t(L.LayDownHisBrushAndTakeTheSeal),
            custom: [tkGovernorDeathEffect("WangLang")],
         },
      ],
   },
   WangLangEvent10: {
      name: () => $t(L.FromTheYangtzeToTheSouthSea),
      desc: () => $t(L.FromTheYangtzeToTheSouthSeaDesc),
      image: EventImage.TKSouthernConsolidation,
      condition: {
         province: new Set(["WangLang"]),
         annexAndCore: { ShiXie: 10, LiuBiao: 10 },
      },
      buttons: [
         {
            label: () => $t(L.EstablishASecondRegionalCapital),
            modifiers: {
               GoverningCapacity: { type: "add", value: 100 },
               RegionalCapitalCount: { type: "add", value: 1 },
            },
         },
         {
            label: () => $t(L.CharterABureauOfMaritimeTrade),
            modifiers: {
               GoverningCapacity: { type: "add", value: 100 },
               TradeProfit: { type: "multiply", value: 0.1 },
            },
         },
         {
            label: () => $t(L.BindTheSouthernProvincesByLaw),
            modifiers: {
               GoverningCapacity: { type: "add", value: 100 },
               ToleratedCulture: { type: "add", value: 1 },
            },
         },
      ],
   },
} as const satisfies Record<string, IGameEventConfig>;
