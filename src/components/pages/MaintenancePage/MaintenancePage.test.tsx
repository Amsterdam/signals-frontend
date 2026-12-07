// SPDX-License-Identifier: MPL-2.0
// Copyright (C) 2024 Gemeente Amsterdam
import { render, screen } from '@testing-library/react'

import { withAppContext } from 'test/utils'

import MaintenancePage from './MaintenancePage'

describe('MaintenancePage', () => {
  it('should render MaintenancePage', () => {
    render(withAppContext(<MaintenancePage />))

    expect(
      screen.getByText('Melding openbare ruimte en overlast')
    ).toBeInTheDocument()
    expect(screen.getByText('Tijdelijk niet te gebruiken')).toBeInTheDocument()
    expect(
      screen.getByText(
        'U kunt nu geen melding doen. Wij werken op dit moment aan de website. Vanaf 14.00 uur werkt het formulier weer.'
      )
    ).toBeInTheDocument()
  })
})
