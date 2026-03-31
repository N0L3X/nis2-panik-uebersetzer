FROM node:18-alpine AS runner
WORKDIR /app

ENV NODE_ENV production

# Copy everything from current folder (where we synced standalone contents)
COPY . .

# Ensure .next/static and public are in the right place for the standalone server
# Next.js standalone expects them inside the project folder
RUN mkdir -p nis2-panik-uebersetzer/.next/static
RUN if [ -d "static" ]; then cp -r static/. nis2-panik-uebersetzer/.next/static/; fi
RUN if [ -d "public" ]; then cp -r public/. nis2-panik-uebersetzer/public/; fi

EXPOSE 3000

ENV PORT 3000
CMD ["node", "nis2-panik-uebersetzer/server.js"]
