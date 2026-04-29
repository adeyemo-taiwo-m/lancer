# 1. Start with Node.js (The "Python" of the Javascript world)
# We use 'lts-alpine' which is the lightweight, long-term support version.
FROM node:lts-alpine

# 2. Set the working directory
WORKDIR /app

# 3. Copy the dependency file (package.json is like requirements.txt)
COPY package.json package-lock.json ./

# 4. Install dependencies
# 'npm ci' is a faster, cleaner version of 'npm install' for Docker
#RUN npm ci
RUN npm install --legacy-peer-deps

# 5. Copy the rest of the code
COPY . .

# 6. Expose the port (Vite default is 5173)
EXPOSE 5173

# 7. Start the Vite dev server with host binding for Docker
# --host 0.0.0.0 allows external access (required for Docker)
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]