// Import necessary libraries and modules
import { IRequest, AutoRouter, cors } from 'itty-router'
import { XCubeDataSource} from './data_source_xcube'
import { R2BucketDataSource } from './data_source_r2'
import { Tile } from './tile'


export interface Env {
	R2_BUCKET: R2Bucket;
  DAVE: string;
}

const DATA_SOURCE_DELIMITER = '~'

// Singleton pattern to initialise this array with env in context.
let DATA_SOURCES: Record<string, any>;
const getDataSources = (env: Env) => {
  if (!DATA_SOURCES) {
    DATA_SOURCES = {
      "DTA": new R2BucketDataSource(env.R2_BUCKET),
      "ESDL": new XCubeDataSource('https://api.earthsystemdatalab.net/api/4d_viewer'),
      // "XCUBE-DEV": new XCubeDataSource('https://deep-esdl.api.dev.brockmann-consult.de/api/4d_viewer'),
    };
  }
  return DATA_SOURCES;
};

// get preflight and corsify pair
const { preflight, corsify } = cors({
  origin: '*',
})

// Initialize the router
const router = AutoRouter({
  before: [preflight],  // add preflight upstream
  finally: [(res) => {
    if (res.body && res.body instanceof ReadableStream) {
      // Ensure the original response body is preserved
      return new Response(res.body, {
        status: res.status,
        statusText: res.statusText,
        headers: {
          ...Object.fromEntries(res.headers),
          'Access-Control-Allow-Origin': '*', // Explicitly add CORS headers
        },
      });
    }
    return res;
  }]
})

// Utility function to split API ID
const splitApiId = (compoundId: string): [any, string] => {
  const parts = compoundId.split(DATA_SOURCE_DELIMITER)
  if (!parts[0] || !DATA_SOURCES[parts[0]]) {
    throw new Error(`Invalid data source ID: ${compoundId}`);
  }

  const dataSource = DATA_SOURCES[parts[0]];
  const dataSet = parts.slice(1).join(DATA_SOURCE_DELIMITER);

  return [dataSource, dataSet];
}

router.get('/api-v1/data-sets', async ({}, env: Env) => {
  getDataSources(env)
  const dataSetsPromises = Object.keys(DATA_SOURCES).map(async (key) => {
    const dataSource = DATA_SOURCES[key]
    const dataSets = await dataSource.dataSets()
    return dataSets.map((set: any) => ({ ...set, id: `${key}${DATA_SOURCE_DELIMITER}${set.id}` }))
  })

  const allDataSets = await Promise.all(dataSetsPromises)
  return new Response(JSON.stringify(allDataSets.flat()), {
    headers: { 'Content-Type': 'application/json' },
  })
})


router.get('/api-v1/data-sets/:compound_data_set_id/tiles/:tile_info', async (request: IRequest, env: Env) => {
  getDataSources(env)
  const { compound_data_set_id, tile_info } = request.params
  if ( !compound_data_set_id || !tile_info ) {
    throw new Error(`Invalide request format: ${compound_data_set_id}, ${request.params}`);
  }
  const tile_info_parts = tile_info.split('_')
  const resolution = tile_info_parts[0]
  const time = tile_info_parts[1]
  const x = tile_info_parts[2]
  const y = tile_info_parts[3]
  const extension = tile_info_parts[tile_info_parts.length - 1]
  var z = null;

  if (tile_info_parts.length === 6) {
    z = tile_info_parts[4];
  }

  if ( !resolution || !time || !x || !y || !extension ) {
    throw new Error(`Invalide request format: ${tile_info}`);
  }

  const [data_source, data_set] = splitApiId(compound_data_set_id);
  return data_source.dataSetTiles(new Tile(data_set, resolution, time, x, y, z, extension))
});

router.get('/api-v1/data-sets/:id/configuration', async (params: IRequest, env: Env) => {
  getDataSources(env)
  if (!params?.id) {
    return new Response("Missing dataset ID", { status: 400 });
  }
  const [dataSource, dataSet] = splitApiId(params.id);
  return dataSource.dataSetConfiguration(dataSet)
})

router.get('/api-v1/color-maps', async ({}, env: Env) => {
  getDataSources(env)
  return await DATA_SOURCES['DTA'].fileUrlsInDirectory('GatewayData/colour-maps/')
})

router.get('/api-v1/configurations', async ({}, env: Env) => {
  getDataSources(env)
  return await DATA_SOURCES['DTA'].fileUrlsInDirectory('GatewayData/configurations/')
})

router.get('/api-v1/color-maps/:id.png', async (params: IRequest, env: Env) => {
  getDataSources(env)
  return DATA_SOURCES['DTA'].sendFileFromBucket(`GatewayData/colour-maps/${params?.id}.png`)
})

router.get('/', async ({ params }: IRequest) => {
  return new Response("API Service Test - Healthy")
})

// Main entry point handled by AutoRouter
export default router;
