import { formatNumber, formatPercent, hasFlag, range } from "@project/shared/src/utils/Helper";
import { GameStateFlags } from "../game/GameState";
import { WarResult } from "../game/logic/WarLogic";
import { G } from "../utils/Global";
import { $t, L } from "../utils/i18n";
import { colorNumber } from "./components/ColorNumber";

export function WarChanceTooltip({
   successChance,
   requiredWarScore,
}: {
   successChance: number;
   requiredWarScore: number;
}): React.ReactNode {
   const results: WarResult[] = hasFlag(G.save.state.flags, GameStateFlags.DecisiveBattles)
      ? ["DecisiveVictory", "Success", "Repelled", "CrushingDefeat"]
      : ["Success", "Success", "Repelled", "Repelled"];
   return (
      <>
         {$t(L.WarMonthlyAttacks$1$2, "3", formatPercent(successChance))}
         <div className="h10" />
         <table className="data-table">
            <thead>
               <tr>
                  <th></th>
                  <th colSpan={2}>{$t(L.WarScore)}</th>
               </tr>
            </thead>
            <tbody>
               {results.map((result, attacksLost) => (
                  <tr key={attacksLost}>
                     <td>
                        <div className="row g0">
                           {range(0, 3).map((i) => (
                              <div key={i} className="mi xs">
                                 {i < 3 - attacksLost ? "swords" : "security"}
                              </div>
                           ))}
                        </div>
                     </td>
                     <td>{colorNumber(WarResult[result].score)}</td>
                     <td>{WarResult[result].name()}</td>
                  </tr>
               ))}
            </tbody>
         </table>
         <div className="h10" />
         {$t(L.ResultsAreFromTheAttackersSideTheAttackerWinsTheWarAt$1WarScore, formatNumber(requiredWarScore))}
         <div className="h10" />
         {$t(L.WarChanceEstimateOnly)}
      </>
   );
}
