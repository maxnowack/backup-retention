FROM node as build
WORKDIR /app
ADD package.json package.json
ADD package-lock.json package-lock.json
RUN npm install
ADD . .
RUN npm run build

FROM node

ENV NODE_ENV production

WORKDIR /app
COPY --from=build /app/package-lock.json /app/package-lock.json
COPY --from=build /app/package.json /app/package.json
RUN npm install --production --no-audit
COPY --from=build /app/dist /app/dist
RUN npm link

ENTRYPOINT [ "backup-retention" ]
