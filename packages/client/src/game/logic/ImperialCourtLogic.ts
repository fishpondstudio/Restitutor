import { $t, L } from "../../utils/i18n";
import { addChronicleEntry } from "../definitions/Chronicle";
import { Province } from "../definitions/Province";
import type { SaveGame } from "../GameState";
import type { ConditionChecks } from "./Calculation";
import { getProvinceName } from "./ProvinceLogic";
import { addProvinceResource } from "./ResourceLogic";
import { hasScenarioFlag } from "./ScenarioLogic";

export const CourtControllerFavorYearly = 1;

export function ensureCourtController(save: SaveGame): void {
   if (!hasScenarioFlag("ImperialCourt", save) || save.state.courtController) {
      return;
   }
   // Saves from before court control existed don't record who eliminated Li Jue, so the owner of Chang'an is assumed.
   save.state.courtController = save.state.provinces.LiJue
      ? "LiJue"
      : (save.state.tiles.get(Province.LiJue.capital)?.province ?? null);
}

export function transferCourtControl(annexedProvince: Province, province: Province, save: SaveGame): void {
   if (!hasScenarioFlag("ImperialCourt", save) || save.state.courtController !== annexedProvince) {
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

export function tickCourtController(save: SaveGame): void {
   if (!hasScenarioFlag("ImperialCourt", save) || !save.state.courtController) {
      return;
   }
   addProvinceResource("consulPoint", CourtControllerFavorYearly, save.state.courtController, save);
}

export function* controlsImperialCourtChecks(province: Province, save: SaveGame): ConditionChecks {
   (yield save.state.courtController === province)?.describe(
      $t(L.$1ControlsTheImperialCourt, getProvinceName(province, save)),
   );
}
