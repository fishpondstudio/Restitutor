import type { CountryCode } from "@project/shared/src/utils/CountryCode";
import { uuid4, type ValueOf } from "@project/shared/src/utils/Helper";
import type { Todo } from "../ui/TodoPanel";
import type { ChronicleEntryType } from "./definitions/Chronicle";
import { SupportedSaveVersion } from "./definitions/Constant";
import type { Languages } from "./Languages";
import type { IRebirthHistory } from "./logic/LegacyUpgradeLogic";
import { DefaultShortcuts, type IShortcutConfig, type Shortcut } from "./ShortcutDefinition";

export const GameOptionFlag = {
   None: 0,
   AlwaysShowChat: 1 << 0,
   PauseGameOnEvent: 1 << 1,
   HideTutorial: 1 << 2,
   HideSteamDiscordButton: 1 << 3,
   CollapseTutorial: 1 << 4,
   ShowAllMissions: 1 << 5,
   PauseOnBlur: 1 << 6,
   EdgePanEnabled: 1 << 7,
   SkipConscriptionReductionConfirmation: 1 << 8,
   SkipArmyMaintenanceReductionConfirmation: 1 << 9,
   OnlyShowAvailableTrades: 1 << 10,
   SortMapLegendByCount: 1 << 11,
   SkipLegacyUpgradeConfirmation: 1 << 12,
   DisableDecisiveBattles: 1 << 13,
};

export type GameOptionFlag = ValueOf<typeof GameOptionFlag>;

export class GameOption {
   country: keyof typeof CountryCode = "EARTH";
   chatLanguages: Set<keyof typeof Languages> = new Set(["en"]);
   language: keyof typeof Languages = "en";
   flag: GameOptionFlag = GameOptionFlag.None | GameOptionFlag.PauseOnBlur;
   chronicleALerts: Set<ChronicleEntryType> = new Set();
   volume = 0.5;
   musicVolume = 0.5;
   edgePanSize = 20;
   wasdMovementSpeed = 500;
   wasdMovementResponsiveness = 15;
   shortcuts: Partial<Record<Shortcut, IShortcutConfig>> = structuredClone(DefaultShortcuts);
   version = SupportedSaveVersion;
   build = 0;
   chroniclePopupFrequency = 5;
   uiScale = 1;
   rebirthHistory: IRebirthHistory[] = [];
   disabledTodos = new Set<Todo>();
   id = uuid4();
}
