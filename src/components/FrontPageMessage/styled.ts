// SPDX-License-Identifier: MPL-2.0
// Copyright (C) 2026 Gemeente Amsterdam

import { Alert, themeSpacing } from '@amsterdam/asc-ui'
import styled from 'styled-components'

export const StyledAlert = styled(Alert)`
  margin: ${themeSpacing(5, 0)};

  strong,
  p {
    line-height: 1.5;
  }
`
