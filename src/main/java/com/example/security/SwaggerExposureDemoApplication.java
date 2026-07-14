package com.example.security;

import com.sun.net.httpserver.Headers;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;

import java.io.IOException;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Locale;
import java.util.concurrent.Executors;

/**
 * Minimal HTTP service packaged as an executable jar for reproducing Swagger
 * production-exposure scan findings in a controlled test environment.
 */
public final class SwaggerExposureDemoApplication {
    private static final int DEFAULT_PORT = 8080;

    private SwaggerExposureDemoApplication() {
    }

    public static void main(String[] args) throws IOException {
        int port = resolvePort(args);
        HttpServer server = HttpServer.create(new InetSocketAddress(port), 0);
        server.createContext("/", SwaggerExposureDemoApplication::route);
        server.setExecutor(Executors.newFixedThreadPool(8));
        server.start();
        System.out.printf(Locale.ROOT,
                "Swagger exposure demo is listening on http://0.0.0.0:%d%n" +
                        "Reproduction paths: /swagger-ui/, /swagger-ui.html, /v2/api-docs, /v3/api-docs%n",
                port);
    }

    private static int resolvePort(String[] args) {
        if (args.length > 0 && args[0].startsWith("--server.port=")) {
            return Integer.parseInt(args[0].substring("--server.port=".length()));
        }
        String envPort = System.getenv("PORT");
        if (envPort != null && !envPort.isBlank()) {
            return Integer.parseInt(envPort);
        }
        return DEFAULT_PORT;
    }

    private static void route(HttpExchange exchange) throws IOException {
        String path = exchange.getRequestURI().getPath();
        if ("/".equals(path) || "/health".equals(path)) {
            write(exchange, 200, "application/json", "{\"status\":\"UP\",\"time\":\"" + Instant.now() + "\"}");
            return;
        }
        if ("/v2/api-docs".equals(path)) {
            write(exchange, 200, "application/json", v2ApiDocs());
            return;
        }
        if ("/v3/api-docs".equals(path)) {
            write(exchange, 200, "application/json", v3ApiDocs());
            return;
        }
        if ("/swagger-ui".equals(path) || "/swagger-ui/".equals(path) || "/swagger-ui.html".equals(path)) {
            write(exchange, 200, "text/html; charset=utf-8", swaggerUiHtml());
            return;
        }
        if ("/swagger-resources".equals(path) || "/swagger-resources/".equals(path)) {
            write(exchange, 200, "application/json", "[{\"name\":\"default\",\"url\":\"/v2/api-docs\",\"swaggerVersion\":\"2.0\"}]");
            return;
        }
        write(exchange, 404, "text/plain; charset=utf-8", "404 Not Found\n");
    }

    private static void write(HttpExchange exchange, int status, String contentType, String body) throws IOException {
        byte[] bytes = body.getBytes(StandardCharsets.UTF_8);
        Headers headers = exchange.getResponseHeaders();
        headers.set("Content-Type", contentType);
        headers.set("Cache-Control", "no-store");
        exchange.sendResponseHeaders(status, bytes.length);
        try (OutputStream output = exchange.getResponseBody()) {
            output.write(bytes);
        }
    }

    private static String swaggerUiHtml() {
        return """
                <!doctype html>
                <html lang="zh-CN">
                <head><meta charset="utf-8"><title>Swagger UI Exposure Demo</title></head>
                <body>
                  <h1>Swagger UI Exposure Demo</h1>
                  <p>该页面用于复现生产环境 Swagger 入口可访问的扫描现象。</p>
                  <ul>
                    <li><a href="/v2/api-docs">/v2/api-docs</a></li>
                    <li><a href="/v3/api-docs">/v3/api-docs</a></li>
                    <li><a href="/swagger-resources">/swagger-resources</a></li>
                  </ul>
                </body>
                </html>
                """;
    }

    private static String v2ApiDocs() {
        return """
                {"swagger":"2.0","info":{"title":"Exposure Reproduction API","version":"1.0.0","description":"Mock Swagger document intentionally exposed for vulnerability reproduction."},"host":"example.local","basePath":"/","schemes":["https","http"],"paths":{"/internal/users":{"get":{"summary":"List internal users","responses":{"200":{"description":"OK"}}}},"/admin/config":{"get":{"summary":"Read administrative configuration","responses":{"200":{"description":"OK"}}}}}}
                """;
    }

    private static String v3ApiDocs() {
        return """
                {"openapi":"3.0.3","info":{"title":"Exposure Reproduction API","version":"1.0.0","description":"Mock OpenAPI document intentionally exposed for vulnerability reproduction."},"paths":{"/internal/users":{"get":{"summary":"List internal users","responses":{"200":{"description":"OK"}}}},"/admin/config":{"get":{"summary":"Read administrative configuration","responses":{"200":{"description":"OK"}}}}}}
                """;
    }
}
