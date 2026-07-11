# 1. From
FROM node:20-alpine

# 2. WORK DIR
WORKDIR /src

# 3. COPY
COPY package*.json ./

# 4. Install
RUN npm ci 

# 5. COPY
COPY . . 

# 6. EXPOSE
EXPOSE 3000

# 7. CMD
CMD ["npm", "run", "dev"]
