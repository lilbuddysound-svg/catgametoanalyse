import type { TileEnvType } from "@/lib/rng";
import { Forest } from "./Forest";
import { Ruins } from "./Ruins";
import { Castle } from "./Castle";
import { Pyramid } from "./Pyramid";
import { Factory } from "./Factory";
import { SpaceStation } from "./SpaceStation";
import { DragonLair } from "./DragonLair";
import { CherryOrchard } from "./CherryOrchard";
import { VikingVillage } from "./VikingVillage";
import { MushroomLand } from "./MushroomLand";
import { MarketBazaar } from "./MarketBazaar";
import { Palace } from "./Palace";
import { IceKingdom } from "./IceKingdom";
import { JungleTemple } from "./JungleTemple";
import { CyberpunkBlock } from "./CyberpunkBlock";
import { Plains } from "./Plains";
import { Towers } from "./Towers";
import { River } from "./River";
import { Sea } from "./Sea";
import { Urban } from "./Urban";
import { Park } from "./Park";

interface Props {
  type: TileEnvType;
  tileX: number; tileZ: number; offsetX: number; offsetZ: number;
}

export function EnvironmentObjects({ type, tileX, tileZ, offsetX, offsetZ }: Props) {
  const p = { tileX, tileZ, offsetX, offsetZ };
  switch (type) {
    case "FOREST":          return <Forest {...p} />;
    case "RUINS":           return <Ruins {...p} />;
    case "CASTLE":          return <Castle {...p} />;
    case "PYRAMID":         return <Pyramid {...p} />;
    case "FACTORY":         return <Factory {...p} />;
    case "SPACE_STATION":   return <SpaceStation {...p} />;
    case "DRAGON_LAIR":     return <DragonLair {...p} />;
    case "CHERRY_ORCHARD":  return <CherryOrchard {...p} />;
    case "VIKING_VILLAGE":  return <VikingVillage {...p} />;
    case "MUSHROOM_LAND":   return <MushroomLand {...p} />;
    case "MARKET_BAZAAR":   return <MarketBazaar {...p} />;
    case "PALACE":          return <Palace {...p} />;
    case "ICE_KINGDOM":     return <IceKingdom {...p} />;
    case "JUNGLE_TEMPLE":   return <JungleTemple {...p} />;
    case "CYBERPUNK_BLOCK": return <CyberpunkBlock {...p} />;
    case "TOWERS":          return <Towers {...p} />;
    case "RIVER":           return <River {...p} />;
    case "SEA":             return <Sea {...p} />;
    case "URBAN":           return <Urban {...p} />;
    case "PARK":            return <Park {...p} />;
    case "PLAINS":
    default:                return <Plains {...p} />;
  }
}
