import { fromEntries, sizeOf } from "@project/shared/src/utils/Helper";
import { $t, L } from "../../../utils/i18n";
import { Province } from "../../definitions/Province";
import { Tech } from "../../definitions/Tech";
import {
   EasternMediterraneanProvinces,
   EasternRomanEmpireProvinces,
   RomanEmpireProvinces,
   Tiles,
   WesternMediterraneanProvinces,
   WesternRomanEmpireProvinces,
} from "../../definitions/TileConstants";
import type { ConditionChecks } from "../../logic/Calculation";
import {
   allyCountChecks,
   changeGovernmentTierEffect,
   eliminatedBarbariansChecks,
   isCoreTileChecks,
   minCoreTileChecks,
   setProvinceNameOverrideEffect,
   techCountChecks,
} from "../../logic/MissionLogic";
import { isGreatPowerChecks } from "../../logic/ProvinceLogic";
import { EventImage } from "../EventImages";
import type { IGameEventConfig } from "../GameEventTypes";

export const MissionEvents = {
   Mission1: {
      name: () => $t(L.AStrongAlliance),
      image: EventImage.ScipiosClemency1,
      desc: () => $t(L.AStrongAllianceDesc),
      condition: {
         conditions: function* (province, save): ConditionChecks {
            yield* allyCountChecks(2, province, save);
         },
      },
      achievement: "FormAlliance",
      buttons: [
         {
            label: () => $t(L.LetOurAlliesMarchBesideUsInWar),
            modifiers: {
               WarPower: { type: "multiply", value: 0.2, duration: 2 * 12 },
            },
         },
         {
            label: () => $t(L.OurAllianceShallElevateOurPrestige),
            modifiers: {
               Prestige: { type: "multiply", value: 0.2, duration: 2 * 12 },
            },
         },
      ],
   },
   Mission2: {
      name: () => $t(L.ANewHegemonRises),
      image: EventImage.ZenobiaCaptured,
      desc: () => $t(L.ANewHegemonRisesDesc),
      condition: {
         conditions: function* (province, save): ConditionChecks {
            yield* isGreatPowerChecks(province, save);
            yield* minCoreTileChecks(Province[province].tiles.length + 5, province, save);
         },
      },
      achievement: "BecomeGreatPower",
      buttons: [
         {
            label: () => $t(L.LetCommerceFlowThroughOurPorts),
            modifiers: {
               TradeCapacity: { type: "add", value: 1 },
               TradeProfit: { type: "multiply", value: 0.1, duration: 3 * 12 },
            },
         },
         {
            label: () => $t(L.ChannelOurStrengthIntoProduction),
            modifiers: {
               ProductionCapacity: { type: "add", value: 5 },
               TileOutput: { type: "multiply", value: 0.1, duration: 3 * 12 },
            },
         },
      ],
   },
   Mission6: {
      name: () => $t(L.AProvinceTransformed),
      image: EventImage.ImperialCity,
      desc: () => $t(L.AProvinceTransformedDesc),
      condition: {
         conditions: function* (province, save): ConditionChecks {
            yield* minCoreTileChecks(Province[province].tiles.length * 2, province, save);
         },
      },
      buttons: [
         {
            label: () => $t(L.PlanANewProvincialCapital),
            resources: {
               mandate: 1,
            },
         },
         {
            label: () => $t(L.SecureAlliesInTheSenate),
            resources: {
               consulPoint: 2,
            },
         },
         {
            label: () => $t(L.EmpowerTheProvincialGovernment),
            resources: {
               administrative: 60,
               diplomatic: 60,
               military: 60,
            },
         },
      ],
   },
   Mission11: {
      name: () => $t(L.TheReachOfOurSeal),
      image: EventImage.RomanAudience,
      desc: () => $t(L.TheReachOfOurSealDesc),
      achievement: "Reach100CoreTiles",
      condition: {
         conditions: function* (province, save): ConditionChecks {
            yield* minCoreTileChecks(100, province, save);
         },
      },
      buttons: [
         {
            label: () => $t(L.EstablishRegionalCivilOffices),
            modifiers: {
               GoverningCapacity: { type: "add", value: 200 },
               RegionalCapitalCount: { type: "add", value: 1 },
            },
            resources: { administrative: 100 },
         },
         {
            label: () => $t(L.BuildANetworkOfCivicEnvoys),
            modifiers: {
               GoverningCapacity: { type: "add", value: 200 },
               ToleratedCulture: { type: "add", value: 1 },
            },
            resources: { diplomatic: 100 },
         },
         {
            label: () => $t(L.OrganizeRegionalMilitaryStaffs),
            modifiers: {
               GoverningCapacity: { type: "add", value: 200 },
               ToleratedReligion: { type: "add", value: 1 },
            },
            resources: { military: 100 },
         },
      ],
   },
   Mission7: {
      name: () => $t(L.EveryArtMastered),
      image: EventImage.PhilosophySchool,
      desc: () => $t(L.EveryArtMasteredDesc),
      condition: {
         conditions: function* (province, save): ConditionChecks {
            yield* techCountChecks(sizeOf(Tech), province, save);
         },
      },
      achievement: "ResearchAllTechs",
      buttons: [
         {
            label: () => $t(L.PutSurveyorsToWorkOnTheTaxRolls),
            modifiers: {
               LandTax: { type: "multiply", value: 0.2 },
               GoverningCapacity: { type: "add", value: 200 },
            },
         },
         {
            label: () => $t(L.BringNewMethodsToOurWorkshops),
            modifiers: {
               TileOutput: { type: "multiply", value: 0.2 },
               GoverningCapacity: { type: "add", value: 200 },
            },
         },
         {
            label: () => $t(L.TrainOfficialsToOrganizeRecruitment),
            modifiers: {
               Manpower: { type: "multiply", value: 0.2 },
               GoverningCapacity: { type: "add", value: 200 },
            },
         },
      ],
   },
   Mission9: {
      name: () => $t(L.TheSealsOfTwoCapitals),
      image: EventImage.ImperialRescript,
      desc: () => $t(L.TheSealsOfTwoCapitalsDesc),
      achievement: "RomeAndConstantinople",
      condition: {
         conditions: function* (province, save): ConditionChecks {
            yield* isCoreTileChecks(Tiles.Rome, province, save);
            yield* isCoreTileChecks(Tiles.Constantinople, province, save);
         },
      },
      buttons: [
         {
            label: () => $t(L.DelegateAuthorityToRegionalOffices),
            modifiers: {
               GoverningCapacity: { type: "add", value: 200 },
               RegionalCapitalCount: { type: "add", value: 1 },
               AdministrativePoint: { type: "add", value: 1 },
            },
         },
         {
            label: () => $t(L.EstablishASharedDiplomaticService),
            modifiers: {
               GoverningCapacity: { type: "add", value: 200 },
               ToleratedCulture: { type: "add", value: 1 },
               DiplomaticPoint: { type: "add", value: 1 },
            },
         },
         {
            label: () => $t(L.UnifyTheMilitaryStaffs),
            modifiers: {
               GoverningCapacity: { type: "add", value: 200 },
               ToleratedReligion: { type: "add", value: 1 },
               MilitaryPoint: { type: "add", value: 1 },
            },
         },
      ],
   },
   Mission8: {
      name: () => $t(L.TheSpoilsOfVictory),
      image: EventImage.GallicSack,
      desc: () => $t(L.TheSpoilsOfVictoryDesc),
      achievement: "EliminateBarbarian",
      condition: {
         conditions: function* (province, save): ConditionChecks {
            yield* eliminatedBarbariansChecks(1, province, save);
         },
      },
      buttons: [
         {
            label: () => $t(L.SanctionPlunderForOurProvince),
            provinceUpgrades: ["RightOfPlunder"],
            modifiers: {
               RegionalCapitalCount: { type: "add", value: 1 },
               GoverningCapacity: { type: "add", value: 200 },
            },
         },
      ],
   },
   Mission4: {
      name: () => $t(L.DominionOfTheWesternSea),
      image: EventImage.NavalBattle,
      desc: () => $t(L.DominionOfTheWesternSeaDesc),
      condition: {
         annexAndCore: fromEntries(
            WesternMediterraneanProvinces.map((province) => [province, Number.POSITIVE_INFINITY]),
         ),
      },
      achievement: "DominateWesternMediterranean",
      buttons: [
         {
            label: () => $t(L.GovernTheShoresThroughLaw),
            modifiers: {
               GoverningCapacity: { type: "add", value: 200 },
               RegionalCapitalCount: { type: "add", value: 1 },
               AdministrativePoint: { type: "add", value: 1 },
            },
         },
         {
            label: () => $t(L.BindThePortsThroughDiplomacy),
            modifiers: {
               GoverningCapacity: { type: "add", value: 200 },
               ToleratedCulture: { type: "add", value: 1 },
               DiplomaticPoint: { type: "add", value: 1 },
            },
         },
         {
            label: () => $t(L.EntrustTheSeaToOurFleets),
            modifiers: {
               GoverningCapacity: { type: "add", value: 200 },
               ToleratedReligion: { type: "add", value: 1 },
               MilitaryPoint: { type: "add", value: 1 },
            },
         },
      ],
   },
   Mission5: {
      name: () => $t(L.DominionOfTheEasternSea),
      image: EventImage.ConstantinopleBuilt,
      desc: () => $t(L.DominionOfTheEasternSeaDesc),
      condition: {
         annexAndCore: fromEntries(
            EasternMediterraneanProvinces.map((province) => [province, Number.POSITIVE_INFINITY]),
         ),
      },
      achievement: "DominateEasternMediterranean",
      buttons: [
         {
            label: () => $t(L.GovernTheEasternShoresByLaw),
            modifiers: {
               GoverningCapacity: { type: "add", value: 200 },
               RegionalCapitalCount: { type: "add", value: 1 },
               AdministrativePoint: { type: "add", value: 1 },
            },
         },
         {
            label: () => $t(L.BindTheEasternPortsByTreaty),
            modifiers: {
               GoverningCapacity: { type: "add", value: 200 },
               ToleratedCulture: { type: "add", value: 1 },
               DiplomaticPoint: { type: "add", value: 1 },
            },
         },
         {
            label: () => $t(L.EntrustTheEastToOurFleets),
            modifiers: {
               GoverningCapacity: { type: "add", value: 200 },
               ToleratedReligion: { type: "add", value: 1 },
               MilitaryPoint: { type: "add", value: 1 },
            },
         },
      ],
   },
   Mission3: {
      name: () => $t(L.TheWesternRomanEmpireRestored),
      image: EventImage.CaesarsTriumph,
      desc: () => $t(L.WesternRomanEmpireRestoredDesc),
      condition: {
         annexAndCore: fromEntries(WesternRomanEmpireProvinces.map((province) => [province, Number.POSITIVE_INFINITY])),
      },
      achievement: "RestoreWesternRomanEmpire",
      wikipedia: "Western_Roman_Empire",
      buttons: [
         {
            label: () => $t(L.TheWestIsRomanOnceMore),
            modifiers: {
               GoverningCapacity: { type: "add", value: 500 },
               RegionalCapitalCount: { type: "add", value: 1 },
               AdministrativePoint: { type: "add", value: 1 },
               DiplomaticPoint: { type: "add", value: 1 },
               MilitaryPoint: { type: "add", value: 1 },
            },
            custom: [setProvinceNameOverrideEffect("WesternRomanEmpire"), changeGovernmentTierEffect("Tier4")],
         },
      ],
   },
   Mission10: {
      name: () => $t(L.TheEasternRomanEmpireRestored),
      image: EventImage.ImperialCity,
      desc: () => $t(L.EasternRomanEmpireRestoredDesc),
      condition: {
         annexAndCore: fromEntries(EasternRomanEmpireProvinces.map((province) => [province, Number.POSITIVE_INFINITY])),
      },
      achievement: "RestoreEasternRomanEmpire",
      wikipedia: "Eastern_Roman_Empire",
      buttons: [
         {
            label: () => $t(L.ProclaimTheEasternRomanEmpire),
            modifiers: {
               GoverningCapacity: { type: "add", value: 500 },
               RegionalCapitalCount: { type: "add", value: 1 },
               AdministrativePoint: { type: "add", value: 1 },
               DiplomaticPoint: { type: "add", value: 1 },
               MilitaryPoint: { type: "add", value: 1 },
            },
            custom: [setProvinceNameOverrideEffect("EasternRomanEmpire"), changeGovernmentTierEffect("Tier4")],
         },
      ],
   },
   Mission12: {
      name: () => $t(L.TheRomanEmpireRestored),
      image: EventImage.RomanTriumph2,
      desc: () => $t(L.RomanEmpireRestoredDesc),
      condition: {
         annexAndCore: fromEntries(RomanEmpireProvinces.map((province) => [province, Number.POSITIVE_INFINITY])),
      },
      achievement: "RestoreRomanEmpire",
      wikipedia: "Roman_Empire",
      buttons: [
         {
            label: () => $t(L.ProclaimOurUndividedRomanEmpire),
            resources: { mandate: 10 },
            custom: [setProvinceNameOverrideEffect("RomanEmpire"), changeGovernmentTierEffect("Tier4")],
         },
      ],
   },
} as const satisfies Record<string, IGameEventConfig>;
