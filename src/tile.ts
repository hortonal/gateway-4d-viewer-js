export class Tile {
  dataSetId: string;
  resolution: string;
  time: string;
  x: string;
  y: string;
  z: string | null;
  extension: string;

  constructor(
    dataSetId: string,
    resolution: string,
    time: string,
    x: string,
    y: string,
    z: string | null = null,
    extension: string
  ) {
    this.dataSetId = dataSetId;
    this.resolution = resolution;
    this.time = time;
    this.x = x;
    this.y = y;
    this.z = z;
    this.extension = extension;
  }
}