// SPDX-License-Identifier: MPL-2.0
// Copyright (C) 2024 Gemeente Amsterdam
import { act, renderHook } from '@testing-library/react-hooks'
import * as reactRedux from 'react-redux'
import * as reactRouterDom from 'react-router-dom'

import { showGlobalNotification } from 'containers/App/actions'
import { TYPE_LOCAL, VARIANT_ERROR } from 'containers/Notification/constants'
import { withAppContext } from 'test/utils'

import { useApiHealthCheck } from '../useApiHealthCheck'

jest.mock('react-router-dom', () => ({
  __esModule: true,
  ...jest.requireActual('react-router-dom'),
}))

jest.mock('react-redux', () => ({
  __esModule: true,
  ...jest.requireActual('react-redux'),
}))

const mockNavigate = jest.fn()
const mockDispatch = jest.fn()

const renderhookOptions = {
  wrapper: ({ children }: any) => withAppContext(children),
}

const mockPathname = (pathname: string) =>
  jest.spyOn(reactRouterDom, 'useLocation').mockReturnValue({
    hash: '',
    key: '',
    pathname,
    search: '',
    state: null,
  })

const healthCheckErrorNotification = showGlobalNotification({
  title: 'Er kon geen health check worden uitgevoerd op de API.',
  variant: VARIANT_ERROR,
  type: TYPE_LOCAL,
})

describe('useApiHealthCheck', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    jest.spyOn(reactRedux, 'useDispatch').mockReturnValue(mockDispatch)
    jest.spyOn(reactRouterDom, 'useNavigate').mockReturnValue(mockNavigate)
    jest.spyOn(reactRouterDom, 'useLocation').mockReturnValue({
      hash: '',
      key: '',
      pathname: '/some-path',
      search: '',
      state: null,
    })
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  it.each([
    { status: 503, pathname: '/some-path', destination: '/onderhoud' },
    { status: 503, pathname: '/onderhoud', destination: null },
    { status: 200, pathname: '/onderhoud', destination: '/' },
    { status: 200, pathname: '/some-path', destination: null },
  ])(
    'handles status $status on $pathname',
    async ({ status, pathname, destination }) => {
      jest.spyOn(reactRouterDom, 'useLocation').mockReturnValue({
        hash: '',
        key: '',
        pathname,
        search: '',
        state: null,
      })
      const response = Promise.resolve(new Response(null, { status }))
      jest.spyOn(global, 'fetch').mockReturnValue(response)

      renderHook(() => useApiHealthCheck(), renderhookOptions)

      await act(async () => {
        await response
      })

      if (destination) {
        expect(mockNavigate).toHaveBeenCalledTimes(1)
        expect(mockNavigate).toHaveBeenCalledWith(destination)
      } else {
        expect(mockNavigate).not.toHaveBeenCalled()
      }
    }
  )

  it.each([200, 503])(
    'does not repeat a health request when routing changes after status %s',
    async (status) => {
      const response = Promise.resolve(new Response(null, { status }))
      const fetchSpy = jest.spyOn(global, 'fetch').mockReturnValue(response)
      const { rerender } = renderHook(
        () => useApiHealthCheck(),
        renderhookOptions
      )

      await act(async () => {
        await response
      })

      jest.spyOn(reactRouterDom, 'useLocation').mockReturnValue({
        hash: '',
        key: '',
        pathname: '/onderhoud',
        search: '',
        state: null,
      })
      const nextNavigate = jest.fn()
      jest.spyOn(reactRouterDom, 'useNavigate').mockReturnValue(nextNavigate)

      rerender()

      await act(async () => {
        await response
      })

      expect(fetchSpy).toHaveBeenCalledTimes(1)
      if (status === 200) {
        expect(nextNavigate).toHaveBeenCalledWith('/')
      } else {
        expect(nextNavigate).not.toHaveBeenCalled()
      }
    }
  )

  it.each(['/some-path', '/onderhoud'])(
    'shows a notification and does not navigate when the request fails on %s',
    async (pathname) => {
      mockPathname(pathname)
      const response = Promise.reject(new TypeError('Failed to fetch'))
      jest.spyOn(global, 'fetch').mockReturnValue(response)

      renderHook(() => useApiHealthCheck(), renderhookOptions)

      await act(async () => {
        await response.catch(() => {})
      })

      expect(mockDispatch).toHaveBeenCalledWith(healthCheckErrorNotification)
      expect(mockNavigate).not.toHaveBeenCalled()
    }
  )

  it('does not dispatch a notification on a successful request', async () => {
    const response = Promise.resolve(new Response(null, { status: 200 }))
    jest.spyOn(global, 'fetch').mockReturnValue(response)

    renderHook(() => useApiHealthCheck(), renderhookOptions)

    await act(async () => {
      await response
    })

    expect(mockDispatch).not.toHaveBeenCalled()
  })

  it.each([
    {
      outcome: 'resolves',
      settle: (resolve: (r: Response) => void) =>
        resolve(new Response(null, { status: 503 })),
    },
    {
      outcome: 'rejects',
      settle: (_: unknown, reject: (e: Error) => void) =>
        reject(new TypeError('Failed to fetch')),
    },
  ])('ignores a request that $outcome after unmount', async ({ settle }) => {
    let resolve!: (r: Response) => void
    let reject!: (e: Error) => void
    const response = new Promise<Response>((_resolve, _reject) => {
      resolve = _resolve
      reject = _reject
    })
    jest.spyOn(global, 'fetch').mockReturnValue(response)

    const { unmount } = renderHook(() => useApiHealthCheck(), renderhookOptions)
    unmount()

    await act(async () => {
      settle(resolve, reject)
      await response.catch(() => {})
    })

    expect(mockNavigate).not.toHaveBeenCalled()
    expect(mockDispatch).not.toHaveBeenCalled()
  })
})
