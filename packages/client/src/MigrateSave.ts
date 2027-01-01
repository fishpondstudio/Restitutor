import { forEach, keysOf } from "@project/shared/src/utils/Helper";
import type { IFamily, IPerson } from "./game/definitions/Family";
import { Province } from "./game/definitions/Province";
import { ProvinceResources } from "./game/definitions/ProvinceResources";
import { ProvinceStats } from "./game/definitions/ProvinceStats";
import { addProvinceUpgrade, ProvinceUpgrades } from "./game/definitions/ProvinceUpgrades";
import { SocialClass } from "./game/definitions/SocialClass";
import { TimedActions } from "./game/definitions/TimedAction";
import { GameEvents } from "./game/events/GameEvents";
import { GameOption } from "./game/GameOption";
import { GameState, type SaveGame } from "./game/GameState";
import { emptyRelation, fixRelations, getRelations } from "./game/logic/DiplomacyLogic";
import { ensureHeir } from "./game/logic/GovernorLogic";
import { ensureCourtController } from "./game/logic/ImperialCourtLogic";
import { initProvince, setProvinceStat } from "./game/logic/ProvinceLogic";
import { provinceResourceOf } from "./game/logic/ResourceLogic";
import { getNameGenerator } from "./game/logic/ScenarioLogic";
import { socialClassInfluenceStat, socialClassLoyaltyStat } from "./game/logic/SocialClassLogic";

export function migrateSave(save: SaveGame): void {
   save.state.scenario ??= "Rome192";
   const defaultGameState = new GameState();
   const defaultGameOption = new GameOption();
   save.state = Object.assign(defaultGameState, save.state);
   save.options = Object.assign(defaultGameOption, save.options);
   for (const history of save.options.rebirthHistory) {
      history.scenario ??= "Rome192";
   }
   forEach(save.state.provinces, (province, data) => {
      data = Object.assign(
         initProvince(province, data.capital, getNameGenerator(save.state.scenario, save.options.language)),
         data,
      );
      save.state.provinces[province] = data;
      if (save.options.version === 10) {
         for (const type of ["InfantryUnitPower", "RangedUnitPower", "CavalryUnitPower"] as const) {
            for (const modifiers of [data.modifiers[type], data.dynamicModifiers[type]]) {
               for (const modifier of modifiers ?? []) {
                  if (modifier.type === "add") {
                     modifier.type = "multiply";
                     modifier.value *= 0.5;
                  }
               }
            }
         }
      }
      // Proclaiming these dynasties didn't always grant the rank of Emperor.
      if (data.nameOverride === "Wei" || data.nameOverride === "Han" || data.nameOverride === "Wu") {
         data.tier = "Tier4";
      }
      migrateFamily(data.governor, save.state.month);
      ensureHeir(province, save);
      const relations = getRelations(province, save);
      if (relations) {
         for (const [otherProvince, relation] of relations) {
            relations.set(otherProvince, Object.assign(emptyRelation(), relation));
         }
      }
      if ("socialClasses" in data) {
         forEach(SocialClass, (socialClass) => {
            setProvinceStat(
               socialClassInfluenceStat(socialClass),
               ProvinceStats[socialClassInfluenceStat(socialClass)],
               province,
               save,
            );
            setProvinceStat(
               socialClassLoyaltyStat(socialClass),
               ProvinceStats[socialClassLoyaltyStat(socialClass)],
               province,
               save,
            );
         });
         delete data.socialClasses;
      }
      Province[province].upgrades.forEach((upgrade) => {
         addProvinceUpgrade(upgrade, province, save);
      });
      for (const upgrade of data.provinceUpgrades) {
         if (!ProvinceUpgrades[upgrade]) {
            data.provinceUpgrades.delete(upgrade);
         }
      }
      for (const resource of keysOf(data.resources)) {
         if (!(resource in ProvinceResources)) {
            delete data.resources[resource];
         }
      }
      for (const stat of keysOf(data.stats)) {
         if (!(stat in ProvinceStats)) {
            delete data.stats[stat];
         }
      }
      const dismissedGeneralMonth = (data.timedActions as Map<string, number>).get("DismissGeneral");
      if (dismissedGeneralMonth !== undefined && !data.timedActions.has("GeneralAppointment")) {
         data.timedActions.set("GeneralAppointment", dismissedGeneralMonth);
      }
      for (const [timedAction, timeLeft] of data.timedActions) {
         if (!TimedActions[timedAction]) {
            data.timedActions.delete(timedAction);
         }
      }
      if (data.legacyUpgrades instanceof Map) {
         data.legacyUpgrades = new Set();
         const legacyPoints = provinceResourceOf("legacy", province, save);
         legacyPoints[1] = 0;
      }
      for (const [event] of data.events) {
         if (!GameEvents[event]) {
            data.events.delete(event);
         }
      }
      for (const event of data.usedEvents) {
         if (!GameEvents[event]) {
            data.usedEvents.delete(event);
         }
      }
   });
   if (save.options.version === 10) {
      save.options.version = 11;
   }
   fixRelations(save);
   ensureCourtController(save);
   for (const [tile, data] of save.state.tiles) {
      if (!data.autonomy) {
         data.autonomy = 0;
      }
      const modifiers = data.modifiers as typeof data.modifiers & {
         GoodsTax?: typeof data.modifiers.TileOutput;
      };
      modifiers.TileOutput ??= modifiers.GoodsTax ?? [];
      delete modifiers.GoodsTax;
   }
}

function migrateFamily(family: IFamily, currentMonth: number): void {
   const legacyFamily = family as IFamily & {
      concubines?: IPerson[];
      marriageMonth?: number;
   };
   family.concubines = legacyFamily.concubines ?? [];

   if (family.male) {
      ensureJoinMonth(family.male, Math.max(0, currentMonth - family.male.age * 12));
   }
   if (family.female) {
      const fallback = family.male
         ? (legacyFamily.marriageMonth ?? currentMonth)
         : Math.max(0, currentMonth - family.female.age * 12);
      ensureJoinMonth(family.female, fallback);
   }
   for (const concubine of family.concubines) {
      ensureJoinMonth(concubine, currentMonth);
   }
   for (const child of family.children) {
      migrateFamily(child, currentMonth);
   }
   delete legacyFamily.marriageMonth;
}

function ensureJoinMonth(person: IPerson, fallback: number): void {
   const legacyPerson = person as IPerson & { joinMonth?: number };
   legacyPerson.joinMonth ??= fallback;
}
