# Setting up HTTPS

A secure context is required for Auth0 to work properly, even in development. If you are not accessing the Vite server on `localhost` or `127.0.0.0/8`, you will need to set up HTTPS locally. Use this command to generate certificates for local development with HTTPS, replacing {CONTAINER_IP} with the IP you will access the frontend over.
```sh
openssl req -x509 -newkey rsa:2048 -sha256 -days 365 -nodes -keyout RootCA-key.pem -out RootCA.pem -subj "/CN={CONTAINER_IP}" -addext "subjectAltName=IP:{CONTAINER_IP}"
```
Place the certificates in `frontend/certs`. Your browser will give you a warning, but should allow you to continue.
