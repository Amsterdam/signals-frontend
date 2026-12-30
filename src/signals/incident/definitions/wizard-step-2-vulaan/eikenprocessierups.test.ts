import eikenprocessierups from './eikenprocessierups'
import amsterdamConfiguration from '../../../../../app.amsterdam.json'

jest.mock('shared/services/configuration/configuration', () => {
  const merge = jest.requireActual('lodash/merge')

  return merge(
    {},
    jest.requireActual('../../../../../app.base.json'),
    jest.requireActual('../../../../../app.amsterdam.json')
  )
})

describe('definition eikenprocessierups', () => {
  it('has a defined set of controls', () => {
    const keys = Object.keys(eikenprocessierups)

    expect(keys).toStrictEqual([
      'extra_eikenprocessierups',
      'extra_nest_grootte',
    ])
  })

  it('uses the WFS endpoint with an oak-only viewport filter', () => {
    const { meta } = eikenprocessierups.extra_eikenprocessierups

    expect(meta.endpoint).toBe(
      amsterdamConfiguration.map.layers.eikenprocessierups
    )
    expect(meta.wfsFilter).toBe(
      '<PropertyIsEqualTo><PropertyName>soortnaam_kort</PropertyName><Literal>Quercus</Literal></PropertyIsEqualTo><BBOX><PropertyName>geometrie</PropertyName><gml:Envelope srsName="{srsName}"><lowerCorner>{west} {south}</lowerCorner><upperCorner>{east} {north}</upperCorner></gml:Envelope></BBOX>'
    )
  })
})
