import { $t, L } from "../../../utils/i18n";
import type { ConditionChecks } from "../../logic/Calculation";
import { tkGovernorDeathEffect } from "../../logic/GovernorLogic";
import { settleCountChecks } from "../../logic/MissionLogic";
import { isTKCharacterRulerChecks } from "../../logic/TKCharacterLogic";
import { requirePeaceBetweenChecks, requireWarBetweenChecks } from "../../logic/TreatyLogic";
import { EventImage } from "../EventImages";
import type { IGameEventConfig } from "../GameEventTypes";

export const HanSuiEvents = {
   HanSuiEvent1: {
      name: () => $t(L.TwoBannersInJincheng),
      desc: () => $t(L.TwoBannersInJinchengDesc),
      image: EventImage.TKHanSuiJinchengOath,
      condition: {
         province: new Set(["HanSui"]),
         onMap: { MaTeng: true },
         conditions: function* (province, save): ConditionChecks {
            yield* isTKCharacterRulerChecks("HanSui", province, save);
            yield* isTKCharacterRulerChecks("MaTeng", "MaTeng", save);
            yield* requirePeaceBetweenChecks(province, "MaTeng", save);
         },
      },
      buttons: [
         {
            label: () => $t(L.RenewOurSwornOathWithMaTeng),
            resources: { diplomatic: 30 },
            attitudes: { MaTeng: { type: "add", value: 30, duration: 60 } },
            modifiers: { Stability: { type: "add", value: 10, duration: 36 } },
         },
         {
            label: () => $t(L.MusterTheQiangRidersOfJincheng),
            resources: { military: 50 },
            modifiers: { WarPower: { type: "multiply", value: 0.1, duration: 36 } },
         },
      ],
   },
   HanSuiEvent2: {
      name: () => $t(L.TheGatesOfWuwei),
      desc: () => $t(L.TheGatesOfWuweiDesc),
      image: EventImage.TKFrontierHorseFair,
      condition: {
         province: new Set(["HanSui"]),
         annexAndCore: { MaTeng: 5 },
      },
      buttons: [
         {
            label: () => $t(L.TaxTheOasisEstatesAndCollectGateTolls),
            resources: { gold: 1000 },
            modifiers: { LandTax: { type: "multiply", value: 0.2, duration: 36 } },
         },
         {
            label: () => $t(L.EnlistTheRemountBreedersOfHexi),
            resources: { military: 100 },
            modifiers: { Manpower: { type: "multiply", value: 0.2, duration: 36 } },
         },
      ],
   },
   HanSuiEvent3: {
      name: () => $t(L.ZhongYaosLetter),
      desc: () => $t(L.ZhongYaoAsksForASonOfHanSuiDesc),
      image: EventImage.TKCouncilDeliberation,
      condition: {
         province: new Set(["HanSui"]),
         year: [199, Number.POSITIVE_INFINITY],
         onMap: { CaoCao: true },
         conditions: function* (province, save): ConditionChecks {
            yield* isTKCharacterRulerChecks("HanSui", province, save);
            yield* requirePeaceBetweenChecks(province, "CaoCao", save);
         },
      },
      buttons: [
         {
            label: () => $t(L.SendOurSonToCaoCao),
            resources: { consulPoint: 2, diplomatic: 50 },
            attitudes: { CaoCao: { type: "add", value: 30, duration: 60 } },
         },
         {
            label: () => $t(L.KeepOurKinWithinJincheng),
            resources: { military: 100 },
            modifiers: { Defense: { type: "multiply", value: 0.1, duration: 60 } },
            attitudes: { CaoCao: { type: "add", value: -30, duration: 60 } },
         },
      ],
   },
   HanSuiEvent4: {
      name: () => $t(L.TheWeiValleyGranaries),
      desc: () => $t(L.TheWeiValleyGranariesDesc),
      image: EventImage.TKArmyProvisioning,
      condition: {
         province: new Set(["HanSui"]),
         annexAndCore: { LiJue: 5 },
      },
      buttons: [
         {
            label: () => $t(L.FillOurArmyDepotsAlongTheWei),
            resources: { military: 100 },
            modifiers: { WarPower: { type: "multiply", value: 0.15, duration: 36 } },
         },
         {
            label: () => $t(L.SurveyTheEstatesInOurNewCounties),
            resources: { administrative: 100 },
            modifiers: { LandTax: { type: "multiply", value: 0.15, duration: 36 } },
         },
      ],
   },
   HanSuiEvent5: {
      name: () => $t(L.StockadesOfTheHighPastures),
      desc: () => $t(L.StockadesOfTheHighPasturesDesc),
      image: EventImage.TKHexiRelay,
      condition: {
         province: new Set(["HanSui"]),
         conditions: function* (province, save): ConditionChecks {
            yield* settleCountChecks(5, province, save);
         },
      },
      buttons: [
         {
            label: () => $t(L.GrantPastureChartersToTheQiang),
            modifiers: { Manpower: { type: "multiply", value: 0.1 } },
         },
         {
            label: () => $t(L.PutOurFrontierCaptainsInOffice),
            modifiers: { GoverningCapacity: { type: "add", value: 50 } },
         },
      ],
   },
   HanSuiEvent6: {
      name: () => $t(L.TheSaltPansOfHedong),
      desc: () => $t(L.TheSaltPansOfHedongDesc),
      image: EventImage.TKRiverGarrison,
      condition: {
         province: new Set(["HanSui"]),
         annexAndCore: { ZhangYang: 5 },
      },
      buttons: [
         {
            label: () => $t(L.TaxTheSaltPansOfHedong),
            resources: { gold: 1000 },
            modifiers: { LandTax: { type: "multiply", value: 0.15, duration: 36 } },
         },
         {
            label: () => $t(L.EnlistRiverBoatmenForOurArmies),
            resources: { generalSkillPoint: 2, military: 100 },
         },
      ],
   },
   HanSuiEvent7: {
      name: () => $t(L.RumorsOfAWesternMarch),
      desc: () => $t(L.RumorsOfAWesternMarchDesc),
      image: EventImage.TKHanSuiWesternLeague,
      condition: {
         province: new Set(["HanSui"]),
         year: [208, Number.POSITIVE_INFINITY],
         onMap: { CaoCao: true },
         conditions: function* (province, save): ConditionChecks {
            yield* isTKCharacterRulerChecks("HanSui", province, save);
            yield* requirePeaceBetweenChecks(province, "CaoCao", save);
         },
      },
      buttons: [
         {
            label: () => $t(L.BindTheWesternCampsAgainstCaoCao),
            resources: { military: 100 },
            casusBelli: { CaoCao: { casusBelli: "PublicEnemy", duration: 60 } },
         },
         {
            label: () => $t(L.SendEnvoysToSoundOutCaoCao),
            resources: { diplomatic: 100 },
            attitudes: { CaoCao: { type: "add", value: 30, duration: 60 } },
         },
      ],
   },
   HanSuiEvent8: {
      name: () => $t(L.TheBlottedLetter),
      desc: () => $t(L.TheBlottedLetterDesc),
      image: EventImage.TKHanSuiBlottedLetter,
      condition: {
         province: new Set(["HanSui"]),
         year: [211, Number.POSITIVE_INFINITY],
         onMap: { CaoCao: true },
         conditions: function* (province, save): ConditionChecks {
            yield* isTKCharacterRulerChecks("HanSui", province, save);
            yield* requireWarBetweenChecks(province, "CaoCao", save);
         },
      },
      buttons: [
         {
            label: () => $t(L.PressTheAttackBeforeDoubtSpreads),
            resources: { military: 50 },
            modifiers: {
               WarPower: { type: "multiply", value: 0.1, duration: 36 },
               Stability: { type: "add", value: -10, duration: 36 },
            },
         },
         {
            label: () => $t(L.HoldCampAndReassureOurCaptains),
            resources: { diplomatic: 50 },
            modifiers: {
               Stability: { type: "add", value: 10, duration: 36 },
               WarPower: { type: "multiply", value: -0.1, duration: 36 },
            },
         },
      ],
   },
   HanSuiEvent9: {
      name: () => $t(L.ThirtyYearsInTheSaddle),
      desc: () => $t(L.ThirtyYearsInTheSaddleDesc),
      image: EventImage.TKHanSuiIronSaddle,
      condition: {
         province: new Set(["HanSui"]),
         year: [215, Number.POSITIVE_INFINITY],
         conditions: function* (province, save): ConditionChecks {
            yield* isTKCharacterRulerChecks("HanSui", province, save);
         },
      },
      buttons: [
         {
            label: () => $t(L.PassTheSealToTheNextLord),
            custom: [tkGovernorDeathEffect("HanSui")],
         },
      ],
   },
   HanSuiEvent10: {
      name: () => $t(L.OutOfThePasses),
      desc: () => $t(L.OutOfThePassesDesc),
      image: EventImage.TKNorthernConsolidation,
      condition: {
         province: new Set(["HanSui"]),
         annexAndCore: { LiJue: 10, ZhangYang: 10, CaoCao: Number.POSITIVE_INFINITY },
      },
      buttons: [
         {
            label: () => $t(L.SeatAGovernorInTheEasternPlains),
            resources: { mandate: 1, consulPoint: 3 },
            modifiers: { RegionalCapitalCount: { type: "add", value: 1 } },
         },
         {
            label: () => $t(L.EnrollThePlainsLeviesInOurArmy),
            modifiers: {
               WarPower: { type: "multiply", value: 0.1 },
               Manpower: { type: "multiply", value: 0.1 },
            },
         },
         {
            label: () => $t(L.SurveyTheFieldsOfTheCentralPlains),
            modifiers: {
               LandTax: { type: "multiply", value: 0.1 },
               TileOutput: { type: "multiply", value: 0.1 },
            },
         },
      ],
   },
} as const satisfies Record<string, IGameEventConfig>;
