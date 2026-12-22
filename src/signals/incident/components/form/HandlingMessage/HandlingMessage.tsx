// SPDX-License-Identifier: MPL-2.0
// Copyright (C) 2021 Gemeente Amsterdam
import type { ReactElement } from 'react'
import type { FC } from 'react'

import { Heading } from '@amsterdam/asc-ui'
import get from 'lodash/get'
import isString from 'lodash/isString'
import ReactMarkdown from 'react-markdown'

import configuration from 'shared/services/configuration/configuration'

const renderText = (
  key: string,
  name: string,
  parent: Record<string, any>
): ReactElement => {
  const replacedValue = get(parent, `meta.incidentContainer.${key}`) as string
  if (replacedValue) {
    return (
      <>
        {replacedValue.split('\n\n').map((item: string, index: number) => (
          <ReactMarkdown
            key={`${name}-${index + 1}`}
            allowedElements={['a', 'p']}
          >
            {item}
          </ReactMarkdown>
        ))}
      </>
    )
  }

  return <p>We gaan zo snel mogelijk aan de slag.</p>
}

interface HandlingMessageProps {
  meta: {
    title: string
    key: string
    name: string
    isVisible: boolean
  }
  parent: Record<string, any>
}

const HandlingMessage: FC<HandlingMessageProps> = ({ meta, parent }) => {
  const extraMarkdown = configuration.handlingMessageExtraMd

  return meta.isVisible ? (
    <div>
      <Heading as="h2" styleAs="h3">
        {meta.title}
      </Heading>

      {meta.key &&
        isString(meta.key) &&
        renderText(meta.key, meta.name, parent)}

      {extraMarkdown && (
        <ReactMarkdown allowedElements={['a', 'p', 'h2', 'h3', 'strong', 'em']}>
          {extraMarkdown}
        </ReactMarkdown>
      )}
    </div>
  ) : null
}

export default HandlingMessage
