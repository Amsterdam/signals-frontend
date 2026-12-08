// SPDX-License-Identifier: MPL-2.0
// Copyright (C) 2026 Gemeente Amsterdam
import { useLocation } from 'react-router-dom'

import configuration from 'shared/services/configuration/configuration'

import { StyledAlert } from './styled'

export const FrontPageMessage = () => {
  const location = useLocation()
  const messageText = configuration.language?.frontPageMessage?.text
  const messageHeading = configuration.language?.frontPageMessage?.heading

  if (
    location.pathname !== '/incident/beschrijf' ||
    (!messageText && !messageHeading)
  )
    return null

  return (
    <StyledAlert
      level="info"
      content={messageText || undefined}
      heading={messageHeading || undefined}
    />
  )
}
