type PieceBase = {
  /** Root point of the leaf in viewBox units (the pivot for the sweep). */
  x: number;
  y: number;
  /** Edge the leaf grows in from: -1, 0 or 1 on each axis. */
  mx: number;
  my: number;
  /** Swing in degrees before the leaf settles. */
  lift: number;
  /** Start time within the cover animation, 0..1. */
  start: number;
};

export type PalmPiece = PieceBase & { kind: "palm"; fill: string; ribFill: string; leaves: string; rib: string };
export type BananaPiece = PieceBase & { kind: "banana"; left: string; right: string; veins: string; rib: string };

export type PaperArt = {
  viewBox: [width: number, height: number];
  /** Ordered back to front. */
  pieces: (PalmPiece | BananaPiece)[];
};
