import { createTheme, type MantineColorsTuple, MantineProvider, Portal, Progress, Tooltip } from "@mantine/core";
import "@mantine/core/styles.css";
import "@mantine/charts/styles.css";
import { Notifications } from "@mantine/notifications";
import "@mantine/notifications/styles.css";
import { initDevtools } from "@pixi/devtools";
import { Application } from "pixi.js";
import { createRoot } from "react-dom/client";
import { bootstrap } from "./Bootstrap";
import "./css/main.css";
import { FontFaces, Fonts } from "./Fonts";
import { getWebglRenderInfo } from "./game/GetWebglRenderInfo";
import { getVersion } from "./game/Version";
import { isSteam } from "./rpc/SteamClient";
import { ASCIIMapPanel } from "./ui/ASCIIMapPanel";
import { BottomPanel } from "./ui/BottomPanel";
import { BottomRightPanel } from "./ui/BottomRightPanel";
import { Popover } from "./ui/common/Popover";
import { Sidebar } from "./ui/common/SidebarManager";
import { LoadingComp } from "./ui/components/LoadingComp";
import { ModsManager } from "./ui/mods/ModsManager";
import { TopPanel } from "./ui/TopPanel";
import { WorldWarTooltip } from "./ui/WorldWarTooltip";
import { G, isDev } from "./utils/Global";
import { ModalManager } from "./utils/ModalManager";

const RomanColors: MantineColorsTuple = [
   "#fff3e9",
   "#f4e6da",
   "#e3cbb7",
   "#d3af91",
   "#c59770",
   "#bd885b",
   "#b9804f",
   "#a97142",
   "#926036",
   "#80522a",
];

const theme = createTheme({
   scale: 16 / 10,
   fontFamily: `${Fonts.MainFont}, sans-serif`,
   lineHeights: {
      xs: "1.0",
      sm: "1.1",
      md: "1.25",
      lg: "1.5",
      xl: "1.75",
   },
   colors: {
      roman: RomanColors,
   },
   primaryColor: "roman",
   components: {
      Portal: Portal.extend({
         defaultProps: {
            reuseTargetNode: true,
         },
      }),
      Tooltip: Tooltip.extend({
         defaultProps: {
            color: "gray",
            maw: "35.2rem",
            multiline: true,
         },
      }),
      Progress: Progress.extend({
         defaultProps: {
            transitionDuration: 200,
         },
      }),
      Notifications: Notifications.extend({
         classNames: {
            notification: "panel text-display",
         },
      }),
   },
   defaultRadius: "sm",
});

if (isDev()) {
   document.body.classList.add("dev");
}

FontFaces.forEach((f) => {
   document.fonts.add(f);
});

G.params = new URLSearchParams(window.location.search);
const root = document.getElementById("root")!;

if (isSteam() && G.params.has("mod")) {
   createRoot(root).render(
      <MantineProvider defaultColorScheme="dark" theme={theme}>
         <ModsManager />
      </MantineProvider>,
   );
} else {
   createRoot(root).render(
      <MantineProvider defaultColorScheme="dark" theme={theme}>
         <Notifications />
         <Sidebar />
         <TopPanel />
         <BottomPanel />
         <BottomRightPanel />
         <ASCIIMapPanel />
         <WorldWarTooltip />
         <Popover />
         <ModalManager />
         <LoadingComp />
      </MantineProvider>,
   );

   startGame();
}

async function startGame(): Promise<void> {
   const app = new Application();
   await app.init({
      resizeTo: document.body,
      autoDensity: true,
      resolution: window.devicePixelRatio,
      sharedTicker: true,
      background: 0x000000,
      backgroundAlpha: 1,
   });

   app.ticker.maxFPS = 60;

   if (isDev()) {
      initDevtools({ app });
   }

   G.pixi = app;
   document.body.appendChild(app.canvas);
   const renderer = getWebglRenderInfo(app);
   document.title = `Restitutor ${getVersion()} ${renderer}`;
   bootstrap();
}
