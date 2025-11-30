# # STAGE: Development
# FROM node:18-alpine AS production

# ARG NODE_ENV=production
# ENV NODE_ENV=${NODE_ENV}

# ARG BASE_API=http://localhost:9000/
# ENV BASE_API=${BASE_API}

# WORKDIR /usr/src/api

# COPY ./package.json ./
# COPY ./package-lock.json ./

# RUN npm install -g @nestjs/cli
# RUN npm install --production=true

# RUN apk update && apk add netcat-openbsd

# COPY . .

# RUN npm run build:prod

# CMD ["sh", "-c", "npm run start"]

FROM node:18-alpine AS production

WORKDIR /usr/src/api

COPY . .

RUN npm install

RUN  npm run build:prod

RUN rm -rf ./src

EXPOSE 9000

CMD [ "npm", "run", "start:prod" ]
