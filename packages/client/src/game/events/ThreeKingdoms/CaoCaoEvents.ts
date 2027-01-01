import { $t, L } from "../../../utils/i18n";
import { GreatWork } from "../../definitions/GreatWork";
import { Province } from "../../definitions/Province";
import type { ConditionChecks } from "../../logic/Calculation";
import { tkCharacterSuccessionEffect } from "../../logic/GovernorLogic";
import { controlsImperialCourtChecks } from "../../logic/ImperialCourtLogic";
import {
   isCoreTileChecks,
   minCoreTileChecks,
   minGovernmentTierChecks,
   requireProvinceNameOverrideNotEqualChecks,
   setProvinceNameOverrideEffect,
   victoryCountChecks,
} from "../../logic/MissionLogic";
import {
   isTKCharacterRulerChecks,
   tkCharacterAffiliationChecks,
   tkCharacterAliveChecks,
   tkCharacterUnaffiliatedChecks,
   transferTKCharacterEffect,
} from "../../logic/TKCharacterLogic";
import { requirePeaceBetweenChecks, requireWarBetweenChecks } from "../../logic/TreatyLogic";
import { EventImage } from "../EventImages";
import type { IGameEventConfig } from "../GameEventTypes";

export const CaoCaoEvents = {
   CaoCaoEvent1: {
      name: () => $t(L.TheThreeCountiesOfYan),
      desc: () => $t(L.TheThreeCountiesOfYanDesc),
      image: EventImage.TKYanHoldouts,
      condition: { province: new Set(["CaoCao"]) },
      buttons: [
         { label: () => $t(L.RecallTheArmiesFromXu), resources: { military: 75 } },
         { label: () => $t(L.RewardTheLoyalMagistrates), resources: { administrative: 75 } },
         { label: () => $t(L.RallyTheFamiliesOfYan), resources: { diplomatic: 75 } },
      ],
   },
   CaoCaoEvent2: {
      name: () => $t(L.AMatchForDianWei),
      desc: () => $t(L.AMatchForDianWeiDesc),
      image: EventImage.TKDianWeiAndXuChu,
      condition: {
         province: new Set(["CaoCao"]),
         year: [195, Number.POSITIVE_INFINITY],
         conditions: function* (province, save): ConditionChecks {
            yield* tkCharacterAffiliationChecks("DianWei", province, save);
            yield* tkCharacterAliveChecks("DianWei", save);
            yield* tkCharacterUnaffiliatedChecks("XuChu", save);
            yield* tkCharacterAliveChecks("XuChu", save);
            yield* victoryCountChecks(3, province, save);
         },
      },
      buttons: [
         {
            label: () => $t(L.GiveXuChuAPlaceInOurGuard),
            custom: [transferTKCharacterEffect("XuChu")],
            modifiers: { Defense: { type: "multiply", value: 0.1, duration: 36 } },
         },
         {
            label: () => $t(L.LetXuChuLeadOurFinestTroops),
            custom: [transferTKCharacterEffect("XuChu")],
            modifiers: { WarPower: { type: "multiply", value: 0.1, duration: 36 } },
         },
      ],
   },
   CaoCaoEvent3: {
      name: () => $t(L.TheRecoveryOfYan),
      desc: () => $t(L.TheRecoveryOfYanDesc),
      image: EventImage.TKMagistratesOfYan,
      condition: { province: new Set(["CaoCao"]), annexAndCore: { LuBu: 3 } },
      buttons: [
         {
            label: () => $t(L.ConfirmTheLoyalMagistrates),
            resources: { administrative: 50 },
            modifiers: { LandTax: { type: "multiply", value: 0.1, duration: 36 } },
         },
         {
            label: () => $t(L.PardonThoseWhoSubmittedToLuBu),
            resources: { diplomatic: 50 },
            modifiers: { Stability: { type: "add", value: 10, duration: 36 } },
         },
         {
            label: () => $t(L.ReplaceTheDoubtfulGarrisons),
            resources: { military: 50 },
            modifiers: { Manpower: { type: "multiply", value: 0.1, duration: 36 } },
         },
      ],
   },
   CaoCaoEvent4: {
      name: () => $t(L.TwoScholarsOfYingchuan),
      desc: () => $t(L.TwoScholarsOfYingchuanDesc),
      image: EventImage.TKYingchuanScholars,
      condition: {
         province: new Set(["CaoCao"]),
         year: [196, Number.POSITIVE_INFINITY],
         conditions: function* (province, save): ConditionChecks {
            yield* tkCharacterAffiliationChecks("XunYu", province, save);
            yield* tkCharacterAliveChecks("XunYu", save);
            yield* tkCharacterUnaffiliatedChecks("GuoJia", save);
            yield* tkCharacterAliveChecks("GuoJia", save);
            yield* tkCharacterUnaffiliatedChecks("XunYou", save);
            yield* tkCharacterAliveChecks("XunYou", save);
            yield* minCoreTileChecks(Province.CaoCao.tiles.length * 2, province, save);
         },
      },
      buttons: [
         {
            label: () => $t(L.InviteBothScholarsToOurCouncil),
            resources: { diplomatic: -200 },
            custom: [transferTKCharacterEffect("GuoJia"), transferTKCharacterEffect("XunYou")],
         },
      ],
   },
   CaoCaoEvent5: {
      name: () => $t(L.TheCourtAtXu),
      desc: () => $t(L.OfferingTheEmperorAHomeAtXuDesc),
      image: EventImage.TKCourtAtXu,
      condition: {
         province: new Set(["CaoCao"]),
         year: [196, Number.POSITIVE_INFINITY],
         conditions: function* (province, save): ConditionChecks {
            yield* controlsImperialCourtChecks(province, save);
            yield* tkCharacterAffiliationChecks("XunYu", province, save);
            yield* tkCharacterAliveChecks("XunYu", save);
            yield* victoryCountChecks(3, province, save);
         },
      },
      buttons: [
         {
            label: () => $t(L.ReceiveTheEmperorWithFullHonors),
            resources: { consulPoint: 2 },
            modifiers: { Prestige: { type: "multiply", value: 0.1, duration: 36 } },
         },
         {
            label: () => $t(L.ReopenTheImperialOfficesAtXu),
            resources: { administrative: 75 },
            modifiers: { LandTax: { type: "multiply", value: 0.1, duration: 36 } },
         },
         {
            label: () => $t(L.IssueCommandsInTheEmperorsName),
            resources: { diplomatic: 75 },
            modifiers: { WarPower: { type: "multiply", value: 0.1, duration: 36 } },
         },
      ],
   },
   CaoCaoEvent6: {
      name: () => $t(L.AShareOfTheHarvest),
      desc: () => $t(L.AShareOfTheHarvestDesc),
      image: EventImage.TKAgriculturalSurvey,
      condition: { province: new Set(["CaoCao"]), annexAndCore: { YuanShu: 3, TaoQian: 3 } },
      buttons: [
         {
            label: () => $t(L.SupplyTheSettlersWithOxen),
            resources: { administrative: 50 },
            modifiers: { TileOutput: { type: "multiply", value: 0.1, duration: 36 } },
         },
         {
            label: () => $t(L.FillTheGranariesOfOurArmies),
            resources: { military: 50 },
            modifiers: { ArmyMaintenance: { type: "multiply", value: -0.1, duration: 36 } },
         },
         {
            label: () => $t(L.RegisterTheFarmingHouseholds),
            resources: { diplomatic: 50 },
            modifiers: { Manpower: { type: "multiply", value: 0.1, duration: 36 } },
         },
      ],
   },
   CaoCaoEvent7: {
      name: () => $t(L.AHeadToBorrow),
      desc: () => $t(L.AHeadToBorrowDesc),
      image: EventImage.TKCaoCaoGrainMeasure,
      condition: {
         province: new Set(["CaoCao"]),
         year: [197, Number.POSITIVE_INFINITY],
         onMap: { YuanShu: true },
         conditions: function* (province, save): ConditionChecks {
            yield* isTKCharacterRulerChecks("CaoCao", province, save);
            yield* requireWarBetweenChecks(province, "YuanShu", save);
         },
      },
      buttons: [
         {
            label: () => $t(L.IMustBorrowYourHead),
            modifiers: {
               WarPower: { type: "multiply", value: 0.15, duration: 24 },
               Prestige: { type: "multiply", value: -0.1, duration: 24 },
            },
         },
         {
            label: () => $t(L.AdmitThatTheOrderCameFromMe),
            modifiers: {
               Prestige: { type: "multiply", value: 0.15, duration: 24 },
               WarPower: { type: "multiply", value: -0.1, duration: 24 },
            },
         },
         {
            label: () => $t(L.PurchaseTheMissingProvisions),
            resources: { gold: -500 },
            modifiers: {
               Manpower: { type: "multiply", value: 0.1, duration: 24 },
               Stability: { type: "add", value: 5, duration: 24 },
            },
         },
      ],
   },
   CaoCaoEvent8: {
      name: () => $t(L.ALockOfHairForAHead),
      desc: () => $t(L.ALockOfHairForAHeadDesc),
      image: EventImage.TKCaoCaoWheatField,
      condition: {
         province: new Set(["CaoCao"]),
         year: [198, Number.POSITIVE_INFINITY],
         conditions: function* (province, save): ConditionChecks {
            yield* isTKCharacterRulerChecks("CaoCao", province, save);
            yield* victoryCountChecks(5, province, save);
         },
      },
      buttons: [
         {
            label: () => $t(L.LetMyHairAnswerForMyHead),
            modifiers: { Prestige: { type: "multiply", value: 0.1, duration: 36 } },
         },
         {
            label: () => $t(L.CompensateTheFarmingHouseholds),
            modifiers: { Stability: { type: "add", value: 10, duration: 36 } },
         },
         {
            label: () => $t(L.TheCommanderMustBeExempt),
            resources: { military: 100 },
            modifiers: { Stability: { type: "add", value: -5, duration: 24 } },
         },
      ],
   },
   CaoCaoEvent9: {
      name: () => $t(L.ThePrisonersAtWhiteGate),
      desc: () => $t(L.ThePrisonersAtWhiteGateDesc),
      image: EventImage.TKWhiteGatePrisoners,
      condition: {
         province: new Set(["CaoCao"]),
         annexAndCore: { LuBu: Number.POSITIVE_INFINITY },
         conditions: function* (province, save): ConditionChecks {
            yield* tkCharacterAffiliationChecks("ZhangLiao", province, save);
            yield* tkCharacterAliveChecks("ZhangLiao", save);
         },
      },
      buttons: [
         {
            label: () => $t(L.ProvideForChenGongsFamily),
            modifiers: { Stability: { type: "add", value: 10, duration: 36 } },
         },
         {
            label: () => $t(L.UntieZhangLiaoWithOurOwnHands),
            modifiers: { Prestige: { type: "multiply", value: 0.1, duration: 36 } },
         },
         {
            label: () => $t(L.RestoreZhangLiaoToFieldCommand),
            modifiers: { WarPower: { type: "multiply", value: 0.1, duration: 36 } },
         },
      ],
   },
   CaoCaoEvent10: {
      name: () => $t(L.GreenPlumsAndWarmWine),
      desc: () => $t(L.GreenPlumsAndWarmWineDesc),
      image: EventImage.TKGreenPlumsAndWine,
      condition: {
         province: new Set(["CaoCao"]),
         year: [199, Number.POSITIVE_INFINITY],
         onMap: { LiuBei: true },
         conditions: function* (province, save): ConditionChecks {
            yield* isTKCharacterRulerChecks("CaoCao", province, save);
            yield* isTKCharacterRulerChecks("LiuBei", "LiuBei", save);
            yield* requirePeaceBetweenChecks(province, "LiuBei", save);
         },
      },
      buttons: [
         {
            label: () => $t(L.LetLiuBeiDepartWithOurBlessing),
            resources: { diplomatic: 50 },
            attitudes: { LiuBei: { type: "add", value: 25, duration: 36 } },
         },
         {
            label: () => $t(L.KeepAWatchOnTheRoadsOutOfXu),
            resources: { military: 50 },
            modifiers: { Defense: { type: "multiply", value: 0.1, duration: 36 } },
         },
      ],
   },
   CaoCaoEvent11: {
      name: () => $t(L.TheSurrenderOfZhangXiu),
      desc: () => $t(L.TheSurrenderOfZhangXiuDesc),
      image: EventImage.TKZhangXiuWelcomed,
      condition: {
         province: new Set(["CaoCao"]),
         year: [199, Number.POSITIVE_INFINITY],
         conditions: function* (province, save): ConditionChecks {
            yield* isTKCharacterRulerChecks("CaoCao", province, save);
            yield* tkCharacterUnaffiliatedChecks("ZhangXiu", save);
            yield* tkCharacterAliveChecks("ZhangXiu", save);
         },
      },
      buttons: [
         {
            label: () => $t(L.WelcomeZhangXiuIntoOurService),
            resources: { diplomatic: -50 },
            custom: [transferTKCharacterEffect("ZhangXiu")],
         },
      ],
   },
   CaoCaoEvent12: {
      name: () => $t(L.TheSealAndTheUntouchedGold),
      desc: () => $t(L.TheSealAndTheUntouchedGoldDesc),
      image: EventImage.TKGuanYuSealLeftBehind,
      condition: {
         province: new Set(["CaoCao"]),
         year: [200, Number.POSITIVE_INFINITY],
         onMap: { LiuBei: true },
         conditions: function* (province, save): ConditionChecks {
            yield* isTKCharacterRulerChecks("CaoCao", province, save);
            yield* tkCharacterAffiliationChecks("GuanYu", "LiuBei", save);
            yield* tkCharacterAliveChecks("GuanYu", save);
         },
      },
      buttons: [
         {
            label: () => $t(L.LetHimGoInPeace),
            modifiers: { Prestige: { type: "multiply", value: 0.1, duration: 36 } },
         },
         {
            label: () => $t(L.SendHimAFarewellRobe),
            attitudes: { LiuBei: { type: "add", value: 25, duration: 36 } },
            resources: { diplomatic: 50 },
         },
         { label: () => $t(L.RewardSuchLoyaltyInOurOwnRanks), resources: { military: 75 } },
      ],
   },
   CaoCaoEvent13: {
      name: () => $t(L.TheGrainStoresAtWuchao),
      desc: () => $t(L.TheGrainStoresAtWuchaoDesc),
      image: EventImage.TKWuchaoIntelligence,
      condition: {
         province: new Set(["CaoCao"]),
         year: [200, Number.POSITIVE_INFINITY],
         onMap: { YuanShao: true },
         conditions: function* (province, save): ConditionChecks {
            yield* requireWarBetweenChecks(province, "YuanShao", save);
            yield* tkCharacterAffiliationChecks("XunYu", province, save);
            yield* tkCharacterAliveChecks("XunYu", save);
         },
      },
      buttons: [
         {
            label: () => $t(L.RideForWuchaoUnderEnemyBanners),
            provinceModifiers: [
               { modifier: "WarPower", type: "multiply", value: -0.15, duration: 24, province: "YuanShao" },
            ],
         },
         {
            label: () => $t(L.HoldTheCampsAndAwaitOurChance),
            modifiers: { Defense: { type: "multiply", value: 0.15, duration: 24 } },
         },
         {
            label: () => $t(L.ConserveTheGrainThatRemains),
            modifiers: { ArmyMaintenance: { type: "multiply", value: -0.15, duration: 24 } },
         },
      ],
   },
   CaoCaoEvent14: {
      name: () => $t(L.TheUnopenedLetters),
      desc: () => $t(L.TheUnopenedLettersDesc),
      image: EventImage.TKUnopenedLetters,
      condition: { province: new Set(["CaoCao"]), annexAndCore: { YuanShao: 3 } },
      buttons: [
         {
            label: () => $t(L.BurnTheLettersWithoutReadingThem),
            modifiers: { Stability: { type: "add", value: 10, duration: 36 } },
         },
         { label: () => $t(L.InvestigateTheCorrespondents), resources: { administrative: 75 } },
         {
            label: () => $t(L.DemandFreshOathsOfAllegiance),
            modifiers: { Prestige: { type: "multiply", value: 0.1, duration: 36 } },
         },
      ],
   },
   CaoCaoEvent15: {
      name: () => $t(L.TheRegistersOfYe),
      desc: () => $t(L.TheRegistersOfYeDesc),
      image: EventImage.TKRegionalAdministration,
      condition: {
         province: new Set(["CaoCao"]),
         annexAndCore: { YuanShao: Number.POSITIVE_INFINITY },
         conditions: function* (_province, save): ConditionChecks {
            yield* tkCharacterAliveChecks("CaoPi", save);
         },
      },
      buttons: [
         {
            label: () => $t(L.RemitTheTaxesOfHebei),
            custom: [transferTKCharacterEffect("CaoPi")],
            resources: { diplomatic: 75 },
            modifiers: { GoverningCapacity: { type: "add", value: 50 } },
         },
         {
            label: () => $t(L.ReorganizeTheOfficesOfYe),
            custom: [transferTKCharacterEffect("CaoPi")],
            resources: { administrative: 75 },
            modifiers: { GoverningCapacity: { type: "add", value: 50 } },
         },
         {
            label: () => $t(L.RegisterTheMilitaryHouseholds),
            custom: [transferTKCharacterEffect("CaoPi")],
            resources: { military: 75 },
            modifiers: { GoverningCapacity: { type: "add", value: 50 } },
         },
      ],
   },
   CaoCaoEvent16: {
      name: () => $t(L.ALetterInHisMothersHand),
      desc: () => $t(L.ALetterInHisMothersHandDesc),
      image: EventImage.TKChengYuLetters,
      condition: {
         province: new Set(["CaoCao"]),
         year: [207, Number.POSITIVE_INFINITY],
         conditions: function* (province, save): ConditionChecks {
            yield* tkCharacterAffiliationChecks("ChengYu", province, save);
            yield* tkCharacterAliveChecks("ChengYu", save);
            yield* tkCharacterUnaffiliatedChecks("XuShu", save);
            yield* tkCharacterAliveChecks("XuShu", save);
         },
      },
      buttons: [
         {
            label: () => $t(L.SendTheLetterToXuShu),
            resources: { diplomatic: -50 },
            custom: [transferTKCharacterEffect("XuShu")],
         },
      ],
   },
   CaoCaoEvent17: {
      name: () => $t(L.ASecondSummons),
      desc: () => $t(L.ASecondSummonsDesc),
      image: EventImage.TKSimaYiSecondSummons,
      condition: {
         province: new Set(["CaoCao"]),
         year: [208, Number.POSITIVE_INFINITY],
         conditions: function* (province, save): ConditionChecks {
            yield* minGovernmentTierChecks("Tier2", province, save);
            yield* tkCharacterUnaffiliatedChecks("SimaYi", save);
            yield* tkCharacterAliveChecks("SimaYi", save);
         },
      },
      buttons: [
         {
            label: () => $t(L.SummonSimaYiToTheSecretariat),
            resources: { diplomatic: -100 },
            custom: [transferTKCharacterEffect("SimaYi")],
         },
      ],
   },
   CaoCaoEvent18: {
      name: () => $t(L.ASongBeforeTheRiver),
      desc: () => $t(L.ASongBeforeTheRiverDesc),
      image: EventImage.TKSongBeforeTheRiver,
      condition: {
         province: new Set(["CaoCao"]),
         year: [208, Number.POSITIVE_INFINITY],
         onMap: { SunCe: true },
         annexAndCore: { LiuBiao: 5 },
         conditions: function* (province, save): ConditionChecks {
            yield* isTKCharacterRulerChecks("CaoCao", province, save);
         },
      },
      buttons: [
         {
            label: () => $t(L.HowDareHeSpoilTheOccasion),
            modifiers: {
               WarPower: { type: "multiply", value: 0.15, duration: 24 },
               Prestige: { type: "multiply", value: -0.1, duration: 24 },
            },
         },
         {
            label: () => $t(L.InviteLiuFuToExplainHisMeaning),
            modifiers: { Prestige: { type: "multiply", value: 0.1, duration: 24 } },
         },
         {
            label: () => $t(L.RaiseAnotherCupToWorthyMen),
            resources: { diplomatic: 50, military: 50 },
         },
      ],
   },
   CaoCaoEvent19: {
      name: () => $t(L.TheChainedShips),
      desc: () => $t(L.TheChainedShipsDesc),
      image: EventImage.TKPangTongChains,
      condition: {
         province: new Set(["CaoCao"]),
         year: [208, Number.POSITIVE_INFINITY],
         onMap: { SunCe: true },
         annexAndCore: { LiuBiao: 5 },
         conditions: function* (province, save): ConditionChecks {
            yield* isTKCharacterRulerChecks("CaoCao", province, save);
            yield* requireWarBetweenChecks(province, "SunCe", save);
         },
      },
      buttons: [
         {
            label: () => $t(L.ChainTheShipsAndAdvance),
            modifiers: {
               WarPower: { type: "multiply", value: 0.15, duration: 24 },
               Defense: { type: "multiply", value: -0.05, duration: 24 },
            },
         },
         {
            label: () => $t(L.KeepTheSquadronsApart),
            modifiers: {
               Defense: { type: "multiply", value: 0.15, duration: 24 },
               WarPower: { type: "multiply", value: -0.05, duration: 24 },
            },
         },
         {
            label: () => $t(L.WithdrawToTheNorthernCamps),
            modifiers: {
               TileOutput: { type: "multiply", value: 0.1, duration: 24 },
               ArmyMaintenance: { type: "multiply", value: -0.1, duration: 24 },
               WarPower: { type: "multiply", value: -0.1, duration: 24 },
            },
         },
      ],
   },
   CaoCaoEvent20: {
      name: () => $t(L.TheRoadThroughHuarong),
      desc: () => $t(L.TheRoadThroughHuarongDesc),
      image: EventImage.TKHuarongRoad,
      condition: {
         province: new Set(["CaoCao"]),
         year: [209, Number.POSITIVE_INFINITY],
         onMap: { LiuBei: true },
         annexAndCore: { LiuBiao: 5 },
         conditions: function* (province, save): ConditionChecks {
            yield* isTKCharacterRulerChecks("CaoCao", province, save);
            yield* requireWarBetweenChecks(province, "LiuBei", save);
            yield* tkCharacterAffiliationChecks("GuanYu", "LiuBei", save);
            yield* tkCharacterAliveChecks("GuanYu", save);
         },
      },
      buttons: [
         {
            label: () => $t(L.RememberTheDebtWeOweGuanYu),
            attitudes: { LiuBei: { type: "add", value: 25, duration: 36 } },
            resources: { diplomatic: 50 },
         },
         {
            label: () => $t(L.GatherTheScatteredSoldiers),
            modifiers: { Manpower: { type: "multiply", value: 0.1, duration: 36 } },
         },
         {
            label: () => $t(L.RelieveTheOfficersOfBlame),
            modifiers: { Stability: { type: "add", value: 10, duration: 36 } },
         },
      ],
   },
   CaoCaoEvent21: {
      name: () => $t(L.TheRivalryOfTheCaoBrothers),
      desc: () => $t(L.TheRivalryOfTheCaoBrothersDesc),
      image: EventImage.TKBronzeSparrowVerses,
      condition: {
         province: new Set(["CaoCao"]),
         year: [210, Number.POSITIVE_INFINITY],
         conditions: function* (province, save): ConditionChecks {
            yield* isCoreTileChecks(GreatWork.BronzeSparrowTerrace.tile, province, save);
            yield* isTKCharacterRulerChecks("CaoCao", province, save);
            yield* tkCharacterAffiliationChecks("CaoPi", province, save);
            yield* tkCharacterUnaffiliatedChecks("CaoZhi", save);
         },
      },
      buttons: [
         {
            label: () => $t(L.AffirmCaoPisSeniority),
            resources: { diplomatic: -50 },
            custom: [transferTKCharacterEffect("CaoZhi")],
            modifiers: { Stability: { type: "add", value: 10, duration: 60 } },
         },
         {
            label: () => $t(L.RewardCaoZhisLiteraryTalents),
            resources: { diplomatic: -50 },
            custom: [transferTKCharacterEffect("CaoZhi")],
            modifiers: { Prestige: { type: "multiply", value: 0.15, duration: 60 } },
         },
         {
            label: () => $t(L.GiveBothSonsDutiesAtCourt),
            resources: { diplomatic: -50 },
            custom: [transferTKCharacterEffect("CaoZhi")],
            modifiers: { AdministrativePoint: { type: "add", value: 1, duration: 60 } },
         },
      ],
   },
   CaoCaoEvent22: {
      name: () => $t(L.TheRedRobeAndTheLongBeard),
      desc: () => $t(L.TheRedRobeAndTheLongBeardDesc),
      image: EventImage.TKCaoCaoRedRobe,
      condition: {
         province: new Set(["CaoCao"]),
         year: [211, Number.POSITIVE_INFINITY],
         onMap: { MaTeng: true },
         conditions: function* (province, save): ConditionChecks {
            yield* isTKCharacterRulerChecks("CaoCao", province, save);
            yield* requireWarBetweenChecks(province, "MaTeng", save);
            yield* tkCharacterAffiliationChecks("MaChao", "MaTeng", save);
            yield* tkCharacterAliveChecks("MaChao", save);
         },
      },
      buttons: [
         {
            label: () => $t(L.FindMeAnOrdinarySoldiersCoat),
            modifiers: { Defense: { type: "multiply", value: 0.1, duration: 24 } },
         },
         { label: () => $t(L.IShallHearNoMoreOfThisAffair), resources: { military: 50 } },
         {
            label: () => $t(L.LetTheSoldiersEnjoyTheirLaughter),
            modifiers: {
               Stability: { type: "add", value: 5, duration: 24 },
               Prestige: { type: "multiply", value: 0.05, duration: 24 },
            },
         },
      ],
   },
   CaoCaoEvent23: {
      name: () => $t(L.BeyondTongPass),
      desc: () => $t(L.BeyondTongPassDesc),
      image: EventImage.TKFrontierHorseFair,
      condition: { province: new Set(["CaoCao"]), annexAndCore: { LiJue: 8, MaTeng: 2, HanSui: 2 } },
      buttons: [
         {
            label: () => $t(L.IncorporateTheWesternCavalry),
            resources: { military: 100 },
            modifiers: { WarPower: { type: "multiply", value: 0.15, duration: 36 } },
         },
         {
            label: () => $t(L.ReopenTheMarketsOfGuanzhong),
            resources: { diplomatic: 100 },
            modifiers: { TradeProfit: { type: "multiply", value: 0.15, duration: 36 } },
         },
         {
            label: () => $t(L.RestoreTheWesternCommanderies),
            resources: { administrative: 100 },
            modifiers: { LandTax: { type: "multiply", value: 0.15, duration: 36 } },
         },
      ],
   },
   CaoCaoEvent24: {
      name: () => $t(L.TheEmptyBox),
      desc: () => $t(L.TheEmptyBoxDesc),
      image: EventImage.TKXunYuEmptyBox,
      condition: {
         province: new Set(["CaoCao"]),
         year: [212, Number.POSITIVE_INFINITY],
         conditions: function* (province, save): ConditionChecks {
            yield* isTKCharacterRulerChecks("CaoCao", province, save);
            yield* tkCharacterAffiliationChecks("XunYu", province, save);
            yield* tkCharacterAliveChecks("XunYu", save);
            yield* minGovernmentTierChecks("Tier2", province, save);
         },
      },
      buttons: [
         {
            label: () => $t(L.CloseTheBoxAndSendItEmpty),
            resources: { mandate: 1 },
            modifiers: { Stability: { type: "add", value: -10, duration: 36 } },
         },
         {
            label: () => $t(L.FillItWithGiftsForOurOldFriend),
            modifiers: {
               Stability: { type: "add", value: 10, duration: 36 },
               Prestige: { type: "multiply", value: 0.1, duration: 36 },
            },
         },
         { label: () => $t(L.DeclineTheProposedHonors), resources: { consulPoint: 3 } },
      ],
   },
   CaoCaoEvent25: {
      name: () => $t(L.TheSubmissionOfHanzhong),
      desc: () => $t(L.TheSubmissionOfHanzhongDesc),
      image: EventImage.TKMountainReconciliation,
      condition: { province: new Set(["CaoCao"]), annexAndCore: { ZhangLu: 10 } },
      buttons: [
         {
            label: () => $t(L.RetainTheOfficialsOfHanzhong),
            resources: { administrative: 100 },
            modifiers: { GoverningCapacity: { type: "add", value: 50 } },
         },
         {
            label: () => $t(L.RespectTheCustomsOfTheFaithful),
            resources: { diplomatic: 100 },
            modifiers: { GoverningCapacity: { type: "add", value: 50 } },
         },
         {
            label: () => $t(L.OrganizeTheMountainGarrisons),
            resources: { military: 100 },
            modifiers: { GoverningCapacity: { type: "add", value: 50 } },
         },
      ],
   },
   CaoCaoEvent26: {
      name: () => $t(L.ChickenRibs),
      desc: () => $t(L.ChickenRibsDesc),
      image: EventImage.TKCaoCaoChickenRibs,
      condition: {
         province: new Set(["CaoCao"]),
         year: [219, Number.POSITIVE_INFINITY],
         onMap: { LiuBei: true },
         annexAndCore: { ZhangLu: 5 },
         conditions: function* (province, save): ConditionChecks {
            yield* isTKCharacterRulerChecks("CaoCao", province, save);
            yield* requireWarBetweenChecks(province, "LiuBei", save);
         },
      },
      buttons: [
         {
            label: () => $t(L.WhoAuthorizedHimToSpeakForMe),
            modifiers: {
               WarPower: { type: "multiply", value: 0.15, duration: 36 },
               Stability: { type: "add", value: -5, duration: 36 },
            },
         },
         {
            label: () => $t(L.AdmitThatHeHasReadMyThoughts),
            modifiers: {
               ArmyMaintenance: { type: "multiply", value: -0.15, duration: 36 },
               WarPower: { type: "multiply", value: -0.05, duration: 36 },
            },
         },
         {
            label: () => $t(L.SeekTheJudgmentOfOurOfficers),
            resources: { administrative: 50, military: 50 },
         },
      ],
   },
   CaoCaoEvent27: {
      name: () => $t(L.TheLastInstructionsOfCaoCao),
      desc: () => $t(L.TheLastInstructionsOfCaoCaoDesc),
      image: EventImage.TKCaoCaoLastInstructions,
      condition: {
         province: new Set(["CaoCao"]),
         year: [220, Number.POSITIVE_INFINITY],
         conditions: function* (province, save): ConditionChecks {
            yield* isTKCharacterRulerChecks("CaoCao", province, save);
            yield* tkCharacterAliveChecks("CaoPi", save);
         },
      },
      buttons: [
         {
            label: () => $t(L.EntrustTheGovernmentToCaoPi),
            custom: [tkCharacterSuccessionEffect("CaoPi")],
         },
      ],
   },
   CaoCaoEvent28: {
      name: () => $t(L.TheAbdicationOfEmperorXian),
      desc: () => $t(L.TheAbdicationOfEmperorXianDesc),
      image: EventImage.TKAbdicationAltar,
      achievement: "ThreeKingdomsWei",
      condition: {
         province: new Set(["CaoCao"]),
         year: [220, Number.POSITIVE_INFINITY],
         annexAndCore: {
            YuanShao: Number.POSITIVE_INFINITY,
            LuBu: Number.POSITIVE_INFINITY,
            TaoQian: Number.POSITIVE_INFINITY,
            YuanShu: Number.POSITIVE_INFINITY,
            KongRong: Number.POSITIVE_INFINITY,
         },
         conditions: function* (province, save): ConditionChecks {
            yield* controlsImperialCourtChecks(province, save);
            yield* minGovernmentTierChecks("Tier3", province, save);
            yield* requireProvinceNameOverrideNotEqualChecks(province, "EmpireOfChina", save);
         },
      },
      buttons: [
         {
            label: () => $t(L.ProclaimTheDynastyOfWei),
            modifiers: { GoverningCapacity: { type: "add", value: 100 } },
            custom: [setProvinceNameOverrideEffect("Wei")],
         },
         {
            label: () => $t(L.DeclineTheSealAndReformOurCourt),
            modifiers: { AdministrativePoint: { type: "add", value: 1 } },
         },
      ],
   },
   CaoCaoEvent29: {
      name: () => $t(L.TheSonsOfSimaYi),
      desc: () => $t(L.TheSonsOfSimaYiDesc),
      image: EventImage.TKSimaBrothers,
      condition: {
         province: new Set(["CaoCao"]),
         year: [228, Number.POSITIVE_INFINITY],
         conditions: function* (province, save): ConditionChecks {
            yield* minGovernmentTierChecks("Tier3", province, save);
            yield* tkCharacterAffiliationChecks("SimaYi", province, save);
            yield* tkCharacterAliveChecks("SimaYi", save);
            yield* tkCharacterUnaffiliatedChecks("SimaShi", save);
            yield* tkCharacterAliveChecks("SimaShi", save);
            yield* tkCharacterUnaffiliatedChecks("SimaZhao", save);
            yield* tkCharacterAliveChecks("SimaZhao", save);
         },
      },
      buttons: [
         {
            label: () => $t(L.AppointTheBrothersToOurService),
            resources: { diplomatic: -100 },
            custom: [transferTKCharacterEffect("SimaShi"), transferTKCharacterEffect("SimaZhao")],
         },
      ],
   },
   CaoCaoEvent30: {
      name: () => $t(L.TheIncidentAtGaopingTombs),
      desc: () => $t(L.TheIncidentAtGaopingTombsDesc),
      image: EventImage.TKGaopingGates,
      condition: {
         province: new Set(["CaoCao"]),
         year: [249, Number.POSITIVE_INFINITY],
         conditions: function* (province, save): ConditionChecks {
            yield* minGovernmentTierChecks("Tier3", province, save);
            yield* tkCharacterAffiliationChecks("SimaYi", province, save);
            yield* tkCharacterAliveChecks("SimaYi", save);
            yield* tkCharacterUnaffiliatedChecks("DengAi", save);
            yield* tkCharacterAliveChecks("DengAi", save);
            yield* tkCharacterUnaffiliatedChecks("ZhongHui", save);
            yield* tkCharacterAliveChecks("ZhongHui", save);
         },
      },
      buttons: [
         {
            label: () => $t(L.EntrustTheRegencyToSimaYi),
            resources: { diplomatic: -100 },
            custom: [transferTKCharacterEffect("DengAi"), transferTKCharacterEffect("ZhongHui")],
            modifiers: { MilitaryPoint: { type: "add", value: 1, duration: 60 } },
         },
         {
            label: () => $t(L.RestoreAuthorityToTheCaoHouse),
            resources: { diplomatic: -100 },
            custom: [transferTKCharacterEffect("DengAi"), transferTKCharacterEffect("ZhongHui")],
            modifiers: { AdministrativePoint: { type: "add", value: 1, duration: 60 } },
         },
         {
            label: () => $t(L.ReconcileTheTwoHouseholds),
            resources: { diplomatic: -100 },
            custom: [transferTKCharacterEffect("DengAi"), transferTKCharacterEffect("ZhongHui")],
            modifiers: { DiplomaticPoint: { type: "add", value: 1, duration: 60 } },
         },
      ],
   },
} as const satisfies Record<string, IGameEventConfig>;
