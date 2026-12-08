// SPDX-License-Identifier: MPL-2.0
// Copyright (C) 2024 Gemeente Amsterdam
import { render, screen } from '@testing-library/react'

import type configurationType from 'shared/services/configuration/__mocks__/configuration'
import configuration from 'shared/services/configuration/configuration'
import { withAppContext } from 'test/utils'

import MaintenancePage from './MaintenancePage'

jest.mock('shared/services/configuration/configuration')

const mockConfiguration = configuration as typeof configurationType

const DEFAULT_HEADING = 'Tijdelijk niet te gebruiken'
const DEFAULT_TEXT =
  'Wij zijn dit formulier aan het verbeteren. Daarom kunt u het formulier korte tijd niet gebruiken. Probeer het later nog eens.'

describe('MaintenancePage', () => {
  beforeEach(() => {
    configuration.language.maintenancePage = { heading: '', text: '' }
  })

  afterEach(() => {
    mockConfiguration.__reset()
  })

  it.each(['empty', 'missing'])(
    'renders defaults for %s configuration',
    (state) => {
      if (state === 'missing') {
        Reflect.deleteProperty(configuration.language, 'maintenancePage')
      }

      render(withAppContext(<MaintenancePage />))

      expect(
        screen.getByText('Melding openbare ruimte en overlast')
      ).toBeInTheDocument()
      expect(screen.getByText(DEFAULT_HEADING)).toBeInTheDocument()
      expect(screen.getByText(DEFAULT_TEXT)).toBeInTheDocument()
    }
  )

  it.each([
    ['Maintenance heading', 'Maintenance text'],
    ['Maintenance heading', ''],
    ['', 'Maintenance text'],
  ])('renders configured heading %p and text %p', (heading, text) => {
    configuration.language.maintenancePage = { heading, text }

    render(withAppContext(<MaintenancePage />))

    expect(screen.getByText(heading || DEFAULT_HEADING)).toBeInTheDocument()
    expect(screen.getByText(text || DEFAULT_TEXT)).toBeInTheDocument()
  })

  it.each([
    ['heading', DEFAULT_HEADING, 'Maintenance text'],
    ['text', 'Maintenance heading', DEFAULT_TEXT],
  ])(
    'renders the default %s when it is undefined',
    (field, expectedHeading, expectedText) => {
      configuration.language.maintenancePage = {
        heading: 'Maintenance heading',
        text: 'Maintenance text',
      }
      Reflect.deleteProperty(configuration.language.maintenancePage, field)

      render(withAppContext(<MaintenancePage />))

      expect(screen.getByText(expectedHeading)).toBeInTheDocument()
      expect(screen.getByText(expectedText)).toBeInTheDocument()
    }
  )
})
