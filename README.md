# Gateway TS

This repo runs the 4d viewer gateway code but in typescript for simpler deployment (via cloudflare at the time of writing).

## Installing Dependencies

``` bash
npm install
```

## Running Locally

``` bash
npm start
# or
npx wrangler dev --remote src/index.ts
```

Note that the --remote flag connects the local gateway instance with the R2 bucket specified by the preview_bucket_name
in the wrangler.toml file.

## Deploying to Cloudflare Workers

``` bash
npx wrangler deploy
```

## Copying data to the R2 bucket

You need to setup an API access token via cloudflare, then install and use rclone locally. Once setup you can do
something like:

``` bash
cd %USERPROFILE%\Data\data-sets
rclone copy -P  gris_ice_surface_3413/ r2:deepesdl/GatewayData/data-sets/gris_ice_surface_3413/
```

## Some Example Test Endpoints

To check your local instance is running correctly, you can check these endpoints.

General:

- <http://127.0.0.1:8787/api-v1/data-sets>

R2 Source:

- <http://127.0.0.1:8787/api-v1/data-sets/DTA~bedrock/configuration>
- <http://127.0.0.1:8787/api-v1/data-sets/DTA~bedrock/tiles/0_0_0_0_png>
- <http://127.0.0.1:8787/api-v1/color-maps>
- <http://127.0.0.1:8787/api-v1/color-maps/Blues_alpha_ramp>

Xcube Server Source:

- <http://127.0.0.1:8787/api-v1/data-sets/ESDL~bedrock-topography-antarctica.mask/configuration>
- <http://127.0.0.1:8787/api-v1/data-sets/ESDL~bedrock-topography-antarctica.mask/tiles/0_0_0_0_png>

XCube Edge Cases:

- <http://127.0.0.1:8787/api-v1/data-sets/ESDL~deep-esdl~LC-1x2160x2160-1.0.0.levels.lccs_class/configuration>
- <http://127.0.0.1:8787/api-v1/data-sets/ESDL~deep-esdl~LC-1x2160x2160-1.0.0.levels.lccs_class/tiles/0_0_0_0_png>
