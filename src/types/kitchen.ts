export interface Appliance {
  enabled: boolean;
  fromWall: 'left' | 'right';
  position: 'c' | 'w' | number;
  width: number;
}

export interface WallConfig {
  id: string;
  width: number;
  height: number;
  position: 'left' | 'right' | 'main';
  connected: boolean;
  window: {
    enabled: boolean;
    width: number;
    height: number;
    fromWall: 'left' | 'right';
    distance: number | 'c';
  };
  sink: Appliance;
  dishwasher: {
    enabled: boolean;
    position: 'left' | 'right';
  };
  stove: Appliance;
  fridge: {
    enabled: boolean;
    fromWall: 'left' | 'right';
    width: number;
    height: number;
    position: number | 'c';
  };
}

export interface KitchenState {
  walls: WallConfig[];
  previewScale: number;
  endCondition: 'open-both' | 'open-left' | 'open-right' | 'wall-to-wall';
}
