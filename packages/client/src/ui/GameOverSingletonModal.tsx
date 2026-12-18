import { EventImage } from "../game/events/EventImages";
import { getLegacyPointsNextRun } from "../game/logic/LegacyUpgradeLogic";
import { getProvinceName } from "../game/logic/ProvinceLogic";
import { G } from "../utils/Global";
import { $t, L } from "../utils/i18n";
import { hideModal } from "../utils/ModalManager";
import { BreakdownComp } from "./BreakdownComp";
import { showPanel } from "./common/ShowPanel";
import { html } from "./components/RenderHTMLComp";
import { GameEventButton } from "./GameEventModal";
import { GenericEventModal } from "./GenericEventModal";
import { RebirthPage } from "./RebirthPage";

export function GameOverSingletonModal(): React.ReactNode {
   const provinceName = getProvinceName(G.save.state.playerProvince, G.save);
   return (
      <GenericEventModal
         title={$t(L.$1HasFallen, provinceName)}
         content={html($t(L.GameOverDesc$1, provinceName))}
         image={EventImage.EmpireDestruction.url}
         titleTooltip={() => <div className="m10">{$t(L.ImageCredit$1, EventImage.EmpireDestruction.credit)}</div>}
         buttons={[
            <GameEventButton
               key="0"
               tooltip={
                  <>
                     <div className="h2">{$t(L.LegacyPointsForNextRun)}</div>
                     <BreakdownComp breakdown={getLegacyPointsNextRun(G.save)} />
                  </>
               }
               label={$t(L.Rebirth)}
               onClick={() => {
                  hideModal();
                  showPanel(RebirthPage, {});
               }}
            />,
         ]}
      />
   );
}
