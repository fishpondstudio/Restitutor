import { $t, L } from "../../../utils/i18n";
import type { ConditionChecks } from "../../logic/Calculation";
import { tkGovernorDeathEffect } from "../../logic/GovernorLogic";
import { isTKCharacterRulerChecks } from "../../logic/TKCharacterLogic";
import { requirePeaceBetweenChecks } from "../../logic/TreatyLogic";
import { EventImage } from "../EventImages";
import type { IGameEventConfig } from "../GameEventTypes";

export const GongsunDuEvents = {
   GongsunDuEvent1: {
      name: () => $t(L.TheFamiliesOfXiangping),
      desc: () => $t(L.TheFamiliesOfXiangpingDesc),
      image: EventImage.TKDistrictIntegration,
      condition: {
         province: new Set(["GongsunDu"]),
         conditions: function* (province, save): ConditionChecks {
            yield* isTKCharacterRulerChecks("GongsunDu", province, save);
         },
      },
      buttons: [
         {
            label: () => $t(L.BringTheEstatesOntoOurTaxRolls),
            resources: { administrative: 50 },
            modifiers: { LandTax: { type: "multiply", value: 0.1, duration: 36 } },
         },
         {
            label: () => $t(L.GiveTheirSonsPostsInOurOffices),
            resources: { diplomatic: 50 },
            modifiers: { Stability: { type: "add", value: 10, duration: 36 } },
         },
      ],
   },
   GongsunDuEvent2: {
      name: () => $t(L.BooksAcrossTheSea),
      desc: () => $t(L.BooksAcrossTheSeaDesc),
      image: EventImage.TKScholarlyPatronage,
      condition: {
         province: new Set(["GongsunDu"]),
         year: [195, Number.POSITIVE_INFINITY],
         conditions: function* (province, save): ConditionChecks {
            yield* isTKCharacterRulerChecks("GongsunDu", province, save);
         },
      },
      buttons: [
         {
            label: () => $t(L.ProvideHallsForTheScholars),
            resources: { administrative: 50 },
            modifiers: { AdministrativePoint: { type: "add", value: 1, duration: 36 } },
         },
         {
            label: () => $t(L.SettleTheHouseholdsOnIdleLand),
            resources: { diplomatic: 50 },
            modifiers: { TileOutput: { type: "multiply", value: 0.1, duration: 36 } },
         },
      ],
   },
   GongsunDuEvent3: {
      name: () => $t(L.TheWesternApproach),
      desc: () => $t(L.TheWesternApproachDesc),
      image: EventImage.TKMountainPassPreparation,
      condition: {
         province: new Set(["GongsunDu"]),
         annexAndCore: { GongsunZan: 5 },
      },
      buttons: [
         {
            label: () => $t(L.ProvisionTheWesternGarrisons),
            resources: { military: 100 },
            modifiers: { Defense: { type: "multiply", value: 0.1, duration: 36 } },
         },
         {
            label: () => $t(L.RestoreTheAbandonedFarms),
            resources: { administrative: 100 },
            modifiers: { TileOutput: { type: "multiply", value: 0.1, duration: 36 } },
         },
      ],
   },
   GongsunDuEvent4: {
      name: () => $t(L.ASealForYongning),
      desc: () => $t(L.ASealForYongningDesc),
      image: EventImage.TKCouncilDeliberation,
      condition: {
         province: new Set(["GongsunDu"]),
         year: [196, Number.POSITIVE_INFINITY],
         onMap: { CaoCao: true },
         conditions: function* (province, save): ConditionChecks {
            yield* isTKCharacterRulerChecks("GongsunDu", province, save);
            yield* requirePeaceBetweenChecks(province, "CaoCao", save);
         },
      },
      buttons: [
         {
            label: () => $t(L.DisplayTheSealAndSendOurEnvoys),
            resources: { diplomatic: 50, consulPoint: 2 },
            attitudes: { CaoCao: { type: "add", value: 30, duration: 60 } },
         },
         {
            label: () => $t(L.PutTheSealAwayInTheArsenal),
            resources: { military: 75 },
            modifiers: { Defense: { type: "multiply", value: 0.1, duration: 60 } },
            attitudes: { CaoCao: { type: "add", value: -20, duration: 60 } },
         },
      ],
   },
   GongsunDuEvent5: {
      name: () => $t(L.AFootholdAcrossTheSea),
      desc: () => $t(L.AFootholdAcrossTheSeaDesc),
      image: EventImage.TKRiverPortCommerce,
      condition: {
         province: new Set(["GongsunDu"]),
         annexAndCore: { KongRong: 5 },
      },
      buttons: [
         {
            label: () => $t(L.CharterRegularMerchantSailings),
            resources: { diplomatic: 100 },
            modifiers: { TradeProfit: { type: "multiply", value: 0.1, duration: 36 } },
         },
         {
            label: () => $t(L.EnrollTheNewDistrictLevies),
            resources: { military: 100 },
            modifiers: { Manpower: { type: "multiply", value: 0.1, duration: 36 } },
         },
      ],
   },
   GongsunDuEvent6: {
      name: () => $t(L.BeyondTheWesternWatchtowers),
      desc: () => $t(L.BeyondTheWesternWatchtowersDesc),
      image: EventImage.TKNorthernConsolidation,
      condition: {
         province: new Set(["GongsunDu"]),
         annexAndCore: { GongsunZan: Number.POSITIVE_INFINITY },
      },
      buttons: [
         {
            label: () => $t(L.RetainTheFrontierRecruitingRolls),
            resources: { military: 100 },
            modifiers: { Manpower: { type: "multiply", value: 0.15, duration: 60 } },
         },
         {
            label: () => $t(L.SurveyTheNeglectedEstates),
            resources: { administrative: 100 },
            modifiers: { LandTax: { type: "multiply", value: 0.15, duration: 60 } },
         },
      ],
   },
   GongsunDuEvent7: {
      name: () => $t(L.TheSealOfLiaodong),
      desc: () => $t(L.TheSealOfLiaodongDesc),
      image: EventImage.TKJingzhouMourning,
      condition: {
         province: new Set(["GongsunDu"]),
         year: [204, Number.POSITIVE_INFINITY],
         conditions: function* (province, save): ConditionChecks {
            yield* isTKCharacterRulerChecks("GongsunDu", province, save);
         },
      },
      buttons: [
         {
            label: () => $t(L.ReceiveTheSealAndHearTheReports),
            custom: [tkGovernorDeathEffect("GongsunDu")],
         },
      ],
   },
   GongsunDuEvent8: {
      name: () => $t(L.GrainFromTheNorthernPlain),
      desc: () => $t(L.GrainFromTheNorthernPlainDesc),
      image: EventImage.TKArmyProvisioning,
      condition: {
         province: new Set(["GongsunDu"]),
         annexAndCore: { YuanShao: 5 },
      },
      buttons: [
         {
            label: () => $t(L.FillTheDepotsForOurNextMarch),
            resources: { military: 100 },
            modifiers: { WarPower: { type: "multiply", value: 0.15, duration: 36 } },
         },
         {
            label: () => $t(L.ReturnSeedGrainToTheVillages),
            resources: { administrative: 100 },
            modifiers: { TileOutput: { type: "multiply", value: 0.15, duration: 36 } },
         },
      ],
   },
   GongsunDuEvent9: {
      name: () => $t(L.SouthernMarketsForLiaodong),
      desc: () => $t(L.SouthernMarketsForLiaodongDesc),
      image: EventImage.TKRiverPortCommerce,
      condition: {
         province: new Set(["GongsunDu"]),
         annexAndCore: { KongRong: Number.POSITIVE_INFINITY, TaoQian: Number.POSITIVE_INFINITY },
      },
      buttons: [
         {
            label: () => $t(L.CharterTradeBetweenOurPossessions),
            modifiers: {
               TradeCapacity: { type: "add", value: 1 },
               TradeProfit: { type: "multiply", value: 0.1, duration: 60 },
            },
         },
         {
            label: () => $t(L.ExpandTheWorkshopsAndShipyards),
            modifiers: {
               ProductionCapacity: { type: "add", value: 5 },
               TileOutput: { type: "multiply", value: 0.1, duration: 60 },
            },
         },
      ],
   },
   GongsunDuEvent10: {
      name: () => $t(L.MasterOfTheBohaiShore),
      desc: () => $t(L.MasterOfTheBohaiShoreDesc),
      image: EventImage.TKRegionalAdministration,
      condition: {
         province: new Set(["GongsunDu"]),
         annexAndCore: {
            GongsunZan: Number.POSITIVE_INFINITY,
            YuanShao: Number.POSITIVE_INFINITY,
            KongRong: Number.POSITIVE_INFINITY,
         },
      },
      buttons: [
         {
            label: () => $t(L.EstablishANorthernRevenueBureau),
            modifiers: {
               GoverningCapacity: { type: "add", value: 100 },
               LandTax: { type: "multiply", value: 0.1 },
            },
         },
         {
            label: () => $t(L.EstablishANorthernLevyBureau),
            modifiers: {
               GoverningCapacity: { type: "add", value: 100 },
               Manpower: { type: "multiply", value: 0.1 },
            },
         },
      ],
   },
} as const satisfies Record<string, IGameEventConfig>;
