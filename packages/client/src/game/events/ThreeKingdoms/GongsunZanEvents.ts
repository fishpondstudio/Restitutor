import { $t, L } from "../../../utils/i18n";
import type { ConditionChecks } from "../../logic/Calculation";
import { tkGovernorDeathEffect } from "../../logic/GovernorLogic";
import { minCoreCoastalTileChecks, settleCountChecks, victoryCountChecks } from "../../logic/MissionLogic";
import {
   isTKCharacterRulerChecks,
   tkCharacterAffiliationChecks,
   tkCharacterAliveChecks,
} from "../../logic/TKCharacterLogic";
import { requirePeaceBetweenChecks, requireWarBetweenChecks } from "../../logic/TreatyLogic";
import { EventImage } from "../EventImages";
import type { IGameEventConfig } from "../GameEventTypes";

export const GongsunZanEvents = {
   GongsunZanEvent1: {
      name: () => $t(L.TwoThousandMenForXu),
      desc: () => $t(L.TwoThousandMenForXuDesc),
      image: EventImage.TKReliefForXu,
      condition: {
         playerOnly: true,
         province: new Set(["GongsunZan"]),
         onMap: { LiuBei: true },
         conditions: function* (province, save): ConditionChecks {
            yield* isTKCharacterRulerChecks("GongsunZan", province, save);
            yield* tkCharacterAliveChecks("ZhaoYun", save);
            yield* tkCharacterAffiliationChecks("ZhaoYun", province, save);
            yield* requirePeaceBetweenChecks(province, "LiuBei", save);
         },
      },
      buttons: [
         {
            label: () => $t(L.MusterOurTroopsWithLiuBeis),
            attitudes: {
               LiuBei: { type: "add", value: 50, duration: 60 },
            },
            modifiers: {
               WarPower: { type: "multiply", value: 0.1, duration: 60 },
            },
            provinceModifiers: [
               { province: "LiuBei", modifier: "WarPower", type: "multiply", value: 0.1, duration: 60 },
            ],
         },
         {
            label: () => $t(L.ExchangeOurOfficersWithLiuBei),
            attitudes: {
               LiuBei: { type: "add", value: 50, duration: 60 },
            },
            modifiers: {
               MilitaryPoint: { type: "add", value: 1, duration: 60 },
            },
            provinceModifiers: [{ province: "LiuBei", modifier: "MilitaryPoint", type: "add", value: 1, duration: 60 }],
         },
      ],
   },
   GongsunZanEvent2: {
      name: () => $t(L.AShareOfJiProvince),
      desc: () => $t(L.AShareOfJiProvinceDesc),
      image: EventImage.TKDistrictIntegration,
      condition: {
         province: new Set(["GongsunZan"]),
         annexAndCore: { YuanShao: 5 },
      },
      buttons: [
         {
            label: () => $t(L.RaiseOurLeviesInJi),
            resources: { military: 50 },
            modifiers: {
               Manpower: { type: "multiply", value: 0.2, duration: 36 },
            },
         },
         {
            label: () => $t(L.SurveyTheEstatesInOurDistricts),
            modifiers: {
               LandTax: { type: "multiply", value: 0.2, duration: 36 },
               TileOutput: { type: "multiply", value: 0.2, duration: 36 },
            },
         },
      ],
   },
   GongsunZanEvent3: {
      name: () => $t(L.TianKaisClaimToQingzhou),
      desc: () => $t(L.TianKaisClaimToQingzhouDesc),
      image: EventImage.TKRegionalAdministration,
      condition: {
         province: new Set(["GongsunZan"]),
         annexAndCore: { KongRong: 5 },
      },
      buttons: [
         {
            label: () => $t(L.StaffOurInspectorsOffices),
            modifiers: { GoverningCapacity: { type: "add", value: 50 } },
         },
         {
            label: () => $t(L.RaiseLeviesForOurSouthernCommand),
            modifiers: { Manpower: { type: "multiply", value: 0.1 } },
         },
      ],
   },
   GongsunZanEvent4: {
      name: () => $t(L.TheBlackMountainCommanderies),
      desc: () => $t(L.TheBlackMountainCommanderiesDesc),
      image: EventImage.TKMountainReconciliation,
      condition: {
         province: new Set(["GongsunZan"]),
         annexAndCore: { ZhangYan: Number.POSITIVE_INFINITY },
      },
      buttons: [
         {
            label: () => $t(L.SurveyOurMountainDistricts),
            modifiers: {
               LandTax: { type: "multiply", value: 0.1, duration: 36 },
               TileOutput: { type: "multiply", value: 0.1, duration: 36 },
            },
         },
         {
            label: () => $t(L.CommendOurCaptainsToTheCourt),
            resources: { consulPoint: 1, generalSkillPoint: 1 },
         },
      ],
   },
   GongsunZanEvent5: {
      name: () => $t(L.TheRollOfTheWhiteHorseRiders),
      desc: () => $t(L.TheRollOfTheWhiteHorseRidersDesc),
      image: EventImage.TKWhiteHorseRoll,
      condition: {
         province: new Set(["GongsunZan"]),
         conditions: function* (province, save): ConditionChecks {
            yield* settleCountChecks(5, province, save);
            yield* victoryCountChecks(5, province, save);
         },
      },
      buttons: [
         {
            label: () => $t(L.PutOurVeteransInDistrictOffice),
            modifiers: { GoverningCapacity: { type: "add", value: 50 } },
         },
         {
            label: () => $t(L.SeekCourtHonorsForOurCommanders),
            resources: { mandate: 1, consulPoint: 2, generalSkillPoint: 2 },
         },
      ],
   },
   GongsunZanEvent6: {
      name: () => $t(L.TheGranariesOfYijing),
      desc: () => $t(L.TheGranariesOfYijingDesc),
      image: EventImage.TKYijingGranaries,
      condition: {
         province: new Set(["GongsunZan"]),
         year: [198, Number.POSITIVE_INFINITY],
         onMap: { YuanShao: true },
         conditions: function* (province, save): ConditionChecks {
            yield* isTKCharacterRulerChecks("GongsunZan", province, save);
            yield* requireWarBetweenChecks(province, "YuanShao", save);
         },
      },
      buttons: [
         {
            label: () => $t(L.FeedTheHouseholdsOfOurRecruits),
            modifiers: {
               Defense: { type: "multiply", value: -0.2, duration: 36 },
               Manpower: { type: "multiply", value: 0.2, duration: 36 },
            },
         },
         {
            label: () => $t(L.SupplySeedGrainToOurTaxpayers),
            modifiers: {
               Defense: { type: "multiply", value: -0.2, duration: 36 },
               LandTax: { type: "multiply", value: 0.2, duration: 36 },
            },
         },
      ],
   },
   GongsunZanEvent7: {
      name: () => $t(L.AFireOutsideTheWalls),
      desc: () => $t(L.AFireOutsideTheWallsDesc),
      image: EventImage.TKYijingBeacon,
      condition: {
         province: new Set(["GongsunZan"]),
         year: [199, Number.POSITIVE_INFINITY],
         onMap: { YuanShao: true, ZhangYan: true },
         conditions: function* (province, save): ConditionChecks {
            yield* isTKCharacterRulerChecks("GongsunZan", province, save);
            yield* requireWarBetweenChecks(province, "YuanShao", save);
            yield* requirePeaceBetweenChecks(province, "ZhangYan", save);
         },
      },
      buttons: [
         {
            label: () => $t(L.HoldOurRidersForASecondMessenger),
            modifiers: {
               Prestige: { type: "multiply", value: -0.1, duration: 36 },
            },
         },
         {
            label: () => $t(L.LeadOurRidersOutAtTheSignal),
            custom: [tkGovernorDeathEffect("GongsunZan")],
         },
      ],
   },
   GongsunZanEvent8: {
      name: () => $t(L.HorseMarketsOfLiaoxi),
      desc: () => $t(L.HorseMarketsOfLiaoxiDesc),
      image: EventImage.TKFrontierHorseFair,
      condition: {
         province: new Set(["GongsunZan"]),
         annexAndCore: { GongsunDu: 5 },
      },
      buttons: [
         {
            label: () => $t(L.CollectTollsAtOurHorseFairs),
            resources: { gold: 1000 },
         },
         {
            label: () => $t(L.AdmitTheBreedersToOurMarkets),
            modifiers: {
               Manpower: { type: "multiply", value: 0.1, duration: 36 },
               TradeProfit: { type: "multiply", value: 0.1, duration: 36 },
            },
         },
      ],
   },
   GongsunZanEvent9: {
      name: () => $t(L.PortsOfTheNorthernCoast),
      desc: () => $t(L.PortsOfTheNorthernCoastDesc),
      image: EventImage.TKRiverPortCommerce,
      condition: {
         province: new Set(["GongsunZan"]),
         conditions: function* (province, save): ConditionChecks {
            yield* minCoreCoastalTileChecks(10, province, save);
         },
      },
      buttons: [
         {
            label: () => $t(L.GiveOurCoastAGovernorAndACharter),
            modifiers: {
               TradeCapacity: { type: "add", value: 1 },
               RegionalCapitalCount: { type: "add", value: 1 },
            },
         },
         {
            label: () => $t(L.WelcomeForeignTradersToOurPorts),
            modifiers: {
               TradeProfit: { type: "multiply", value: 0.15, duration: 60 },
               ToleratedCulture: { type: "add", value: 1 },
            },
         },
      ],
   },
   GongsunZanEvent10: {
      name: () => $t(L.TheReckoningWithYuanShao),
      desc: () => $t(L.TheReckoningWithYuanShaoDesc),
      image: EventImage.TKRegionalAssembly,
      condition: {
         province: new Set(["GongsunZan"]),
         annexAndCore: { YuanShao: Number.POSITIVE_INFINITY },
      },
      buttons: [
         {
            label: () => $t(L.SeekInvestitureForOurRuleInJi),
            resources: {
               mandate: 1,
               consulPoint: 5,
               generalSkillPoint: 5,
            },
            modifiers: { GoverningCapacity: { type: "add", value: 100 } },
         },
         {
            label: () => $t(L.StaffOurCivilAndMilitaryOffices),
            modifiers: {
               AdministrativePoint: { type: "add", value: 1 },
               DiplomaticPoint: { type: "add", value: 1 },
               MilitaryPoint: { type: "add", value: 1 },
               GoverningCapacity: { type: "add", value: 50 },
            },
         },
      ],
   },
} as const satisfies Record<string, IGameEventConfig>;
