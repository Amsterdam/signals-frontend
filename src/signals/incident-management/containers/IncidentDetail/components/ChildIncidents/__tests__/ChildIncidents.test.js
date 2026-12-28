// SPDX-License-Identifier: MPL-2.0
// Copyright (C) 2020 - 2021 Gemeente Amsterdam
import { fireEvent, render, screen, within } from '@testing-library/react'

import { withAppContext } from 'test/utils'
import childIncidentsFixture from 'utils/__tests__/fixtures/childIncidents.json'
import incidentFixture from 'utils/__tests__/fixtures/incident.json'
import history from 'utils/__tests__/fixtures/incidentHistory.json'

import ChildIncidents from '..'
import IncidentDetailContext from '../../../context'

const update = jest.fn()

const renderWithContext = (Component) =>
  withAppContext(
    <IncidentDetailContext.Provider value={{ update }}>
      {Component}
    </IncidentDetailContext.Provider>
  )

describe('IncidentDetail/components/ChildIncidents', () => {
  beforeEach(() => {
    update.mockReset()
  })

  it('should not render anything', () => {
    const childIncidents = []
    const parent = { updated_at: null }
    render(
      withAppContext(
        <ChildIncidents
          childrenList={childIncidents}
          parent={parent}
          history={[history]}
        />
      )
    )

    expect(screen.queryByText('Deelmelding')).not.toBeInTheDocument()
    expect(screen.queryByTestId('child-incidents')).not.toBeInTheDocument()
    expect(screen.queryByTestId('no-action-button')).not.toBeInTheDocument()
  })

  it('should render correctly', () => {
    const childrenList = childIncidentsFixture.results
    const parent = { updated_at: childIncidentsFixture.results[0].updated_at }
    const childIncidents = [{ ...incidentFixture, id: childrenList[0].id }]

    const { rerender } = render(
      renderWithContext(
        <ChildIncidents
          childrenList={childrenList}
          parent={parent}
          history={[history]}
          childIncidents={childIncidents}
        />
      )
    )

    expect(screen.queryByText('Deelmelding')).toBeInTheDocument()
    expect(screen.queryByTestId('child-incidents')).toBeInTheDocument()
    expect(screen.queryByTestId('no-action-button')).toBeInTheDocument()

    const updatedParent = { updated_at: new Date().toISOString() }
    rerender(
      renderWithContext(
        <ChildIncidents
          childrenList={childrenList}
          parent={updatedParent}
          history={[history]}
          childIncidents={childIncidents}
        />
      )
    )

    expect(screen.queryByText('Deelmelding')).toBeInTheDocument()
    expect(screen.queryByTestId('child-incidents')).toBeInTheDocument()
    expect(screen.queryByTestId('no-action-button')).not.toBeInTheDocument()
  })

  it.each([{ emptyHistory: [[]] }, { emptyHistory: [[], []] }])(
    'should keep child details visible when history is empty (%#)',
    ({ emptyHistory }) => {
      const childrenList = childIncidentsFixture.results.slice(
        0,
        emptyHistory.length
      )
      const childIncidents = childrenList.map(({ id }) => ({
        ...incidentFixture,
        id,
        text: `Beschrijving deelmelding ${id}`,
      }))

      render(
        renderWithContext(
          <ChildIncidents
            childrenList={childrenList}
            parent={{ updated_at: childrenList[0].updated_at }}
            history={emptyHistory}
            childIncidents={childIncidents}
          />
        )
      )

      const items = screen.getAllByTestId('child-incident-list-item')
      expect(items).toHaveLength(childrenList.length)
      childrenList.forEach(({ id, status, category }, index) => {
        expect(within(items[index]).getByRole('link')).toHaveAttribute(
          'href',
          `/incident/${id}`
        )
        expect(within(items[index]).getByText(id)).toBeInTheDocument()
        expect(
          within(items[index]).getByText(status.state_display)
        ).toBeInTheDocument()
        expect(
          within(items[index]).getByText(
            `${category.sub} (${category.departments})`
          )
        ).toBeInTheDocument()
        expect(
          within(items[index]).getByText(`Beschrijving deelmelding ${id}`)
        ).toBeInTheDocument()
      })
      expect(screen.getAllByText('Geen geschiedenis beschikbaar')).toHaveLength(
        childrenList.length
      )
      expect(
        screen.queryByText('Geen nieuwe wijzigingen')
      ).not.toBeInTheDocument()
    }
  )

  it.each([{ mixedHistory: [[], history] }, { mixedHistory: [history, []] }])(
    'should match populated history to its child when mixed with empty history (%#)',
    ({ mixedHistory }) => {
      render(
        renderWithContext(
          <ChildIncidents
            childrenList={childIncidentsFixture.results.slice(0, 2)}
            parent={{
              updated_at: childIncidentsFixture.results[0].updated_at,
            }}
            history={mixedHistory}
          />
        )
      )

      expect(screen.getAllByTestId('child-incident-list-item')).toHaveLength(2)
      const histories = screen.getAllByTestId('child-incident-history')
      expect(
        within(histories[0]).getByText(history[0].action)
      ).toBeInTheDocument()
      expect(
        within(histories[0]).queryByText('Geen geschiedenis beschikbaar')
      ).not.toBeInTheDocument()
      expect(
        within(histories[1]).getByText('Geen geschiedenis beschikbaar')
      ).toBeInTheDocument()
      expect(
        within(histories[1]).queryByText(history[0].action)
      ).not.toBeInTheDocument()
    }
  )

  it('should reset the incident state ', async () => {
    const childrenList = childIncidentsFixture.results
    const parent = { updated_at: childIncidentsFixture.results[0].updated_at }

    render(
      renderWithContext(
        <ChildIncidents
          childrenList={childrenList}
          parent={parent}
          history={[history]}
        />
      )
    )

    const button = await screen.findByTestId('no-action-button')
    fireEvent.click(button)
    await screen.findByTestId('no-action-button')
    expect(update).toHaveBeenCalledTimes(1)
  })
})
