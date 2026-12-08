// SPDX-License-Identifier: MPL-2.0
// Copyright (C) 2026 Gemeente Amsterdam

import { act, render, screen } from '@testing-library/react'

import type configurationType from 'shared/services/configuration/__mocks__/configuration'
import configuration from 'shared/services/configuration/configuration'

import { FrontPageMessage } from './FrontPageMessage'
import { history, withAppContext } from '../../test/utils'

jest.mock('shared/services/configuration/configuration')

const mockConfiguration = configuration as typeof configurationType

describe('src/components/FrontPageMessage', () => {
  beforeEach(() => {
    configuration.language.frontPageMessage = {
      text: 'Message text',
      heading: 'Message heading',
    }
  })

  afterEach(() => {
    mockConfiguration.__reset()
  })

  it.each([
    ['Message text', 'Message heading'],
    ['Message text', ''],
    ['', 'Message heading'],
  ])(
    'renders text %p and heading %p on the wizard-step-1 page',
    (text, heading) => {
      configuration.language.frontPageMessage = { text, heading }

      const { rerender } = render(withAppContext(<FrontPageMessage />))

      act(() => {
        history.push('/incident/beschrijf')
      })

      rerender(withAppContext(<FrontPageMessage />))

      expect(screen.getByRole('alert').textContent).toBe(`${heading}${text}`)
    }
  )

  it.each([
    ['text', 'Message heading'],
    ['heading', 'Message text'],
  ])(
    'renders the remaining content when %s is undefined',
    (field, expected) => {
      Reflect.deleteProperty(configuration.language.frontPageMessage, field)

      act(() => {
        history.push('/incident/beschrijf')
      })

      render(withAppContext(<FrontPageMessage />))

      expect(screen.getByRole('alert').textContent).toBe(expected)
    }
  )

  it.each(['empty', 'missing', 'missing fields'])(
    'does not render with %s configuration',
    (state) => {
      configuration.language.frontPageMessage = { text: '', heading: '' }
      if (state === 'missing') {
        Reflect.deleteProperty(configuration.language, 'frontPageMessage')
      } else if (state === 'missing fields') {
        Reflect.deleteProperty(configuration.language.frontPageMessage, 'text')
        Reflect.deleteProperty(
          configuration.language.frontPageMessage,
          'heading'
        )
      }

      act(() => {
        history.push('/incident/beschrijf')
      })

      render(withAppContext(<FrontPageMessage />))

      expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    }
  )

  it('does not render on other pages', () => {
    const { rerender } = render(withAppContext(<FrontPageMessage />))

    act(() => {
      history.push('/incident/vulaan')
    })

    rerender(withAppContext(<FrontPageMessage />))

    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
