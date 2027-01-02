import { Switch } from "@mantine/core";
import { hasFlag, range, toggleFlag } from "@project/shared/src/utils/Helper";
import { GameOptionUpdated } from "../game/Events";
import { GameOptionFlag } from "../game/GameOption";
import { WarResult } from "../game/logic/WarLogic";
import { G } from "../utils/Global";
import { refreshOnTypedEvent } from "../utils/Hook";
import { $t, L } from "../utils/i18n";
import { colorNumber } from "./components/ColorNumber";
import { FloatingTip } from "./components/FloatingTip";

const Results: { attacksWon: number; on: WarResult; off: WarResult }[] = [
   { attacksWon: 3, on: "DecisiveVictory", off: "Success" },
   { attacksWon: 2, on: "Success", off: "Success" },
   { attacksWon: 1, on: "Repelled", off: "Repelled" },
   { attacksWon: 0, on: "CrushingDefeat", off: "Repelled" },
];

export function DecisiveBattlesSwitch(): React.ReactNode {
   refreshOnTypedEvent(GameOptionUpdated);
   return (
      <div className="row g5 m10">
         <div>{$t(L.DecisiveBattles)}</div>
         <FloatingTip fixedWidth className="p0" label={() => <DecisiveBattlesTooltip />}>
            <div className="mi sm">info</div>
         </FloatingTip>
         <div className="f1" />
         <Switch
            checked={!hasFlag(G.save.options.flag, GameOptionFlag.DisableDecisiveBattles)}
            onChange={() => {
               G.save.options.flag = toggleFlag(G.save.options.flag, GameOptionFlag.DisableDecisiveBattles);
               GameOptionUpdated.emit();
            }}
         />
      </div>
   );
}

function DecisiveBattlesTooltip(): React.ReactNode {
   return (
      <>
         <div className="h2">{$t(L.DecisiveBattles)}</div>
         <div className="m10">{$t(L.DecisiveBattlesDesc$1$2$3, "3", "2", "1")}</div>
         <div className="m10">
            <table className="data-table">
               <thead>
                  <tr>
                     <th></th>
                     <th colSpan={2}>{$t(L.On)}</th>
                     <th colSpan={2}>{$t(L.Off)}</th>
                  </tr>
               </thead>
               <tbody>
                  {Results.map(({ attacksWon, on, off }) => (
                     <tr key={attacksWon}>
                        <td>
                           <div className="row g0">
                              {range(0, 3).map((i) => (
                                 <div key={i} className="mi xs">
                                    {i < attacksWon ? "swords" : "security"}
                                 </div>
                              ))}
                           </div>
                        </td>
                        <td>{colorNumber(WarResult[on].score)}</td>
                        <td>{WarResult[on].name()}</td>
                        <td>{colorNumber(WarResult[off].score)}</td>
                        <td>{WarResult[off].name()}</td>
                     </tr>
                  ))}
               </tbody>
            </table>
         </div>
      </>
   );
}
