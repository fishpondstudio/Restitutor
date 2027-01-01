import { forEach } from "@project/shared/src/utils/Helper";
import { $t, L } from "../../utils/i18n";
import { addChronicleEntry } from "../definitions/Chronicle";
import { Province } from "../definitions/Province";
import type { SaveGame } from "../GameState";
import type { ConditionChecks } from "./Calculation";
import { getProvinceName } from "./ProvinceLogic";
import { addProvinceResource } from "./ResourceLogic";
import { hasScenarioFlag } from "./ScenarioLogic";

export const ImperialCourtFavorYearly = 1;

export function isEmperor(province: Province, save: SaveGame): boolean {
   return save.state.provinces[province]?.tier === "Tier4";
}

export function ensureCourtController(save: SaveGame): void {
   if (!hasScenarioFlag("ImperialCourt", save)) {
      return;
   }
   if (save.state.courtController === undefined) {
      // Saves from before court control existed don't record who eliminated Li Jue, so the owner of Chang'an is assumed.
      save.state.courtController = save.state.provinces.LiJue
         ? "LiJue"
         : (save.state.tiles.get(Province.LiJue.capital)?.province ?? null);
   }
   // Saves from before emperors had their own court can have an emperor who still controls the Han court.
   if (save.state.courtController && isEmperor(save.state.courtController, save)) {
      save.state.courtController = null;
   }
}

export function transferCourtControl(annexedProvince: Province, province: Province, save: SaveGame): void {
   if (!hasScenarioFlag("ImperialCourt", save) || save.state.courtController !== annexedProvince) {
      return;
   }
   if (isEmperor(province, save)) {
      abdicateHanCourt(province, save);
      return;
   }
   save.state.courtController = province;
   addChronicleEntry(
      {
         type: "CourtControlChanged",
         content: $t(L.$1Eliminated$2AndTookControlOfTheImperialCourt, province, annexedProvince),
      },
      save,
   );
}

export function abdicateHanCourt(emperor: Province, save: SaveGame): void {
   save.state.courtController = null;
   addChronicleEntry(
      {
         type: "CourtControlChanged",
         content: $t(L.TheHanEmperorYieldedTheThroneTo$1, emperor),
      },
      save,
   );
}

export function tickImperialCourt(save: SaveGame): void {
   if (!hasScenarioFlag("ImperialCourt", save)) {
      return;
   }
   forEach(save.state.provinces, (province) => {
      if (isEmperor(province, save) || save.state.courtController === province) {
         addProvinceResource("consulPoint", ImperialCourtFavorYearly, province, save);
      }
   });
}

export function* controlsImperialCourtChecks(province: Province, save: SaveGame): ConditionChecks {
   (yield save.state.courtController === province)?.describe(
      $t(L.$1ControlsTheImperialCourt, getProvinceName(province, save)),
   );
}
