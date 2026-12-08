import { ElevatorCabinState, EnterableBuildingId } from '../types/map';

export class ElevatorSystem {
  private cabins: Map<string, ElevatorCabinState> = new Map();
  private isRushHour = false;

  constructor() {
    this.ensureBuildingElevators('tqb', 10, 'TQB');
    this.ensureBuildingElevators('c7', 10, 'C7');
  }

  public ensureBuildingElevators(buildingId: EnterableBuildingId, maxFloor: number, shortLabel: string): void {
    const id1 = `${buildingId}_e1`;
    const id2 = `${buildingId}_e2`;
    if (this.cabins.has(id1)) return;

    this.cabins.set(id1, {
      cabinId: id1,
      bankId: `${buildingId}_bank`,
      buildingId,
      label: `Thang máy ${shortLabel}-1`,
      minFloor: 1,
      maxFloor,
      currentFloor: 1,
      targetFloor: null,
      queue: [],
      direction: 0,
      state: 'idle',
      doorProgress: 0,
      stateTimer: 0,
      secondsPerFloor: 1.05,
      rushLoad: 0,
    });
    this.cabins.set(id2, {
      cabinId: id2,
      bankId: `${buildingId}_bank`,
      buildingId,
      label: `Thang máy ${shortLabel}-2`,
      minFloor: 1,
      maxFloor,
      currentFloor: Math.min(maxFloor, 5),
      targetFloor: null,
      queue: [1],
      direction: -1,
      state: 'moving',
      doorProgress: 0,
      stateTimer: 0,
      secondsPerFloor: 1.05,
      rushLoad: 0,
    });
  }

  public setGameMinutes(gameMinutes: number): void {
    const h = Math.floor(gameMinutes / 60) % 24;
    const m = Math.floor(gameMinutes % 60);
    const total = h * 60 + m;
    this.isRushHour =
      (total >= 6 * 60 + 45 && total <= 7 * 60 + 35) ||
      (total >= 11 * 60 + 25 && total <= 12 * 60 + 15) ||
      (total >= 17 * 60 && total <= 17 * 60 + 45);
  }

  public getIsRushHour(): boolean {
    return this.isRushHour;
  }

  public getCabin(cabinId: string): ElevatorCabinState | undefined {
    return this.cabins.get(cabinId);
  }

  public getCabinsForBuilding(buildingId: EnterableBuildingId): ElevatorCabinState[] {
    return [...this.cabins.values()].filter((c) => c.buildingId === buildingId);
  }

  public callElevator(cabinId: string, floor: number): ElevatorCabinState | undefined {
    const cabin = this.cabins.get(cabinId);
    if (!cabin) return undefined;
    const clamped = Math.max(cabin.minFloor, Math.min(cabin.maxFloor, floor));

    if (Math.round(cabin.currentFloor) === clamped && cabin.state !== 'moving') {
      if (cabin.state === 'idle' || cabin.state === 'doors_closing') {
        cabin.state = 'doors_opening';
        cabin.stateTimer = 0;
      }
      return cabin;
    }

    if (!cabin.queue.includes(clamped)) {
      cabin.queue.push(clamped);
    }
    if (this.isRushHour && cabin.queue.length === 1 && Math.abs(cabin.currentFloor - clamped) >= 4) {
      const mid = Math.round((cabin.currentFloor + clamped) / 2);
      if (mid !== clamped && !cabin.queue.includes(mid)) {
        cabin.queue.unshift(mid);
      }
    }
    this.pickNextTarget(cabin);
    return cabin;
  }

  public startBoardingClose(cabinId: string): void {
    const cabin = this.cabins.get(cabinId);
    if (!cabin) return;
    if (cabin.state === 'doors_open' || cabin.state === 'doors_opening') {
      cabin.state = 'doors_closing';
    }
  }

  private pickNextTarget(cabin: ElevatorCabinState): void {
    if (cabin.queue.length === 0) {
      cabin.targetFloor = null;
      cabin.direction = 0;
      return;
    }
    const cur = cabin.currentFloor;
    cabin.queue.sort((a, b) => Math.abs(a - cur) - Math.abs(b - cur));
    cabin.targetFloor = cabin.queue[0];
    if (cabin.targetFloor > cur + 0.02) cabin.direction = 1;
    else if (cabin.targetFloor < cur - 0.02) cabin.direction = -1;
    else cabin.direction = 0;
  }

  public update(dt: number): void {
    const speedFactor = this.isRushHour ? 0.72 : 1.0;

    for (const cabin of this.cabins.values()) {
      switch (cabin.state) {
        case 'idle': {
          if (cabin.queue.length > 0) {
            this.pickNextTarget(cabin);
            if (cabin.targetFloor !== null) {
              if (Math.abs(cabin.currentFloor - cabin.targetFloor) < 0.03) {
                cabin.currentFloor = cabin.targetFloor;
                cabin.queue.shift();
                cabin.state = 'doors_opening';
                cabin.stateTimer = 0;
              } else {
                cabin.state = 'moving';
              }
            }
          }
          break;
        }
        case 'moving': {
          if (cabin.targetFloor === null) {
            this.pickNextTarget(cabin);
            if (cabin.targetFloor === null) {
              cabin.state = 'idle';
              break;
            }
          }
          const deltaFloors = (dt / cabin.secondsPerFloor) * speedFactor;
          const diff = cabin.targetFloor - cabin.currentFloor;
          if (Math.abs(diff) <= deltaFloors) {
            cabin.currentFloor = cabin.targetFloor;
            cabin.queue.shift();
            cabin.targetFloor = null;
            cabin.direction = 0;
            cabin.state = 'doors_opening';
            cabin.stateTimer = 0;
          } else {
            cabin.direction = diff > 0 ? 1 : -1;
            cabin.currentFloor += cabin.direction * deltaFloors;
          }
          break;
        }
        case 'doors_opening': {
          cabin.doorProgress = Math.min(1, cabin.doorProgress + dt * 2.2);
          if (cabin.doorProgress >= 1) {
            cabin.state = 'doors_open';
            cabin.stateTimer = this.isRushHour ? 4.2 : 3.4;
          }
          break;
        }
        case 'doors_open': {
          cabin.stateTimer -= dt;
          if (cabin.stateTimer <= 0) {
            cabin.state = 'doors_closing';
          }
          break;
        }
        case 'doors_closing': {
          cabin.doorProgress = Math.max(0, cabin.doorProgress - dt * 2.2);
          if (cabin.doorProgress <= 0) {
            if (cabin.queue.length > 0) {
              this.pickNextTarget(cabin);
              cabin.state = 'moving';
            } else {
              cabin.state = 'idle';
            }
          }
          break;
        }
      }
    }
  }
}
