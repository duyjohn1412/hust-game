import { getBuildingInterior } from '../data/interiors';
import {
  EnterableBuildingId,
  ExitDoorDef,
  FloorLayout,
  InteriorBuildingDef,
  Point2D,
  StairwellDef,
} from '../types/map';

export interface FloorLocation {
  mode: 'overworld' | 'interior';
  buildingId: EnterableBuildingId | null;
  floor: number;
}

export class FloorNavigator {
  public location: FloorLocation = {
    mode: 'overworld',
    buildingId: null,
    floor: 1,
  };

  public getCurrentBuilding(): InteriorBuildingDef | null {
    if (this.location.mode !== 'interior' || !this.location.buildingId) return null;
    return getBuildingInterior(this.location.buildingId);
  }

  public getCurrentFloorLayout(): FloorLayout | null {
    const b = this.getCurrentBuilding();
    if (!b) return null;
    return b.floors[this.location.floor] ?? null;
  }

  public enterBuilding(buildingId: EnterableBuildingId, entranceId?: string): { floor: number; spawn: Point2D; layout: FloorLayout; def: InteriorBuildingDef } {
    const def = getBuildingInterior(buildingId);
    const entry = (entranceId && def.entranceSpawns[entranceId]) || Object.values(def.entranceSpawns)[0];
    this.location = {
      mode: 'interior',
      buildingId,
      floor: entry.floor,
    };
    const layout = def.floors[entry.floor];
    return {
      floor: entry.floor,
      spawn: [entry.x, entry.y],
      layout,
      def,
    };
  }

  public useStairs(
    stair: StairwellDef,
    delta: 1 | -1
  ): { ok: boolean; reason?: string; newFloor?: number; spawn?: Point2D; staminaCost: number } {
    const b = this.getCurrentBuilding();
    if (!b) return { ok: false, reason: 'Không ở trong tòa nhà', staminaCost: 0 };

    const targetFloor = this.location.floor + delta;
    if (targetFloor < stair.minFloor || targetFloor > stair.maxFloor || targetFloor < 1 || targetFloor > b.maxFloor) {
      return {
        ok: false,
        reason: delta > 0 ? `Đã ở tầng cao nhất của cầu thang này (Tầng ${this.location.floor}).` : 'Đã ở Tầng 1.',
        staminaCost: 0,
      };
    }

    const nextLayout = b.floors[targetFloor];
    const matchingStair = nextLayout?.stairwells.find((s) => s.id === stair.id);
    if (!nextLayout || !matchingStair) {
      return { ok: false, reason: 'Cầu thang này không thông lên tầng kế tiếp.', staminaCost: 0 };
    }

    this.location.floor = targetFloor;
    const staminaCost = delta > 0 ? 4 : 0;
    return {
      ok: true,
      newFloor: targetFloor,
      spawn: [matchingStair.x + matchingStair.w / 2, matchingStair.y + matchingStair.h / 2],
      staminaCost,
    };
  }

  public exitViaElevator(cabinId: string, targetFloor: number): { ok: boolean; spawn?: Point2D } {
    const b = this.getCurrentBuilding();
    if (!b) return { ok: false };
    const layout = b.floors[targetFloor];
    if (!layout) return { ok: false };
    const door = layout.elevators.find((e) => e.cabinId === cabinId);
    if (!door) return { ok: false };

    this.location.floor = targetFloor;
    return {
      ok: true,
      spawn: [door.x + door.w / 2, door.y + door.h + 32],
    };
  }

  public tryExitToOverworld(exitDoor: ExitDoorDef): { ok: boolean; reason?: string; overworldSpawn?: Point2D } {
    if (this.location.floor !== 1) {
      return {
        ok: false,
        reason: `Bạn đang ở Tầng ${this.location.floor}. Hãy đi thang bộ hoặc thang máy xuống Tầng 1 để ra ngoài!`,
      };
    }
    this.location = {
      mode: 'overworld',
      buildingId: null,
      floor: 1,
    };
    return {
      ok: true,
      overworldSpawn: exitDoor.overworldSpawn,
    };
  }
}
