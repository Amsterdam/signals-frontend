import type { Feature as FeatureGeo } from 'geojson'

import type { Feature } from 'signals/incident/components/form/MapSelectors/types'

interface Result {
  features: FeatureGeo[]
}

export const mapCaterpillarFeatures = (result: Result) => {
  const mappedFeatures = result.features.map((feature) => ({
    ...feature,
    id: feature.properties?.id,
    properties: {
      ...feature.properties,
      species: feature.properties?.soortnaam,
      type: 'Eikenboom',
    },
  })) as Feature[]

  return { ...result, features: mappedFeatures }
}
