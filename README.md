# Swagger Closure Verification Demo Jar

This project builds a self-contained Java HTTP service jar that verifies Swagger production exposure paths are closed by returning `404 Not Found` for those paths.

## Requirements

- Java 8 is supported. The project avoids Java 9+ language features and APIs so it can run on servers with `java version "1.8.0_25"`.

## Build

```bash
make package
```

This creates `target/swagger-exposure-demo-1.0.0.jar` locally. The generated `target/` directory is intentionally ignored and the jar is not committed, so pushes contain only text source/build files and do not violate binary-file repository policies.

If Maven plugin dependencies are available in your environment, `mvn clean package` can also be used. Both build paths compile with Java 8 source/target compatibility.

## Run

```bash
java -jar target/swagger-exposure-demo-1.0.0.jar --server.port=8080
```

By default the service binds to `127.0.0.1` and listens on port `8080`, so startup logs show a usable local URL such as `http://127.0.0.1:8080` instead of `http://0.0.0.0:8080`. The service also accepts the `PORT` environment variable and `--server.host=` argument. Use `--server.host=0.0.0.0` only when you intentionally need remote machines to connect to this demo service.

## Verification URLs

After startup, the following Swagger paths intentionally return `404 Not Found` so you can verify the exposure has been closed:

- `http://localhost:8080/swagger-ui.html`
- `http://localhost:8080/swagger-ui/`
- `http://localhost:8080/v2/api-docs`
- `http://localhost:8080/v3/api-docs`
- `http://localhost:8080/swagger-resources`

The health endpoints `/` and `/health` return `200 OK`; Swagger paths and all other unknown paths return `404 Not Found`.
