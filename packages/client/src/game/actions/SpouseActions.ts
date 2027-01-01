import { clamp, formatNumber, randInt, uuid4 } from "@project/shared/src/utils/Helper";
import { startTrack } from "../../ui/Music";
import { G } from "../../utils/Global";
import { $t, L } from "../../utils/i18n";
import { hideModal } from "../../utils/ModalManager";
import type { IFamily } from "../definitions/Family";
import { PersonFlags } from "../definitions/Family";
import type { Province } from "../definitions/Province";
import type { ProvinceResourceCosts } from "../definitions/ProvinceResources";
import { isChristianReligion } from "../definitions/Religion";
import type { SocialClass } from "../definitions/SocialClass";
import { TimedActions } from "../definitions/TimedAction";
import type { IGameEffect } from "../GameEffect";
import type { SaveGame } from "../GameState";
import { showSuccess } from "../logic/AlertLogic";
import {
   canGetMarried,
   ensureHeir,
   ensureTraits,
   GovernorMaxExcl,
   GovernorMinIncl,
   isEligibleForMarriage,
   MinimumOffspringAge,
   removeEmptyFamily,
} from "../logic/GovernorLogic";
import { formatPersonName } from "../logic/NameLogic";
import { getNameGenerator, hasScenarioFlag } from "../logic/ScenarioLogic";
import { addSocialClassLoyalty } from "../logic/SocialClassLogic";
import { startTimedAction, timedActionConditions } from "../logic/TimedActionLogic";
import { requireHigherPrestige, requireMinimumAttitude } from "../logic/TreatyLogic";
import { EmptyGameAction } from "./EmptyGameAction";
import { finalizeCondition, type ICondition, type IGameAction, type IGameEffectWithName } from "./GameAction";

export function LookForLocalSpouseAction(
   socialClass: SocialClass,
   family: IFamily,
   province: Province,
   save: SaveGame,
): IGameAction {
   return {
      condition: finalizeCondition([
         {
            name: $t(L.IsEligibleForSpouse),
            value: isEligibleForMarriage(family),
         },
      ]),
      execute: ({ headless }) => {
         if (!family.male && family.female) {
            const daughter = family.female;
            family.female = null;
            removeEmptyFamily(save);
            if (!headless) {
               showSuccess($t(L.OurDaughter$1HasJoinedHerHusbandsFamily, formatPersonName(daughter.name)));
            }
         }
         if (!family.female && family.male) {
            family.female = ensureTraits({
               traits: new Set(),
               name: getNameGenerator(save.state.scenario, save.options.language).randomName({ gender: "female" }),
               age: clamp(randInt(family.male.age - 5, family.male.age + 5 + 1), 0, Number.POSITIVE_INFINITY),
               administrative: randInt(GovernorMinIncl, GovernorMaxExcl),
               diplomatic: randInt(GovernorMinIncl, GovernorMaxExcl),
               military: randInt(GovernorMinIncl, GovernorMaxExcl),
               province: province,
               flag: PersonFlags.None,
               joinMonth: save.state.month,
            });
         }
         const state = save.state.provinces[province];
         if (state) {
            addSocialClassLoyalty(socialClass, 50, province, save);
         }
         if (!headless) {
            startTrack("Wedding");
            hideModal();
         }
      },
   };
}

export function OfferMarriageAction(ours: IFamily, theirs: IFamily, province: Province, save: SaveGame): IGameAction {
   const ourPerson = ours.male ?? ours.female;
   const theirPerson = theirs.male ?? theirs.female;
   const canMarry = canGetMarried(ours, theirs);
   const conditions: ICondition[] = [];

   if (!ourPerson || !theirPerson || !canMarry) {
      conditions.push({ name: $t(L.IsEligibleForMarriage), value: false });
   } else {
      conditions.push({ name: $t(L.IsEligibleForMarriage), value: true });
      conditions.push(requireHigherPrestige(ourPerson.province, theirPerson.province, 0.75, G.save));
      conditions.push(requireMinimumAttitude(theirPerson.province, ourPerson.province, 10, G.save));
   }

   return {
      condition: finalizeCondition(conditions),
      execute: ({ headless }) => {
         if (ours.male && theirs.female) {
            theirs.female.joinMonth = save.state.month;
            ours.female = theirs.female;
            theirs.female = null;
         }
         if (ours.female && theirs.male) {
            const daughter = ours.female;
            ours.female.joinMonth = save.state.month;
            theirs.female = ours.female;
            ours.female = null;
            if (!headless) {
               showSuccess($t(L.OurDaughter$1HasJoinedHerHusbandsFamily, formatPersonName(daughter.name)));
            }
         }
         removeEmptyFamily(save);
         if (!headless) {
            startTrack("Wedding");
            hideModal();
         }
      },
   };
}

export const DivorceChristianityCost = 10;
export const DivorceMinimumMonths = 120;

export const DivorceGameEffect: IGameEffect = {
   modifiers: {
      Stability: { type: "add", value: -10, duration: DivorceMinimumMonths / 2 },
      Prestige: { type: "multiply", value: -0.1, duration: DivorceMinimumMonths / 2 },
   },
};

export function DivorceAction(province: Province, save: SaveGame): IGameAction {
   const state = save.state.provinces[province];
   if (!state) {
      return EmptyGameAction;
   }
   const marriageMonths = state.governor.female ? save.state.month - state.governor.female.joinMonth : 0;
   return {
      cost: {
         christianity: isChristianReligion(state.religion) ? DivorceChristianityCost : 0,
         gold: 1000,
      },
      condition: finalizeCondition([
         {
            name: $t(L.HaveBeenMarriedForAtLeast$1Months, formatNumber(DivorceMinimumMonths)),
            value: marriageMonths >= DivorceMinimumMonths,
            progress: [marriageMonths, DivorceMinimumMonths],
         },
      ]),
      effect: {
         name: $t(L.Divorce),
         ...DivorceGameEffect,
      },
      execute: ({ headless }) => {
         state.governor.female = null;
      },
   };
}

export function TakeLoverAction(province: Province, save: SaveGame): IGameAction {
   const state = save.state.provinces[province];
   if (!state) {
      return EmptyGameAction;
   }
   const name = getNameGenerator(save.state.scenario, save.options.language).randomName({ gender: "female" });
   let effect: IGameEffectWithName | undefined;
   const cost: ProvinceResourceCosts = { gold: 100 };
   if (!hasScenarioFlag("Concubinage", save)) {
      effect = {
         name: $t(L.TakeALoverWith$1, formatPersonName(name)),
         modifiers: {
            Stability: { type: "add", value: -5, duration: TimedActions.TakeLover.duration },
            Prestige: { type: "multiply", value: -0.05, duration: TimedActions.TakeLover.duration },
            MonthlyGold: { type: "add", value: -10, duration: TimedActions.TakeLover.duration },
         },
      };
      cost.christianity = isChristianReligion(state.religion) ? 5 : 0;
   }
   return {
      condition: finalizeCondition([
         ...timedActionConditions({ action: "TakeLover" }, province, save),
         {
            name: $t(L.OurLeaderIsAtLeast$1YearsOld, "15"),
            value: state.governor.male.age >= MinimumOffspringAge,
         },
      ]),
      cost,
      effect,
      execute: () => {
         startTimedAction("TakeLover", province, save);
         state.governor.concubines.push(
            ensureTraits({
               traits: new Set(),
               name: name,
               age: clamp(
                  randInt(state.governor.male.age - 5, state.governor.male.age + 5 + 1),
                  MinimumOffspringAge,
                  Number.POSITIVE_INFINITY,
               ),
               administrative: randInt(GovernorMinIncl, GovernorMaxExcl),
               diplomatic: randInt(GovernorMinIncl, GovernorMaxExcl),
               military: randInt(GovernorMinIncl, GovernorMaxExcl),
               province: province,
               flag: PersonFlags.None,
               joinMonth: save.state.month,
            }),
         );
      },
   };
}

export const AdoptSonMinimumLeaderAge = 20;

export function AdoptSonAction(province: Province, save: SaveGame): IGameAction {
   const state = save.state.provinces[province];
   if (!state) {
      return EmptyGameAction;
   }
   const governor = state.governor;
   return {
      cost: { mandate: 1 },
      condition: finalizeCondition([
         ...timedActionConditions({ action: "AdoptSon" }, province, save),
         {
            name: $t(L.OurLeaderIsAtLeast$1YearsOld, formatNumber(AdoptSonMinimumLeaderAge)),
            value: governor.male.age >= AdoptSonMinimumLeaderAge,
         },
         {
            name: $t(L.OurLeaderIsMarried),
            value: governor.female !== null,
         },
      ]),
      effect: {
         name: $t(L.AdoptASon),
         modifiers: {
            Prestige: { type: "multiply", value: -0.05, duration: TimedActions.AdoptSon.duration },
         },
      },
      execute: () => {
         startTimedAction("AdoptSon", province, save);
         const nameGenerator = getNameGenerator(save.state.scenario, save.options.language);
         governor.children.push({
            id: uuid4(),
            male: ensureTraits({
               traits: new Set(),
               name: nameGenerator.randomName({
                  gender: "male",
                  familyName: nameGenerator.getFamilyName(governor.male.name),
               }),
               age: randInt(5, 15 + 1),
               administrative: randInt(GovernorMinIncl, GovernorMaxExcl),
               diplomatic: randInt(GovernorMinIncl, GovernorMaxExcl),
               military: randInt(GovernorMinIncl, GovernorMaxExcl),
               province: province,
               flag: PersonFlags.None,
               joinMonth: save.state.month,
            }),
            female: null,
            concubines: [],
            children: [],
         });
         ensureHeir(province, save);
      },
   };
}
