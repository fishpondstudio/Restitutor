import { filterInPlace, forEach, hasFlag } from "@project/shared/src/utils/Helper";
import { GameOverSingletonModal } from "../../ui/GameOverSingletonModal";
import { G, GameFlags, setSpeed } from "../../utils/Global";
import { NegotiateWhitePeaceAction } from "../actions/NegotiateWhitePeaceAction";
import type { Province } from "../definitions/Province";
import { showGameEventModal } from "../events/GameEventLogic";
import type { SaveGame } from "../GameState";
import { clearAllCaches } from "./CacheLogic";
import { getRelations } from "./DiplomacyLogic";
import { clearProvincePrestigeRankingCache } from "./ProvinceLogic";

// This function should remove `province` and clean up all references to it from `SaveGame`.
// The player's province is kept (but detached from everyone else) so its legacy points carry over to the next run.

export function cleanUpProvince(province: Province, save: SaveGame): void {
   const isPlayer = !hasFlag(G.flags, GameFlags.Sandbox) && province === save.state.playerProvince;
   forEach(save.state.provinces, (otherProvince, state) => {
      if (otherProvince === province) {
         return;
      }
      getRelations(otherProvince, save)?.delete(province);
      for (let i = 0; i < state.rivals.length; i++) {
         if (state.rivals[i] === province) {
            state.rivals[i] = null;
         }
      }
   });
   filterInPlace(save.state.wars, (war) => {
      if (war.attacker === province || war.defender === province) {
         NegotiateWhitePeaceAction(war, province, save).execute({ headless: true });
         return false;
      }
      war.coAttackers.delete(province);
      war.coDefenders.delete(province);
      return true;
   });
   for (const state of save.state.characters.values()) {
      if (state.placement?.province === province) {
         state.placement = null;
      }
   }
   if (isPlayer) {
      getRelations(province, save)?.clear();
      setSpeed(0);
      showGameEventModal(GameOverSingletonModal, {});
   } else {
      delete save.state.provinces[province];
   }
   clearAllCaches();
   clearProvincePrestigeRankingCache();
}
