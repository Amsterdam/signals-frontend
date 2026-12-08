// SPDX-License-Identifier: MPL-2.0
// Copyright (C) 2024 Gemeente Amsterdam
import { render, screen } from '@testing-library/react'

import configuration from 'shared/services/configuration/configuration'
import { withAppContext } from 'test/utils'

import MaintenancePage from './MaintenancePage'

jest.mock('shared/services/configuration/configuration')

describe('MaintenancePage', () => {
  beforeEach(() => {
    configuration.language.maintenancePage = { heading: '', text: '' }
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
      expect(
        screen.getByText('Tijdelijk niet te gebruiken')
      ).toBeInTheDocument()
      expect(
        screen.getByText(
          'Wij zijn dit formulier aan het verbeteren. Daarom kunt u het formulier korte tijd niet gebruiken. Probeer het later nog eens.'
        )
      ).toBeInTheDocument()
    }
  )

  it.each([
    ['Maintenance heading', 'Maintenance text'],
    ['Maintenance heading', ''],
    ['', 'Maintenance text'],
  ])('renders configured heading %p and text %p', (heading, text) => {
    configuration.language.maintenancePage = { heading, text }

    render(withAppContext(<MaintenancePage />))

    expect(
      screen.getByText(heading || 'Tijdelijk niet te gebruiken')
    ).toBeInTheDocument()
    expect(
      screen.getByText(
        text ||
          'Wij zijn dit formulier aan het verbeteren. Daarom kunt u het formulier korte tijd niet gebruiken. Probeer het later nog eens.'
      )
    ).toBeInTheDocument()
  })
})
