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
 * Minimal HTTP service packaged as an executable jar for verifying that Swagger
 * production-exposure paths are blocked in a controlled test environment.
 */
public final class SwaggerExposureDemoApplication {
    private static final int DEFAULT_PORT = 8080;
    private static final String DEFAULT_HOST = "127.0.0.1";

    private SwaggerExposureDemoApplication() {
    }

    public static void main(String[] args) throws IOException {
        int port = resolvePort(args);
        String host = resolveHost(args);
        HttpServer server = HttpServer.create(new InetSocketAddress(host, port), 0);
        server.createContext("/", SwaggerExposureDemoApplication::route);
        server.setExecutor(Executors.newFixedThreadPool(8));
        server.start();
        System.out.printf(Locale.ROOT,
                "Swagger closure verification demo is listening on http://%s:%d%n" +
                        "Blocked paths return 404: /swagger-ui/, /swagger-ui.html, /v2/api-docs, /v3/api-docs%n",
                displayHost(host), port);
    }

    private static int resolvePort(String[] args) {
        for (String arg : args) {
            if (arg.startsWith("--server.port=")) {
                return Integer.parseInt(arg.substring("--server.port=".length()));
            }
        }
        String envPort = System.getenv("PORT");
        if (envPort != null && envPort.trim().length() > 0) {
            return Integer.parseInt(envPort);
        }
        return DEFAULT_PORT;
    }

    private static String resolveHost(String[] args) {
        for (String arg : args) {
            if (arg.startsWith("--server.host=")) {
                return arg.substring("--server.host=".length());
            }
        }
        String envHost = System.getenv("HOST");
        if (envHost != null && envHost.trim().length() > 0) {
            return envHost.trim();
        }
        return DEFAULT_HOST;
    }

    private static String displayHost(String host) {
        if ("0.0.0.0".equals(host) || "::".equals(host)) {
            return "127.0.0.1";
        }
        return host;
    }

    private static void route(HttpExchange exchange) throws IOException {
        String path = exchange.getRequestURI().getPath();
        if ("/".equals(path) || "/health".equals(path)) {
            write(exchange, 200, "application/json", "{\"status\":\"UP\",\"time\":\"" + Instant.now() + "\"}");
            return;
        }
        if (isSwaggerPath(path)) {
            writeNotFound(exchange);
            return;
        }
        writeNotFound(exchange);
    }

    private static boolean isSwaggerPath(String path) {
        return "/v2/api-docs".equals(path)
                || "/v3/api-docs".equals(path)
                || "/swagger-ui".equals(path)
                || "/swagger-ui/".equals(path)
                || "/swagger-ui.html".equals(path)
                || "/swagger-resources".equals(path)
                || "/swagger-resources/".equals(path);
    }

    private static void writeNotFound(HttpExchange exchange) throws IOException {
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

}
