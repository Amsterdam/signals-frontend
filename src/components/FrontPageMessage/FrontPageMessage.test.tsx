// SPDX-License-Identifier: MPL-2.0
// Copyright (C) 2026 Gemeente Amsterdam

import { act, render, screen } from '@testing-library/react'

import { FrontPageMessage } from './FrontPageMessage'
import { history, withAppContext } from '../../test/utils'

describe('src/components/FrontPageMessage', () => {
  it('renders on the wizard-step-1 page', () => {
    const { rerender } = render(withAppContext(<FrontPageMessage />))

    act(() => {
      history.push('/incident/beschrijf')
    })

    rerender(withAppContext(<FrontPageMessage />))

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Gepland onderhoud op maandag 14 december'
    )
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Op maandag 14 december werken wij aan deze website. Dit is tussen 12.00 en 14.00 uur. U kunt dan geen melding doen via dit formulier.'
    )
  })

  it('does not render on other pages', () => {
    const { rerender } = render(withAppContext(<FrontPageMessage />))

    act(() => {
      history.push('/incident/vulaan')
    })

    rerender(withAppContext(<FrontPageMessage />))

    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
