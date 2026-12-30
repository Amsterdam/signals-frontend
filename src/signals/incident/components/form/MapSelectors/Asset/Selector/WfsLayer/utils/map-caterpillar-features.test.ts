import { mapCaterpillarFeatures } from './map-caterpillar-features'

describe('mapCaterpillarFeatures', () => {
  it('maps WFS oaks to numeric tree IDs and the caterpillar properties', () => {
    const feature = {
      type: 'Feature' as const,
      id: 'stamgegevens.919969',
      geometry: {
        type: 'Point' as const,
        coordinates: [4.875402443819858, 52.36091050997628],
      },
      properties: {
        id: 919969,
        soortnaam: 'Quercus palustris',
        soortnaam_kort: 'Quercus',
        type_soortnaam: 'Bomen',
      },
    }

    expect(mapCaterpillarFeatures({ features: [feature] })).toEqual({
      features: [
        {
          ...feature,
          id: 919969,
          properties: {
            ...feature.properties,
            species: 'Quercus palustris',
            type: 'Eikenboom',
          },
        },
      ],
    })
    expect(feature.id).toBe('stamgegevens.919969')
  })

  it('handles an empty viewport and preserves collection metadata', () => {
    const result = { features: [], numberReturned: 0 }

    expect(mapCaterpillarFeatures(result)).toEqual(result)
  })
})
