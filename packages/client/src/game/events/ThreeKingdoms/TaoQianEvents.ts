import { $t, L } from "../../../utils/i18n";
import type { ConditionChecks } from "../../logic/Calculation";
import { tkGovernorDeathEffect } from "../../logic/GovernorLogic";
import {
   isTKCharacterRulerChecks,
   tkCharacterAffiliationChecks,
   tkCharacterAliveChecks,
} from "../../logic/TKCharacterLogic";
import { requirePeaceBetweenChecks } from "../../logic/TreatyLogic";
import { EventImage } from "../EventImages";
import type { IGameEventConfig } from "../GameEventTypes";

export const TaoQianEvents = {
   TaoQianEvent1: {
      name: () => $t(L.TheWealthOfXu),
      desc: () => $t(L.TheWealthOfXuDesc),
      image: EventImage.TKWealthOfXu,
      condition: { province: new Set(["TaoQian"]) },
      buttons: [
         { label: () => $t(L.SurveyTheEstatesOfXu), resources: { administrative: 75 } },
         { label: () => $t(L.CultivateTheMerchantHouses), resources: { diplomatic: 75 } },
         { label: () => $t(L.StrengthenTheProvincialLevies), resources: { military: 75 } },
      ],
   },
   TaoQianEvent2: {
      name: () => $t(L.MiZhuRidesToBeihai),
      desc: () => $t(L.MiZhuRidesToBeihaiDesc),
      image: EventImage.TKMiZhuForBeihai,
      condition: {
         province: new Set(["TaoQian"]),
         year: [194, 194],
         onMap: { KongRong: true, CaoCao: true },
         conditions: function* (province, save): ConditionChecks {
            yield* isTKCharacterRulerChecks("TaoQian", province, save);
            yield* tkCharacterAffiliationChecks("MiZhu", province, save);
            yield* tkCharacterAliveChecks("MiZhu", save);
            yield* requirePeaceBetweenChecks(province, "KongRong", save);
         },
      },
      buttons: [
         {
            label: () => $t(L.AppealToKongRongForAid),
            resources: { diplomatic: 50 },
            attitudes: { KongRong: { type: "add", value: 25, duration: 36 } },
         },
         {
            label: () => $t(L.RecallOurTroopsToDefendXu),
            resources: { military: 50 },
            modifiers: { Defense: { type: "multiply", value: 0.1, duration: 36 } },
         },
      ],
   },
   TaoQianEvent3: {
      name: () => $t(L.FourThousandMenOfDanyang),
      desc: () => $t(L.FourThousandMenOfDanyangDesc),
      image: EventImage.TKDanyangVeterans,
      condition: {
         province: new Set(["TaoQian"]),
         year: [194, 194],
         onMap: { LiuBei: true },
         conditions: function* (province, save): ConditionChecks {
            yield* isTKCharacterRulerChecks("TaoQian", province, save);
            yield* requirePeaceBetweenChecks(province, "LiuBei", save);
         },
      },
      buttons: [
         {
            label: () => $t(L.EntrustTheSoldiersToLiuBei),
            attitudes: { LiuBei: { type: "add", value: 25, duration: 36 } },
            modifiers: { Prestige: { type: "multiply", value: 0.1, duration: 36 } },
         },
         {
            label: () => $t(L.KeepTheDanyangTroopsTogether),
            resources: { military: 50 },
            modifiers: { Manpower: { type: "multiply", value: 0.1, duration: 36 } },
         },
      ],
   },
   TaoQianEvent4: {
      name: () => $t(L.TheThirdOfferOfXu),
      desc: () => $t(L.TheThirdOfferOfXuDesc),
      image: EventImage.TKTaoQianLastOffer,
      condition: {
         province: new Set(["TaoQian"]),
         year: [195, Number.POSITIVE_INFINITY],
         conditions: function* (province, save): ConditionChecks {
            yield* isTKCharacterRulerChecks("TaoQian", province, save);
         },
      },
      buttons: [{ label: () => $t(L.MournTaoQianAndSettleTheSuccession), custom: [tkGovernorDeathEffect("TaoQian")] }],
   },
   TaoQianEvent5: {
      name: () => $t(L.TheNorthernSaltRoad),
      desc: () => $t(L.TheNorthernSaltRoadDesc),
      image: EventImage.TKSaltCaravans,
      condition: { province: new Set(["TaoQian"]), annexAndCore: { KongRong: 3 } },
      buttons: [
         {
            label: () => $t(L.CharterTheNorthernSaltMerchants),
            resources: { diplomatic: 50 },
            modifiers: { TradeProfit: { type: "multiply", value: 0.1, duration: 36 } },
         },
         {
            label: () => $t(L.EstablishOfficesAlongTheRoad),
            resources: { administrative: 50 },
            modifiers: { LandTax: { type: "multiply", value: 0.1, duration: 36 } },
         },
         {
            label: () => $t(L.ProvideEscortsForTheCaravans),
            resources: { military: 50 },
            modifiers: { WarPower: { type: "multiply", value: 0.1, duration: 36 } },
         },
      ],
   },
   TaoQianEvent6: {
      name: () => $t(L.TheFerriesOfTheHuai),
      desc: () => $t(L.TheFerriesOfTheHuaiDesc),
      image: EventImage.TKRiverGarrison,
      condition: { province: new Set(["TaoQian"]), annexAndCore: { YuanShu: 5 } },
      buttons: [
         {
            label: () => $t(L.ReopenTheMarketsAlongTheHuai),
            resources: { diplomatic: 100 },
            modifiers: { TileOutput: { type: "multiply", value: 0.1, duration: 36 } },
         },
         {
            label: () => $t(L.EstablishMilitarySupplyDepots),
            resources: { military: 100 },
            modifiers: { ArmyMaintenance: { type: "multiply", value: -0.1, duration: 36 } },
         },
      ],
   },
   TaoQianEvent7: {
      name: () => $t(L.TheWesternApproachesToXu),
      desc: () => $t(L.TheWesternApproachesToXuDesc),
      image: EventImage.TKDistrictIntegration,
      condition: { province: new Set(["TaoQian"]), annexAndCore: { LiuBei: Number.POSITIVE_INFINITY } },
      buttons: [
         {
            label: () => $t(L.RetainTheOfficialsOfXiaopei),
            resources: { administrative: 75 },
            modifiers: { GoverningCapacity: { type: "add", value: 20 } },
         },
         {
            label: () => $t(L.ReconcileTheWesternFamilies),
            resources: { diplomatic: 75 },
            modifiers: { GoverningCapacity: { type: "add", value: 20 } },
         },
         {
            label: () => $t(L.IncorporateTheFrontierGarrisons),
            resources: { military: 75 },
            modifiers: { GoverningCapacity: { type: "add", value: 20 } },
         },
      ],
   },
   TaoQianEvent8: {
      name: () => $t(L.TheMouthOfTheYangtze),
      desc: () => $t(L.TheMouthOfTheYangtzeDesc),
      image: EventImage.TKRiverPortCommerce,
      condition: { province: new Set(["TaoQian"]), annexAndCore: { SunCe: Number.POSITIVE_INFINITY, YuanShu: 5 } },
      buttons: [
         {
            label: () => $t(L.LicenseTheWarehousesOfMoling),
            resources: { diplomatic: 100 },
            modifiers: { TradeProfit: { type: "multiply", value: 0.1, duration: 36 } },
         },
         {
            label: () => $t(L.StationPatrolsAtTheRiverMouth),
            resources: { military: 100 },
            modifiers: { Defense: { type: "multiply", value: 0.1, duration: 36 } },
         },
      ],
   },
   TaoQianEvent9: {
      name: () => $t(L.TheReckoningInYan),
      desc: () => $t(L.TheReckoningInYanDesc),
      image: EventImage.TKMagistratesOfYan,
      condition: { province: new Set(["TaoQian"]), annexAndCore: { CaoCao: Number.POSITIVE_INFINITY, LuBu: 3 } },
      buttons: [
         {
            label: () => $t(L.RestoreTheHomesOfTheDisplaced),
            resources: { administrative: 100 },
            modifiers: { GoverningCapacity: { type: "add", value: 50 } },
         },
         {
            label: () => $t(L.ReconcileTheFamiliesOfYanAndXu),
            resources: { diplomatic: 100 },
            modifiers: { GoverningCapacity: { type: "add", value: 50 } },
         },
         {
            label: () => $t(L.SettleVeteransUponTheEstates),
            resources: { military: 100 },
            modifiers: { GoverningCapacity: { type: "add", value: 50 } },
         },
      ],
   },
   TaoQianEvent10: {
      name: () => $t(L.LordsOfTheEasternSea),
      desc: () => $t(L.LordsOfTheEasternSeaDesc),
      image: EventImage.TKCoastalCommanderies,
      condition: {
         province: new Set(["TaoQian"]),
         annexAndCore: {
            KongRong: Number.POSITIVE_INFINITY,
            SunCe: Number.POSITIVE_INFINITY,
            YanBaihu: Number.POSITIVE_INFINITY,
            WangLang: Number.POSITIVE_INFINITY,
         },
      },
      buttons: [
         {
            label: () => $t(L.EstablishAnEasternCapital),
            modifiers: {
               GoverningCapacity: { type: "add", value: 100 },
               RegionalCapitalCount: { type: "add", value: 1 },
            },
         },
         {
            label: () => $t(L.CharterTheMerchantsOfTheCoast),
            modifiers: {
               GoverningCapacity: { type: "add", value: 100 },
               TradeProfit: { type: "multiply", value: 0.1 },
            },
         },
         {
            label: () => $t(L.ExpandTheCoastalSettlements),
            modifiers: {
               GoverningCapacity: { type: "add", value: 100 },
               TileOutput: { type: "multiply", value: 0.1 },
            },
         },
      ],
   },
} as const satisfies Record<string, IGameEventConfig>;
