// SPDX-License-Identifier: MPL-2.0
// Copyright (C) 2026 Gemeente Amsterdam
import { useLocation } from 'react-router-dom'

import { StyledAlert } from './styled'

export const FrontPageMessage = () => {
  const location = useLocation()

  if (!(location.pathname === '/incident/beschrijf')) return null

  return (
    <StyledAlert
      level="info"
      content="Op maandag 14 december werken wij aan deze website. Dit is tussen 12.00 en 14.00 uur. U kunt dan geen melding doen via dit formulier."
      heading="Gepland onderhoud op maandag 14 december"
    />
  )
}
