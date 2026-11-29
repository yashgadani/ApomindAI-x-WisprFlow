# ApoMind AI Mentor — container image
# Zero npm dependencies: only Node.js is needed.
FROM node:20-alpine

WORKDIR /app

# App files (no npm install needed)
COPY package.json server.js ./
COPY public ./public

ENV NODE_ENV=production \
    PORT=3000

EXPOSE 3000

# Run as the non-root "node" user that ships with the image
USER node

# Container is healthy once the app answers /api/health
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/api/health || exit 1

CMD ["node", "server.js"]
