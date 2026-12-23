import { hasFlag, randOne } from "@project/shared/src/utils/Helper";
import { isChristianReligion } from "../game/definitions/Religion";
import { GameOptionUpdated, GameStateUpdated } from "../game/Events";
import { getCurrentWars } from "../game/logic/WarLogic";
import type { Scenario } from "../game/scenarios/Scenarios";
import { G, GameFlags } from "../utils/Global";
import { MusicPlayer, type MusicPlaylist, type MusicTrack } from "./MusicPlayer";

export const MusicTags = ["Default", "War", "Wedding", "Christian", "Funeral", "Birth"] as const;
export type MusicTag = (typeof MusicTags)[number];

interface TaggedMusicTrack extends MusicTrack {
   readonly tag: MusicTag;
   readonly scenario?: Scenario;
}

const MusicBaseUrl = "https://restitutor-music.fishpondstudio.com";

export const MusicCatalog: readonly TaggedMusicTrack[] = [
   { url: `${MusicBaseUrl}/LostFrontier.mp3`, tag: "Default", scenario: "Rome192" },
   { url: `${MusicBaseUrl}/TheAncientLegend.mp3`, tag: "Default", scenario: "Rome192" },
   { url: `${MusicBaseUrl}/RoyalCoupling.mp3`, tag: "Default", scenario: "Rome192" },
   { url: `${MusicBaseUrl}/Americana.mp3`, tag: "Default", scenario: "Rome192" },
   { url: `${MusicBaseUrl}/TempleOfTheManes.mp3`, tag: "Default", scenario: "Rome192" },
   { url: `${MusicBaseUrl}/Titan.mp3`, tag: "Default", scenario: "Rome192" },
   { url: `${MusicBaseUrl}/Angevin.mp3`, tag: "Default", scenario: "Rome192" },
   { url: `${MusicBaseUrl}/MemoriesOfStone.mp3`, tag: "Default", scenario: "Rome192" },
   { url: `${MusicBaseUrl}/MidnightTale.mp3`, tag: "Default", scenario: "Rome192" },
   { url: `${MusicBaseUrl}/VirtutesVocis.mp3`, tag: "Christian", scenario: "Rome192" },
   { url: `${MusicBaseUrl}/AmazingGrace2011.mp3`, tag: "Christian", scenario: "Rome192" },
   { url: `${MusicBaseUrl}/Legionnaire.mp3`, tag: "War", scenario: "Rome192" },
   { url: `${MusicBaseUrl}/Crusade.mp3`, tag: "War", scenario: "Rome192" },
   { url: `${MusicBaseUrl}/FiveArmies.mp3`, tag: "War", scenario: "Rome192" },
   { url: `${MusicBaseUrl}/ProcessionOfTheKing.mp3`, tag: "Wedding", scenario: "Rome192" },
   { url: `${MusicBaseUrl}/CourtOfTheQueen.mp3`, tag: "Birth", scenario: "Rome192" },
   { url: `${MusicBaseUrl}/AgnusDeiX.mp3`, tag: "Funeral", scenario: "Rome192" },

   { url: `${MusicBaseUrl}/LotusPond.mp3`, tag: "Default", scenario: "ThreeKingdoms194" },
   { url: `${MusicBaseUrl}/ShenxianDrumless.mp3`, tag: "Default", scenario: "ThreeKingdoms194" },
   { url: `${MusicBaseUrl}/Eastminster.mp3`, tag: "Default", scenario: "ThreeKingdoms194" },
   { url: `${MusicBaseUrl}/ImperialChinaCinematic.mp3`, tag: "Default", scenario: "ThreeKingdoms194" },
   { url: `${MusicBaseUrl}/AllTheTeaInChina.mp3`, tag: "Default", scenario: "ThreeKingdoms194" },
   { url: `${MusicBaseUrl}/Wuxia3Healing.mp3`, tag: "Default", scenario: "ThreeKingdoms194" },
   { url: `${MusicBaseUrl}/DragonDance.mp3`, tag: "War", scenario: "ThreeKingdoms194" },
   { url: `${MusicBaseUrl}/Wuxia3.mp3`, tag: "War", scenario: "ThreeKingdoms194" },
   { url: `${MusicBaseUrl}/Wuxia2.mp3`, tag: "War", scenario: "ThreeKingdoms194" },
   { url: `${MusicBaseUrl}/Wuxia.mp3`, tag: "War", scenario: "ThreeKingdoms194" },
   { url: `${MusicBaseUrl}/FolkChinese.mp3`, tag: "Wedding", scenario: "ThreeKingdoms194" },
   { url: `${MusicBaseUrl}/Taohua.mp3`, tag: "Birth", scenario: "ThreeKingdoms194" },
   { url: `${MusicBaseUrl}/Ripples.mp3`, tag: "Funeral", scenario: "ThreeKingdoms194" },
] as const;

let player: MusicPlayer | undefined;
let playlistTags = new Set<MusicTag>();
let playlistScenario: Scenario | undefined;
let playlist: MusicPlaylist = [];
let pendingTrack: MusicTrack | undefined;
let disposeMusic: (() => void) | undefined;

function getTracks(tags: ReadonlySet<MusicTag>): TaggedMusicTrack[] {
   return MusicCatalog.filter(
      (track) => tags.has(track.tag) && (!track.scenario || track.scenario === G.save.state.scenario),
   );
}

export function setPlaylist(tags: readonly MusicTag[]): void {
   const next = new Set(tags);
   if (
      playlistScenario === G.save.state.scenario &&
      next.size === playlistTags.size &&
      [...next].every((tag) => playlistTags.has(tag))
   )
      return;
   playlistScenario = G.save.state.scenario;
   playlistTags = next;
   playlist = getTracks(playlistTags);
   player?.setPlaylist(playlist);
}

export function startTrack(tag: MusicTag): void {
   if (hasFlag(G.flags, GameFlags.Sandbox)) return;
   const candidates = getTracks(new Set([tag]));
   if (candidates.length === 0) return;
   const track = randOne(candidates);
   if (player) {
      player.playTrack(track);
   } else {
      pendingTrack = track;
   }
}

export function initMusic(): void {
   disposeMusic?.();
   const music = new MusicPlayer();
   player = music;
   updatePlaylist();
   music.setPlaylist(playlist);
   if (pendingTrack) {
      music.playTrack(pendingTrack);
      pendingTrack = undefined;
   }
   music.setVolume(G.save.options.musicVolume);
   const options = GameOptionUpdated.on(() => music.setVolume(G.save.options.musicVolume));
   const state = GameStateUpdated.on(updatePlaylist);
   const listeners = new AbortController();
   const events = { signal: listeners.signal };
   const updatePlayback = () => {
      if (document.hidden || !document.hasFocus()) music.pause();
      else music.resume();
   };
   const dispose = () => {
      listeners.abort();
      options.dispose();
      state.dispose();
      music.dispose();
      if (player === music) player = undefined;
   };
   window.addEventListener("pointerdown", updatePlayback, events);
   window.addEventListener("keydown", updatePlayback, events);
   window.addEventListener("focus", updatePlayback, events);
   window.addEventListener("blur", updatePlayback, events);
   document.addEventListener("visibilitychange", updatePlayback, events);
   window.addEventListener("pageshow", updatePlayback, events);
   window.addEventListener("pagehide", (event) => (event.persisted ? music.pause() : dispose()), events);
   disposeMusic = dispose;
   updatePlayback();
}

function updatePlaylist(): void {
   if (getCurrentWars(G.save.state.playerProvince, G.save).length > 0) {
      setPlaylist(["War"]);
   } else {
      const tags: MusicTag[] = ["Default"];
      const state = G.save.state.provinces[G.save.state.playerProvince];
      if (state && isChristianReligion(state.religion)) {
         tags.push("Christian");
      }
      setPlaylist(tags);
   }
}

if (import.meta.hot) {
   import.meta.hot.dispose(() => disposeMusic?.());
}
