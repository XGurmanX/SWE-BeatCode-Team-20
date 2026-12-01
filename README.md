This is the monorepo for BeatCode. It includes all of the services and the docker compose to run the whole thing!

# Setup

Requirements:
- Docker v26+
- Kata Containers
- Docker Compose
- NodeJS 22.x/24.x

Follow the Dispatcher setup instructions [here](./dispatcher/README.md) to set up docker to run Firecracker Kata Containers.

Create a .env file in the root of the project, and set these variables:
```sh
# Database variables
MYSQL_ROOT_PASSWORD
MYSQL_PASSWORD
# Auth0 variables
AUTH0_DOMAIN
AUTH0_AUDIENCE
AUTH0_CLIENT_ID
```

For developing the frontend, you may need to generate certificates for HTTPS if you access the webserver anywhere other than `localhost` or `127.0.0.0/8`. See [Setting up HTTPS](./frontend/README.md) for instructions on setting up local HTTPS for the frontend development server.

# Running the project

Once the project is setup, you can start the containers using 
```sh
docker compose up
```
