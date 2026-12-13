FROM node:24-alpine
WORKDIR /app/server
COPY server/package*.json ./
RUN npm ci --omit=dev --ignore-scripts --no-fund --no-audit
COPY server/server.cjs ./
COPY world.min.js Three-LICENSE.txt index.html peerjs.min.js PeerJS-LICENSE.txt /app/
USER node
ENV NODE_ENV=production
HEALTHCHECK --interval=25s --timeout=4s --start-period=5s CMD node -e "fetch('http://127.0.0.1:16742/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node","server.cjs"]
