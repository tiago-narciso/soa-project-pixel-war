FROM node:22-alpine AS deps
WORKDIR /app

# Uniquement les manifests : le cache Docker est conservé tant qu'ils ne changent pas
COPY package.json yarn.lock ./
COPY packages/contracts/package.json packages/contracts/
COPY services/canvas-service/package.json services/canvas-service/
RUN yarn install --frozen-lockfile

# ---------- 2. Build : contracts puis canvas-service ----------
FROM deps AS builder
COPY packages/contracts packages/contracts
COPY services/canvas-service services/canvas-service
RUN yarn --cwd packages/contracts build \
 && yarn --cwd services/canvas-service build

# ---------- 3. Dépendances de production uniquement ----------
FROM node:22-alpine AS prod-deps
WORKDIR /app
COPY package.json yarn.lock ./
COPY packages/contracts/package.json packages/contracts/
COPY services/canvas-service/package.json services/canvas-service/
RUN yarn install --frozen-lockfile --production \
 && yarn cache clean

# ---------- 4. Image finale ----------
FROM node:22-alpine AS runner
ENV NODE_ENV=production
WORKDIR /app

# node_modules (avec le lien workspace @pixel-war/contracts -> packages/contracts)
COPY --from=prod-deps /app ./
COPY --from=builder /app/packages/contracts/dist ./packages/contracts/dist
COPY --from=builder /app/services/canvas-service/dist ./services/canvas-service/dist
# ServeStaticModule sert "src/public" relativement au dossier courant
COPY services/canvas-service/src/public ./services/canvas-service/src/public

WORKDIR /app/services/canvas-service
USER node
EXPOSE 3000
CMD ["node", "dist/main"]
