import { $t, L } from "../../../utils/i18n";
import type { ConditionChecks } from "../../logic/Calculation";
import { availableDiplomatChecks } from "../../logic/DiplomacyLogic";
import { tkCharacterSuccessionEffect } from "../../logic/GovernorLogic";
import {
   forcePatronageEffect,
   maxCoreTileChecks,
   minCoreTileChecks,
   provinceResourceChecks,
   setProvinceNameOverrideEffect,
   settleCountChecks,
} from "../../logic/MissionLogic";
import {
   isTKCharacterRulerChecks,
   tkCharacterAffiliationChecks,
   tkCharacterAliveChecks,
} from "../../logic/TKCharacterLogic";
import { requireNoTreatyBetweenChecks, requirePeaceBetweenChecks } from "../../logic/TreatyLogic";
import { EventImage } from "../EventImages";
import type { IGameEventConfig } from "../GameEventTypes";

export const MaTengEvents = {
   MaTengEvent1: {
      name: () => $t(L.TwoVictoriesAndAnEmptyGranary),
      desc: () => $t(L.TwoVictoriesAndAnEmptyGranaryDesc),
      image: EventImage.TKMaChaoReturns,
      condition: {
         province: new Set(["MaTeng"]),
         conditions: function* (province, save): ConditionChecks {
            yield* isTKCharacterRulerChecks("MaTeng", province, save);
            yield* tkCharacterAliveChecks("MaChao", save);
            yield* tkCharacterAffiliationChecks("MaChao", province, save);
         },
      },
      buttons: [
         {
            label: () => $t(L.GiveMaChaoOurVanguard),
            modifiers: { CavalryUnitPower: { type: "multiply", value: 0.2, duration: 36 } },
         },
         {
            label: () => $t(L.FundOurQuartermastersGranaries),
            resources: { administrative: 30 },
            modifiers: { TileOutput: { type: "multiply", value: 0.1, duration: 36 } },
         },
      ],
   },
   MaTengEvent2: {
      name: () => $t(L.TheHorseFairsOfLiang),
      desc: () => $t(L.TheHorseFairsOfLiangDesc),
      image: EventImage.TKFrontierHorseFair,
      condition: {
         province: new Set(["MaTeng"]),
         annexAndCore: { HanSui: 5 },
      },
      buttons: [
         {
            label: () => $t(L.LetOurCaptainsPickTheMounts),
            resources: {
               generalSkillPoint: 2,
               military: 100,
            },
         },
         {
            label: () => $t(L.LicenseTheDealersAtOurFair),
            resources: {
               administrative: 50,
               diplomatic: 50,
               gold: 1000,
            },
         },
      ],
   },
   MaTengEvent3: {
      name: () => $t(L.ANameOnTheGirdleEdict),
      desc: () => $t(L.DongChengsSecretEdictDesc),
      image: EventImage.TKGirdleEdict,
      condition: {
         province: new Set(["MaTeng"]),
         year: [199, 199],
         onMap: { CaoCao: true },
         conditions: function* (province, save): ConditionChecks {
            yield* isTKCharacterRulerChecks("MaTeng", province, save);
            yield* requirePeaceBetweenChecks(province, "CaoCao", save);
         },
      },
      buttons: [
         {
            label: () => $t(L.PledgeOurArmsAgainstCaoCao),
            resources: { consulPoint: 2 },
            casusBelli: { CaoCao: { casusBelli: "ImperialMandate", duration: 60 } },
         },
         {
            label: () => $t(L.KeepOurPeaceWithCaoCao),
            resources: { diplomatic: 100 },
            attitudes: { CaoCao: { type: "add", value: 30, duration: 60 } },
         },
      ],
   },
   MaTengEvent4: {
      name: () => $t(L.HanSuiSeeksOurProtection),
      desc: () => $t(L.HanSuiSeeksOurProtectionDesc),
      image: EventImage.TKAllianceGathering,
      condition: {
         province: new Set(["MaTeng"]),
         annexAndCore: { HanSui: 10 },
         onMap: { HanSui: true },
         conditions: function* (province, save): ConditionChecks {
            yield* maxCoreTileChecks(5, "HanSui", save);
            yield* minCoreTileChecks(25, province, save);
            yield* requireNoTreatyBetweenChecks(["Patron"], province, "HanSui", save);
            yield* requirePeaceBetweenChecks(province, "HanSui", save);
            yield* availableDiplomatChecks(province, "HanSui", save);
         },
      },
      buttons: [{ label: () => $t(L.ReceiveHanSuiAsOurClient), custom: [forcePatronageEffect("HanSui")] }],
   },
   MaTengEvent5: {
      name: () => $t(L.GrainForASecondMarch),
      desc: () => $t(L.GrainForASecondMarchDesc),
      image: EventImage.TKArmyProvisioning,
      condition: {
         province: new Set(["MaTeng"]),
         annexAndCore: { LiJue: 5 },
         conditions: function* (province, save): ConditionChecks {
            yield* provinceResourceChecks("gold", 1000, province, save);
         },
      },
      buttons: [
         {
            label: () => $t(L.PayToProvisionOurFieldArmy),
            resources: { gold: -1000 },
            modifiers: {
               Manpower: { type: "multiply", value: 0.2, duration: 60 },
               WarPower: { type: "multiply", value: 0.2, duration: 60 },
            },
         },
         {
            label: () => $t(L.EndowDepotsForOurCampaigns),
            resources: {
               gold: -1000,
               administrative: 100,
               diplomatic: 100,
               military: 100,
            },
         },
      ],
   },
   MaTengEvent6: {
      name: () => $t(L.RelayStationsOfHexi),
      desc: () => $t(L.RelayStationsOfHexiDesc),
      image: EventImage.TKHexiRelay,
      condition: {
         province: new Set(["MaTeng"]),
         conditions: function* (province, save): ConditionChecks {
            yield* settleCountChecks(5, province, save);
         },
      },
      buttons: [
         {
            label: () => $t(L.OpenOurStationsToCaravans),
            modifiers: {
               TradeCapacity: { type: "add", value: 1 },
               TradeProfit: { type: "multiply", value: 0.1 },
            },
         },
         {
            label: () => $t(L.ReserveOurMountsForRecruiters),
            modifiers: {
               Manpower: { type: "multiply", value: 0.1 },
            },
         },
      ],
   },
   MaTengEvent7: {
      name: () => $t(L.TheSouthernHorseRoad),
      desc: () => $t(L.TheSouthernHorseRoadDesc),
      image: EventImage.TKMountainPassPreparation,
      condition: {
         province: new Set(["MaTeng"]),
         annexAndCore: { ZhangLu: 5 },
      },
      buttons: [
         {
            label: () => $t(L.LicenseOurPackhorseTrade),
            modifiers: {
               TradeCapacity: { type: "add", value: 1 },
               TradeProfit: { type: "multiply", value: 0.1, duration: 60 },
               TileOutput: { type: "multiply", value: 0.1, duration: 60 },
            },
         },
         {
            label: () => $t(L.EnlistGuidesForOurOfficers),
            resources: {
               generalSkillPoint: 2,
               military: 100,
            },
         },
      ],
   },
   MaTengEvent8: {
      name: () => $t(L.CaoCaosSummons),
      desc: () => $t(L.CaoCaosSummonsDesc),
      image: EventImage.TKMaTengSummons,
      condition: {
         province: new Set(["MaTeng"]),
         year: [210, Number.POSITIVE_INFINITY],
         onMap: { CaoCao: true },
         conditions: function* (province, save): ConditionChecks {
            yield* isTKCharacterRulerChecks("MaTeng", province, save);
            yield* requirePeaceBetweenChecks(province, "CaoCao", save);
            yield* tkCharacterAliveChecks("MaChao", save);
            yield* tkCharacterAffiliationChecks("MaChao", province, save);
         },
      },
      buttons: [
         {
            label: () => $t(L.AnswerTheSummonsAndEntrustLiangToOurHeir),
            custom: [tkCharacterSuccessionEffect("MaChao"), setProvinceNameOverrideEffect("MaChao")],
            casusBelli: { CaoCao: { casusBelli: "PublicEnemy", duration: 60 } },
         },
         {
            label: () => $t(L.RefuseToSendOurLordToCaoCao),
            modifiers: {
               Prestige: { type: "multiply", value: -0.1, duration: 36 },
               Stability: { type: "add", value: -10, duration: 36 },
            },
            attitudes: { CaoCao: { type: "add", value: -50, duration: 36 } },
         },
      ],
   },
   MaTengEvent9: {
      name: () => $t(L.TheWesternArmyEntersThePlains),
      desc: () => $t(L.TheWesternArmyEntersThePlainsDesc),
      image: EventImage.TKRegionalAssembly,
      condition: {
         province: new Set(["MaTeng"]),
         annexAndCore: { LiJue: 10, CaoCao: Number.POSITIVE_INFINITY },
      },
      buttons: [
         {
            label: () => $t(L.SeekCourtSanctionForOurEasternSeat),
            modifiers: {
               RegionalCapitalCount: { type: "add", value: 1 },
            },
            resources: { mandate: 1, consulPoint: 5 },
         },
         {
            label: () => $t(L.StaffOurNewCommanderies),
            modifiers: {
               GoverningCapacity: { type: "add", value: 100 },
            },
            resources: { administrative: 100, diplomatic: 100, military: 100 },
         },
      ],
   },
   MaTengEvent10: {
      name: () => $t(L.HorsesAndSilkOfShu),
      desc: () => $t(L.HorsesAndSilkOfShuDesc),
      image: EventImage.TKAgriculturalSurvey,
      condition: {
         province: new Set(["MaTeng"]),
         annexAndCore: { ZhangLu: 10, LiuZhang: 10 },
      },
      buttons: [
         {
            label: () => $t(L.RegisterTheEstatesUnderOurSeal),
            modifiers: {
               LandTax: { type: "multiply", value: 0.1 },
               TileOutput: { type: "multiply", value: 0.1 },
            },
         },
         {
            label: () => $t(L.EnrollHorsemenForOurArmies),
            modifiers: {
               WarPower: { type: "multiply", value: 0.1 },
               Manpower: { type: "multiply", value: 0.1 },
            },
         },
      ],
   },
} as const satisfies Record<string, IGameEventConfig>;
