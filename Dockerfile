################################
# Base
################################
FROM node:24-alpine AS base
LABEL maintainer="datapunt@amsterdam.nl"

WORKDIR /app

# Install dependencies
RUN apk add --no-cache git

# Change git URL because network is blocking git protocol...
RUN git config --global url."https://".insteadOf git://
RUN git config --global url."https://github.com/".insteadOf git@github.com:

COPY .eslintrc.js \
  .prettierrc \
  custom.d.ts \
  tsconfig.json \
  jest.config.js \
  babel.config.js \
  package.json \
  package-lock.json \
  app.base.json \
  app.amsterdam.json \
  /app/

RUN npm install

COPY assets /app/assets
COPY internals /app/internals
COPY src /app/src

ARG FRONTEND_TAG
ENV FRONTEND_TAG ${FRONTEND_TAG}

ARG DOMAIN_TAG
ENV DOMAIN_TAG ${DOMAIN_TAG}

ARG BUILD_ENV
ENV BUILD_ENV ${BUILD_ENV}

ARG HANDLING_MESSAGE_EXTRA_MARKDOWN
ENV HANDLING_MESSAGE_EXTRA_MARKDOWN ${HANDLING_MESSAGE_EXTRA_MARKDOWN}

RUN npm run build

ARG BUILD_NUMBER=0
RUN echo "build ${BUILD_NUMBER} - `date`" > /app/build/version.txt

################################
# Deploy
################################
FROM nginx:stable-alpine

RUN apk add --no-cache jq libstdc++

# Node and the dependencies of the config scripts that run in start.sh
COPY --from=base /usr/local/bin/node /usr/local/bin/node
COPY --from=base /app/node_modules/@exodus/schemasafe /node_modules/@exodus/schemasafe
COPY --from=base /app/node_modules/lodash /node_modules/lodash

COPY --from=base /app/build/. /usr/share/nginx/html/

COPY nginx.conf /etc/nginx/nginx.conf
COPY default.conf /etc/nginx/conf.d/

COPY start.sh /usr/local/bin/start.sh
RUN chmod +x /usr/local/bin/start.sh

COPY app.base.json /app.base.json
COPY app.amsterdam.json /app.amsterdam.json
COPY internals/schemas/app.schema.json /internals/schemas/app.schema.json
COPY internals/scripts/validate-config.js /internals/scripts/validate-config.js
COPY internals/scripts/inject-config.js /internals/scripts/inject-config.js
COPY internals/scripts/helpers/config.js /internals/scripts/helpers/config.js

# forward request and error logs to docker log collector
RUN ln -sf /dev/stdout /var/log/nginx/access.log \
  && ln -sf /dev/stderr /var/log/nginx/error.log

# Add non-privileged user
RUN adduser -D -u 1001 appuser

# Make sure appuser can change files that change in runtime
RUN touch /run/nginx.pid && \
  chown -R appuser \
  /run/nginx.pid \
  /var/cache/nginx \
  /usr/share/nginx/html/index.html \
  /usr/share/nginx/html/manifest.json

USER appuser

CMD ["/usr/local/bin/start.sh"]
EXPOSE 8080
