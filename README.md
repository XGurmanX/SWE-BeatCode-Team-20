This is the monorepo for BeatCode. It includes all of the services and the docker compose to run the whole thing!

# Setup

Requirements:
- Docker v26+
- Kata Containers
- Docker Compose
- NodeJS 22.x/24.x

#### Step 1.
Follow the Dispatcher setup instructions [here](./dispatcher/README.md) to set up docker to run Firecracker Kata Containers.

#### Step 2.
Create a .env file in the root of the project, and set these variables:
```sh
# Database variables
MYSQL_ROOT_PASSWORD
MYSQL_PASSWORD
# Auth0 variables
AUTH0_DOMAIN
AUTH0_AUDIENCE
AUTH0_CLIENT_ID
# Gemini Key
GEMINI_API_KEY
```

#### Step 3.
Within `./frontend`, create a file named `.env.development` with these contents. If you access the dev server from a different URL, make sure to use that URL instead.
```sh
VITE_API_BASE_URL=http://localhost:8089
```

For developing the frontend, you may need to generate certificates for HTTPS if you access the webserver anywhere other than `localhost` or `127.0.0.0/8`. See [Setting up HTTPS](./frontend/README.md) for instructions on setting up local HTTPS for the frontend development server.

# Running the project

Once the project is setup, you can start the containers using 
```sh
docker compose up
```
