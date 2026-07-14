# Swagger Exposure Demo Jar

This project builds a self-contained Java HTTP service jar that reproduces the Swagger production exposure paths described in the vulnerability report.

## Build

```bash
make package
```

If Maven plugin dependencies are available in your environment, `mvn clean package` can also be used.

## Run

```bash
java -jar target/swagger-exposure-demo-1.0.0.jar --server.port=8080
```

The service also accepts the `PORT` environment variable. If neither option is provided, it listens on port `8080`.

## Reproduction URLs

After startup, the following paths intentionally return `200 OK` so scanners can reproduce the exposure finding in a controlled environment:

- `http://localhost:8080/swagger-ui.html`
- `http://localhost:8080/swagger-ui/`
- `http://localhost:8080/v2/api-docs`
- `http://localhost:8080/v3/api-docs`
- `http://localhost:8080/swagger-resources`

All other unknown paths return `404 Not Found`.
