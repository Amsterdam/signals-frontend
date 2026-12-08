// SPDX-License-Identifier: MPL-2.0
// Copyright (C) 2024 Gemeente Amsterdam
import type { FunctionComponent } from 'react'

import configuration from 'shared/services/configuration/configuration'

import { StyledAlert } from './styled'
import BasePage from '../BasePage'

const MaintenancePage: FunctionComponent = () => {
  const messageHeading = configuration.language?.maintenancePage?.heading
  const messageText = configuration.language?.maintenancePage?.text

  const defaultHeading = 'Tijdelijk niet te gebruiken'
  const defaultMessage =
    'Wij zijn dit formulier aan het verbeteren. Daarom kunt u het formulier korte tijd niet gebruiken. Probeer het later nog eens.'

  return (
    <BasePage
      documentTitle="Onderhoudspagina"
      pageTitle={'Melding openbare ruimte en overlast'}
    >
      <StyledAlert
        level="error"
        heading={messageHeading || defaultHeading}
        content={messageText || defaultMessage}
      />
    </BasePage>
  )
}

export default MaintenancePage
