// SPDX-License-Identifier: MPL-2.0
// Copyright (C) 2024 Gemeente Amsterdam
import type { FunctionComponent } from 'react'

import { StyledAlert } from './styled'
import BasePage from '../BasePage'

const MaintenancePage: FunctionComponent = () => (
  <BasePage
    documentTitle="Onderhoudspagina"
    pageTitle={'Melding openbare ruimte en overlast'}
  >
    <StyledAlert
      level="error"
      heading="Tijdelijk niet te gebruiken"
      content="U kunt nu geen melding doen. Wij werken op dit moment aan de website. Vanaf 14.00 uur werkt het formulier weer."
    />
  </BasePage>
)

export default MaintenancePage
