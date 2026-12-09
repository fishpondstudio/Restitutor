import { $t, L } from "../../../utils/i18n";
import type { ConditionChecks } from "../../logic/Calculation";
import { tkGovernorDeathEffect } from "../../logic/GovernorLogic";
import { isTKCharacterRulerChecks } from "../../logic/TKCharacterLogic";
import { requirePeaceBetweenChecks } from "../../logic/TreatyLogic";
import { EventImage } from "../EventImages";
import type { IGameEventConfig } from "../GameEventTypes";

export const ZhangYangEvents = {
   ZhangYangEvent1: {
      name: () => $t(L.TheCrossroadsOfHenei),
      desc: () => $t(L.TheCrossroadsOfHeneiDesc),
      image: EventImage.TKRegionalAdministration,
      condition: {
         province: new Set(["ZhangYang"]),
         conditions: function* (province, save): ConditionChecks {
            yield* isTKCharacterRulerChecks("ZhangYang", province, save);
         },
      },
      buttons: [
         {
            label: () => $t(L.SettleRefugeesOnTheRiverFarms),
            resources: { administrative: 50 },
            modifiers: { TileOutput: { type: "multiply", value: 0.1, duration: 36 } },
         },
         {
            label: () => $t(L.MusterTheHorsemenOfBingzhou),
            resources: { military: 50 },
            modifiers: { Manpower: { type: "multiply", value: 0.1, duration: 36 } },
         },
      ],
   },
   ZhangYangEvent2: {
      name: () => $t(L.GrainForTheWanderingCourt),
      desc: () => $t(L.GrainForTheWanderingCourtDesc),
      image: EventImage.TKZhangYangWanderingCourt,
      condition: {
         province: new Set(["ZhangYang"]),
         year: [195, Number.POSITIVE_INFINITY],
         onMap: { LiJue: true },
         conditions: function* (province, save): ConditionChecks {
            yield* isTKCharacterRulerChecks("ZhangYang", province, save);
         },
      },
      buttons: [
         {
            label: () => $t(L.EscortTheCourtAndRebuildLuoyang),
            resources: { diplomatic: 50, consulPoint: 2 },
            modifiers: { Stability: { type: "add", value: 10, duration: 36 } },
         },
         {
            label: () => $t(L.HoldTheFordsAgainstLiJuesPursuit),
            resources: { military: 50, generalSkillPoint: 1 },
            modifiers: { Defense: { type: "multiply", value: 0.1, duration: 36 } },
            casusBelli: { LiJue: { casusBelli: "ImperialMandate", duration: 60 } },
         },
      ],
   },
   ZhangYangEvent3: {
      name: () => $t(L.TheTaihangStrongholds),
      desc: () => $t(L.TheTaihangStrongholdsDesc),
      image: EventImage.TKMountainReconciliation,
      condition: {
         province: new Set(["ZhangYang"]),
         annexAndCore: { ZhangYan: Number.POSITIVE_INFINITY },
      },
      buttons: [
         {
            label: () => $t(L.SurveyTheHiddenMountainValleys),
            resources: { administrative: 100 },
            modifiers: { LandTax: { type: "multiply", value: 0.1, duration: 36 } },
         },
         {
            label: () => $t(L.EnlistTheScoutsOfTheTaihang),
            resources: { military: 100 },
            modifiers: { Manpower: { type: "multiply", value: 0.1, duration: 36 } },
         },
      ],
   },
   ZhangYangEvent4: {
      name: () => $t(L.DongZhaosLetterFromXu),
      desc: () => $t(L.DongZhaosLetterFromXuDesc),
      image: EventImage.TKCouncilDeliberation,
      condition: {
         province: new Set(["ZhangYang"]),
         year: [196, Number.POSITIVE_INFINITY],
         onMap: { CaoCao: true },
         conditions: function* (province, save): ConditionChecks {
            yield* isTKCharacterRulerChecks("ZhangYang", province, save);
            yield* requirePeaceBetweenChecks(province, "CaoCao", save);
         },
      },
      buttons: [
         {
            label: () => $t(L.SendEnvoysAndProvisionsToXu),
            resources: { diplomatic: 50, consulPoint: 2 },
            attitudes: { CaoCao: { type: "add", value: 30, duration: 60 } },
         },
         {
            label: () => $t(L.GuardOurCrossingsOnTheYellowRiver),
            resources: { military: 50, generalSkillPoint: 2 },
            modifiers: { Defense: { type: "multiply", value: 0.1, duration: 36 } },
            attitudes: { CaoCao: { type: "add", value: -30, duration: 60 } },
         },
      ],
   },
   ZhangYangEvent5: {
      name: () => $t(L.ADebtOfBingzhou),
      desc: () => $t(L.ADebtOfBingzhouDesc),
      image: EventImage.TKZhangYangDongshiMuster,
      condition: {
         province: new Set(["ZhangYang"]),
         year: [197, Number.POSITIVE_INFINITY],
         onMap: { LuBu: true, CaoCao: true },
         conditions: function* (province, save): ConditionChecks {
            yield* isTKCharacterRulerChecks("ZhangYang", province, save);
            yield* requirePeaceBetweenChecks(province, "LuBu", save);
         },
      },
      buttons: [
         {
            label: () => $t(L.MarchFromDongshiToRelieveLuBu),
            resources: { military: 50 },
            modifiers: { WarPower: { type: "multiply", value: 0.1, duration: 36 } },
            casusBelli: { CaoCao: { casusBelli: "ConquestMission", duration: 60 } },
            attitudes: {
               LuBu: { type: "add", value: 30, duration: 60 },
               CaoCao: { type: "add", value: -30, duration: 60 },
            },
         },
         {
            label: () => $t(L.SendQuietCounselAndHoldHenei),
            resources: { diplomatic: 75 },
            modifiers: { Stability: { type: "add", value: 10, duration: 36 } },
            attitudes: { LuBu: { type: "add", value: 15, duration: 60 } },
         },
      ],
   },
   ZhangYangEvent6: {
      name: () => $t(L.TreacheryAtDongshi),
      desc: () => $t(L.TreacheryAtDongshiDesc),
      image: EventImage.TKZhangYangDongshiTreachery,
      condition: {
         province: new Set(["ZhangYang"]),
         year: [198, Number.POSITIVE_INFINITY],
         conditions: function* (province, save): ConditionChecks {
            yield* isTKCharacterRulerChecks("ZhangYang", province, save);
         },
      },
      buttons: [
         {
            label: () => $t(L.AvengeTheFallenAndTakeTheSeal),
            custom: [tkGovernorDeathEffect("ZhangYang")],
         },
      ],
   },
   ZhangYangEvent7: {
      name: () => $t(L.AcrossTheYellowRiver),
      desc: () => $t(L.AcrossTheYellowRiverToChenliuDesc),
      image: EventImage.TKRiverGarrison,
      condition: {
         province: new Set(["ZhangYang"]),
         annexAndCore: { CaoCao: Number.POSITIVE_INFINITY },
      },
      buttons: [
         {
            label: () => $t(L.ExtendYewangsOfficesAcrossTheRiver),
            resources: { administrative: 100 },
            modifiers: { GoverningCapacity: { type: "add", value: 50 } },
         },
         {
            label: () => $t(L.GarrisonTheSouthernRiverCrossings),
            resources: { military: 100 },
            modifiers: { GoverningCapacity: { type: "add", value: 50 } },
         },
      ],
   },
   ZhangYangEvent8: {
      name: () => $t(L.TheRoadBackToChangan),
      desc: () => $t(L.TheRoadBackToChanganDesc),
      image: EventImage.TKArmyProvisioning,
      condition: {
         province: new Set(["ZhangYang"]),
         annexAndCore: { LiJue: Number.POSITIVE_INFINITY },
      },
      buttons: [
         {
            label: () => $t(L.RestoreTheImperialRoadToChangan),
            resources: { diplomatic: 100, consulPoint: 2 },
            modifiers: { Prestige: { type: "multiply", value: 0.1, duration: 60 } },
         },
         {
            label: () => $t(L.ProvisionOurWesternFieldArmies),
            resources: { military: 100, generalSkillPoint: 2 },
            modifiers: { WarPower: { type: "multiply", value: 0.1, duration: 60 } },
         },
      ],
   },
   ZhangYangEvent9: {
      name: () => $t(L.FromBingzhouToTheHebeiPlain),
      desc: () => $t(L.FromBingzhouToTheHebeiPlainDesc),
      image: EventImage.TKAgriculturalSurvey,
      condition: {
         province: new Set(["ZhangYang"]),
         annexAndCore: { YuanShao: Number.POSITIVE_INFINITY },
      },
      buttons: [
         {
            label: () => $t(L.CharterTradeFromBingzhouToYe),
            modifiers: {
               TradeCapacity: { type: "add", value: 1 },
               TradeProfit: { type: "multiply", value: 0.1, duration: 60 },
            },
         },
         {
            label: () => $t(L.ExpandTheWorkshopsAcrossJiAndYe),
            modifiers: {
               ProductionCapacity: { type: "add", value: 5 },
               TileOutput: { type: "multiply", value: 0.1, duration: 60 },
            },
         },
      ],
   },
   ZhangYangEvent10: {
      name: () => $t(L.GuardianOfTheTwoCapitals),
      desc: () => $t(L.GuardianOfTheTwoCapitalsDesc),
      image: EventImage.TKNorthernConsolidation,
      condition: {
         province: new Set(["ZhangYang"]),
         annexAndCore: {
            LiJue: Number.POSITIVE_INFINITY,
            CaoCao: Number.POSITIVE_INFINITY,
            LuBu: Number.POSITIVE_INFINITY,
         },
      },
      buttons: [
         {
            label: () => $t(L.SeatASecondCourtBesideTheCapitals),
            modifiers: {
               GoverningCapacity: { type: "add", value: 100 },
               RegionalCapitalCount: { type: "add", value: 1 },
            },
         },
         {
            label: () => $t(L.SurveyTheEstatesOfBothCapitals),
            modifiers: {
               GoverningCapacity: { type: "add", value: 100 },
               LandTax: { type: "multiply", value: 0.1 },
            },
         },
         {
            label: () => $t(L.RaisePermanentArmiesForTheRealm),
            modifiers: {
               GoverningCapacity: { type: "add", value: 100 },
               Manpower: { type: "multiply", value: 0.1 },
            },
         },
      ],
   },
} as const satisfies Record<string, IGameEventConfig>;
