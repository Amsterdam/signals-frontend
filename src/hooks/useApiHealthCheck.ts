// SPDX-License-Identifier: MPL-2.0
// Copyright (C) 2024 Gemeente Amsterdam
import { useEffect, useState } from 'react'

import { useDispatch } from 'react-redux'
import { useLocation, useNavigate } from 'react-router-dom'

import { showGlobalNotification } from 'containers/App/actions'
import { TYPE_LOCAL, VARIANT_ERROR } from 'containers/Notification/constants'
import configuration from 'shared/services/configuration/configuration'

const MAINTENANCE_PATH = '/onderhoud'

export const useApiHealthCheck = () => {
  const dispatch = useDispatch()
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const [status, setStatus] = useState<number | null>(null)

  const isMaintenancePage = pathname.includes(MAINTENANCE_PATH)

  useEffect(() => {
    let cancelled = false

    fetch(`${configuration.apiBaseUrl}/signals/`, { method: 'HEAD' })
      .then((response) => {
        if (!cancelled) setStatus(response.status)
      })
      .catch(() => {
        if (cancelled) return

        dispatch(
          showGlobalNotification({
            title: 'Er kon geen health check worden uitgevoerd op de API.',
            variant: VARIANT_ERROR,
            type: TYPE_LOCAL,
          })
        )
      })

    return () => {
      cancelled = true
    }
  }, [dispatch])

  useEffect(() => {
    if (status === 200 && isMaintenancePage) navigate('/')
    if (status === 503 && !isMaintenancePage) navigate(MAINTENANCE_PATH)
  }, [status, isMaintenancePage, navigate])
}
