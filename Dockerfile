FROM node:24-alpine
WORKDIR /app/server
COPY server/package*.json ./
RUN npm ci --omit=dev --ignore-scripts --no-fund --no-audit
COPY server/server.cjs server/rooms.cjs server/party.cjs server/accounts.cjs server/engine.cjs server/town.cjs server/homes.cjs ./
COPY basis75 /app/basis75
COPY world.min.js physics70.min.js Three-LICENSE.txt index.html play.js career.js life.js district.js interface.js phone.js accounts.js city.js /app/
RUN mkdir /data && chown node:node /data && chmod 700 /data
ENV YARD_DB=/data/yard.sqlite
USER node
ENV NODE_ENV=production
HEALTHCHECK --interval=25s --timeout=4s --start-period=5s CMD node -e "fetch('http://127.0.0.1:16742/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node","server.cjs"]
