import { Tile } from './tile';

export abstract class DataSourceInterface {
    /**
     * Query available data sets for a given child data source implementation.
     * @returns {Promise<Array<object>>} Data sets from child implementation.
     */
    public async dataSets(): Promise<Array<object>> {
      const dataSets = await this._dataSets();
      // You might need to add actual schema validation here if needed.
      // ValidateDataSetsSchema(dataSets);
      return dataSets;
    }
  
    /**
     * Abstract method to be implemented by subclasses to return data sets information.
     * @returns {Promise<Array<object>>} List of datasets.
     */
    protected abstract _dataSets(): Promise<Array<object>>;
  
    /**
     * Return data set configuration info.
     * @param {string} dataSetId - Data set identifier.
     * @returns {Promise<object>} Data set configuration dictionary.
     */
    public async dataSetConfiguration(dataSetId: string): Promise<object> {
      const configuration = await this._dataSetConfiguration(dataSetId);
      // You might need to add schema validation here
      // ValidateConfigurationSchema(configuration);
      return configuration;
    }
  
    /**
     * Abstract method to be implemented by subclasses to return configuration/meta data for a given dataset.
     * @param {string} dataSetId
     * @returns {Promise<object>}
     */
    protected abstract _dataSetConfiguration(dataSetId: string): Promise<object>;
  
    /**
     * Abstract method to fetch individual tiles.
     * @param {Tile} tileDefinition
     * @returns {Promise<Response>}
     */
    public abstract dataSetTiles(tileDefinition: Tile): Promise<Response>;
  
    /**
     * Abstract method to check object for equality.
     * @param {object} otherObject
     * @returns {boolean}
     */
    public abstract equals(otherObject: object): boolean;
  }