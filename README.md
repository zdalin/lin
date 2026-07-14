# Swagger Exposure Demo Jar

This project builds a self-contained Java HTTP service jar that reproduces the Swagger production exposure paths described in the vulnerability report.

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

The service also accepts the `PORT` environment variable. If neither option is provided, it listens on port `8080`.

## Reproduction URLs

After startup, the following paths intentionally return `200 OK` so scanners can reproduce the exposure finding in a controlled environment:

- `http://localhost:8080/swagger-ui.html`
- `http://localhost:8080/swagger-ui/`
- `http://localhost:8080/v2/api-docs`
- `http://localhost:8080/v3/api-docs`
- `http://localhost:8080/swagger-resources`

All other unknown paths return `404 Not Found`.
