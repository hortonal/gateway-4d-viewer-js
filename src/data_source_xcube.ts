import {Tile} from './tile'
import { DataSourceInterface } from './data_source_interface';


// XCubeDataSource class implementation in TypeScript
export class XCubeDataSource extends DataSourceInterface {
  private serverUrl: string;

  constructor(serverUrl: string) {
    super();
    this.serverUrl = serverUrl;
  }

  // Helper function to perform the request
  private async getDataFromServer(endpoint: string, requestData?: Record<string, any>, asResponse: boolean = false): Promise<string | Response> {
    try {
      const requestUrl = `${this.serverUrl}/${endpoint}`;
      const fetchOptions: RequestInit = {
        method: 'GET',
        body: requestData ? JSON.stringify(requestData) : null,
        headers: {
          'Content-Type': 'application/json',
        },
      };

      const response = await fetch(requestUrl, fetchOptions);

      if (!response.ok) {
        throw new Error(`Error fetching data from xcube server at ${this.serverUrl}`);
      }

      // If true, return response object. If false, extract response text.
      if (asResponse) {
        return response.clone();
      } else {
        return await response.text();
      }
    } catch (error) {
      console.error(`Failed to reach xcube server at ${this.serverUrl}: ${error}`);
      throw new Error('ServiceUnavailable');
    }
  }

  // Fetch the list of datasets from the xcube server
  async _dataSets(): Promise<Array<Record<string, any>>> {
    try {
      const responseText = await this.getDataFromServer('variables');
      const responseJson = JSON.parse(responseText as string);
      return responseJson.variables || [];
    } catch (error) {
      console.error('Failed to retrieve datasets:', error);
      return [];
    }
  }

  // Fetch the configuration of a specific dataset
  async _dataSetConfiguration(dataSetId: string): Promise<Record<string, any>> {
    const responseText = await this.getDataFromServer(`${dataSetId}/configuration`);
    return JSON.parse(responseText as string);
  }

  // Fetch a single tile of data
  async dataSetTiles(tileDefinition: Tile): Promise<Response> {
    const tilePathTemplate = `${tileDefinition.dataSetId}/tiles/${tileDefinition.resolution}/${tileDefinition.x}_${tileDefinition.y}_${tileDefinition.z ? tileDefinition.z : 'None'}_${tileDefinition.time}_${tileDefinition.extension}`;

    return await this.getDataFromServer(tilePathTemplate, undefined, true) as Response;
  }

  // Equality check for XCubeDataSource instances
  equals(otherObject: any): boolean {
    if (otherObject instanceof XCubeDataSource) {
      return otherObject.serverUrl === this.serverUrl;
    }
    return false;
  }
}
