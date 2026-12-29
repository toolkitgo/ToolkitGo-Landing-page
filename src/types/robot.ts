export type RobotMood = "happy" | "open" | "surprised" | "crying";

/** Everything the robot model needs for one picture. Angles in radians, lengths in model units (about 11 tall). */
export interface RobotPose {
  yaw: number;
  roll: number;
  hop: number;
  /** 1 = normal, below 1 = squashed. */
  squash: number;
  headYaw: number;
  headPitch: number;
  /** Leg swing, 0 = standing. */
  stride: number;
  phase: number;
  /** 0 = arm still, 1 = waving. */
  wave: number;
  waveTime: number;
  mood: RobotMood;
  /** 1 = eyes open, 0 = closed. Only used by the open eyes. */
  lids: number;
  lookX: number;
  lookY: number;
  /** 0 = dry, 1 = tears flying off the helmet. */
  cry: number;
  /** Seconds, moves the tears. */
  tears: number;
}

export interface Robot {
  resize: (width: number, height: number, pixelRatio: number) => void;
  draw: (pose: RobotPose) => void;
  dispose: () => void;
}
