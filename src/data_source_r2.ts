import { DataSourceInterface } from './data_source_interface';
import { Tile } from './tile';


class R2BucketDataSource extends DataSourceInterface {
  bucket: R2Bucket;

  constructor(bucket: R2Bucket) {
    super();
    this.bucket = bucket;
  }

  async _getJsonFromBucket(filePath: string): Promise<any> {
    const object = await this.bucket.get(filePath);
    if (!object) throw new Error('Not Found');
    const jsonData = await object.text();
    return JSON.parse(jsonData);
  }

  async sendFileFromBucket(filePath: string): Promise<Response> {
    console.log('sending: ' + filePath)
    const object = await this.bucket.get(filePath);

    if (object === null) {
      return new Response("Object Not Found", { status: 404 });
    }

    const headers = new Headers();
    object.writeHttpMetadata(headers);
    headers.set("etag", object.httpEtag);
    // enable caching for all passed through files
    headers.set("Cache-Control", "public, max-age=2592000, immutable"); 

    return new Response(object.body, {
      headers,
    });
  }

  async _listDirectories(prefix: string): Promise<string[]> {
    const result = await this.bucket.list({ prefix, delimiter: '/' });
    return result.delimitedPrefixes;
  }

  async fileUrlsInDirectory(path: string): Promise<Response> {
    const files = [];
    const iterator = this.bucket.list({ prefix: path });

    for (const entry of (await iterator).objects) {
      files.push({ "name": entry.key.split("/").slice(-1)[0] });
    }

    return new Response(JSON.stringify(files));
  }

  async _dataSets(): Promise<Array<any>> {
    const dataSets: any[] = [];
    const paths = await this._listDirectories('GatewayData/data-sets/');

    for (const dataSetPath of paths) {
      const dataSetName = dataSetPath.split('/').slice(-2, -1)[0];

      try {
        const config = await this._getJsonFromBucket(`${dataSetPath}configuration.json`);
        dataSets.push({
          id: dataSetName,
          name: dataSetName,
          'ui-path': config['data-set']['ui-path'],
          'ui-type': config['data-set']['ui-type'],
          'last-modified': config['data-set']['last-modified'],
        });
      } catch (error) {
        console.error(`Missing configuration for data set: ${dataSetName}`);
        continue;
      }
    }

    return dataSets;
  }

  async _dataSetConfiguration(dataSetId: string): Promise<any> {
    const filePath = `GatewayData/data-sets/${dataSetId}/configuration.json`;
    return this.sendFileFromBucket(filePath);
  }

  async dataSetTiles(tileDefinition: Tile): Promise<Response> {
    const tilePath = `GatewayData/data-sets/${tileDefinition.dataSetId}/tiles/${tileDefinition.resolution}/${tileDefinition.x}_${tileDefinition.y}${tileDefinition.z ? `_${tileDefinition.z}` : ''}_${tileDefinition.time}.${tileDefinition.extension}`;
    return this.sendFileFromBucket(tilePath);
  }

  equals(other: R2BucketDataSource): boolean {
    return other.bucket === this.bucket;
  }
}

export { R2BucketDataSource };
