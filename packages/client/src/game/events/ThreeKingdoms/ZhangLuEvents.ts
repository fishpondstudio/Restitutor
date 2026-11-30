import { $t, L } from "../../../utils/i18n";
import type { ConditionChecks } from "../../logic/Calculation";
import { tkGovernorDeathEffect } from "../../logic/GovernorLogic";
import { maxGovernmentTierChecks, minTileUpgradeTimesChecks } from "../../logic/MissionLogic";
import { isTKCharacterRulerChecks, tkCharacterAffiliationChecks } from "../../logic/TKCharacterLogic";
import { requirePeaceBetweenChecks, requireWarBetweenChecks } from "../../logic/TreatyLogic";
import { EventImage } from "../EventImages";
import type { IGameEventConfig } from "../GameEventTypes";

export const ZhangLuEvents = {
   ZhangLuEvent1: {
      name: () => $t(L.AMeasureForTheRoad),
      desc: () => $t(L.AMeasureForTheRoadDesc),
      image: EventImage.TKHexiRelay,
      condition: {
         province: new Set(["ZhangLu"]),
         conditions: function* (province, save): ConditionChecks {
            yield* isTKCharacterRulerChecks("ZhangLu", province, save);
         },
      },
      buttons: [
         {
            label: () => $t(L.RefillTheHousesAtThePasses),
            modifiers: { TradeProfit: { type: "multiply", value: 0.1, duration: 36 } },
         },
         {
            label: () => $t(L.SendRiceToTheValleyHouses),
            modifiers: { Stability: { type: "add", value: 10, duration: 36 } },
         },
      ],
   },
   ZhangLuEvent2: {
      name: () => $t(L.TheRoadsOfTheLibationers),
      desc: () => $t(L.TheRoadsOfTheLibationersDesc),
      image: EventImage.TKMountainReconciliation,
      condition: {
         province: new Set(["ZhangLu"]),
         conditions: function* (province, save): ConditionChecks {
            yield* minTileUpgradeTimesChecks(10, province, save);
         },
      },
      buttons: [
         {
            label: () => $t(L.GiveTheGrainCartsPrecedence),
            resources: { administrative: 50 },
            modifiers: { TileOutput: { type: "multiply", value: 0.1, duration: 36 } },
         },
         {
            label: () => $t(L.GiveOurCouriersFreshMounts),
            resources: { diplomatic: 50 },
            modifiers: { Prestige: { type: "multiply", value: 0.1, duration: 36 } },
         },
      ],
   },
   ZhangLuEvent3: {
      name: () => $t(L.TheJadeSealOfHanning),
      desc: () => $t(L.TheJadeSealOfHanningDesc),
      image: EventImage.TKCouncilDeliberation,
      condition: {
         province: new Set(["ZhangLu"]),
         year: [202, Number.POSITIVE_INFINITY],
         conditions: function* (province, save): ConditionChecks {
            yield* isTKCharacterRulerChecks("ZhangLu", province, save);
            yield* maxGovernmentTierChecks("Tier2", province, save);
         },
      },
      buttons: [
         {
            label: () => $t(L.ReturnTheSealToItsBox),
            resources: { diplomatic: 100 },
         },
         {
            label: () => $t(L.DisplayItWithoutTakingATitle),
            modifiers: { Prestige: { type: "multiply", value: 0.1, duration: 60 } },
         },
      ],
   },
   ZhangLuEvent4: {
      name: () => $t(L.TheFarmerAndTheTaxClerk),
      desc: () => $t(L.TheFarmerAndTheTaxClerkDesc),
      image: EventImage.TKDistrictIntegration,
      condition: {
         province: new Set(["ZhangLu"]),
         annexAndCore: { LiuZhang: 5 },
      },
      buttons: [
         {
            label: () => $t(L.CollectTaxByTheHanzhongMeasure),
            resources: { administrative: 100 },
            modifiers: { LandTax: { type: "multiply", value: 0.1, duration: 36 } },
         },
         {
            label: () => $t(L.LetFarmersKeepTheirSeedMeasures),
            resources: { diplomatic: 100 },
            modifiers: { TileOutput: { type: "multiply", value: 0.1, duration: 36 } },
         },
      ],
   },
   ZhangLuEvent5: {
      name: () => $t(L.GrainNorthOfTheQinling),
      desc: () => $t(L.GrainNorthOfTheQinlingDesc),
      image: EventImage.TKAgriculturalSurvey,
      condition: {
         province: new Set(["ZhangLu"]),
         annexAndCore: { LiJue: 5 },
      },
      buttons: [
         {
            label: () => $t(L.FillTheNorthernArmyDepots),
            resources: { military: 100 },
            modifiers: { WarPower: { type: "multiply", value: 0.15, duration: 36 } },
         },
         {
            label: () => $t(L.CarryTheSurplusToMarket),
            resources: { gold: 1000 },
            modifiers: { TradeProfit: { type: "multiply", value: 0.15, duration: 36 } },
         },
      ],
   },
   ZhangLuEvent6: {
      name: () => $t(L.TheRemountFair),
      desc: () => $t(L.TheRemountFairDesc),
      image: EventImage.TKFrontierHorseFair,
      condition: {
         province: new Set(["ZhangLu"]),
         annexAndCore: { HanSui: 10, LiJue: 10 },
      },
      buttons: [
         {
            label: () => $t(L.AssessTheHayfieldsForArmyFodder),
            resources: { military: 100 },
            modifiers: {
               LandTax: { type: "multiply", value: 0.1, duration: 36 },
               TileOutput: { type: "multiply", value: 0.1, duration: 36 },
            },
         },
         {
            label: () => $t(L.CharterTheFairAndEnlistItsRiders),
            resources: { diplomatic: 100 },
            modifiers: {
               Manpower: { type: "multiply", value: 0.1, duration: 36 },
               TradeProfit: { type: "multiply", value: 0.1, duration: 36 },
            },
         },
      ],
   },
   ZhangLuEvent7: {
      name: () => $t(L.TwentyDistrictsOnPaper),
      desc: () => $t(L.TwentyDistrictsOnPaperDesc),
      image: EventImage.TKAllianceGathering,
      condition: {
         province: new Set(["ZhangLu"]),
         year: [214, Number.POSITIVE_INFINITY],
         onMap: { LiuBei: true, LiuZhang: true },
         conditions: function* (province, save): ConditionChecks {
            yield* tkCharacterAffiliationChecks("HuangQuan", "LiuZhang", save);
            yield* requireWarBetweenChecks("LiuBei", "LiuZhang", save);
            yield* requirePeaceBetweenChecks(province, "LiuZhang", save);
         },
      },
      buttons: [
         {
            label: () => $t(L.PromiseAidAgainstLiuBei),
            casusBelli: {
               LiuBei: { casusBelli: "PublicEnemy", duration: 60 },
            },
            attitudes: { LiuZhang: { type: "add", value: 30, duration: 60 } },
         },
         {
            label: () => $t(L.HonorTheEnvoyButReturnThePledge),
            resources: { diplomatic: 50 },
            modifiers: {
               Prestige: { type: "multiply", value: 0.1, duration: 36 },
            },
         },
      ],
   },
   ZhangLuEvent8: {
      name: () => $t(L.PutSealsOnTheStorehouses),
      desc: () => $t(L.PutSealsOnTheStorehousesDesc),
      image: EventImage.TKArmyProvisioning,
      condition: {
         province: new Set(["ZhangLu"]),
         year: [215, Number.POSITIVE_INFINITY],
         onMap: { CaoCao: true },
         conditions: function* (province, save): ConditionChecks {
            yield* requireWarBetweenChecks(province, "CaoCao", save);
         },
      },
      buttons: [
         {
            label: () => $t(L.SetThePublicSealsOnTheDoors),
            resources: { diplomatic: 100 },
            modifiers: { Prestige: { type: "multiply", value: 0.1, duration: 36 } },
         },
         {
            label: () => $t(L.SendTheCartsBackToTheVillages),
            resources: { administrative: 100 },
            modifiers: { Stability: { type: "add", value: 10, duration: 36 } },
         },
      ],
   },
   ZhangLuEvent9: {
      name: () => $t(L.TheMastersEmptySeat),
      desc: () => $t(L.TheMastersEmptySeatDesc),
      image: EventImage.TKJingzhouMourning,
      condition: {
         province: new Set(["ZhangLu"]),
         year: [216, Number.POSITIVE_INFINITY],
         conditions: function* (province, save): ConditionChecks {
            yield* isTKCharacterRulerChecks("ZhangLu", province, save);
         },
      },
      buttons: [
         {
            label: () => $t(L.ReceiveTheLibationersInMourning),
            custom: [tkGovernorDeathEffect("ZhangLu")],
         },
      ],
   },
   ZhangLuEvent10: {
      name: () => $t(L.TheGranariesOfThreeValleys),
      desc: () => $t(L.TheGranariesOfThreeValleysDesc),
      image: EventImage.TKRegionalAdministration,
      condition: {
         province: new Set(["ZhangLu"]),
         annexAndCore: { LiuZhang: 20, LiJue: 15 },
      },
      buttons: [
         {
            label: () => $t(L.EnterGrainDuesOnTheTaxRolls),
            modifiers: {
               GoverningCapacity: { type: "add", value: 100 },
               LandTax: { type: "multiply", value: 0.1 },
            },
         },
         {
            label: () => $t(L.EstablishABureauOfPublicGrain),
            modifiers: {
               GoverningCapacity: { type: "add", value: 100 },
               TileOutput: { type: "multiply", value: 0.1 },
            },
         },
         {
            label: () => $t(L.EstablishABoardOfArmyStores),
            modifiers: {
               GoverningCapacity: { type: "add", value: 100 },
               Manpower: { type: "multiply", value: 0.1 },
            },
         },
      ],
   },
} as const satisfies Record<string, IGameEventConfig>;
