JAR_NAME := swagger-exposure-demo-1.0.0.jar
MAIN_CLASS := com.example.security.SwaggerExposureDemoApplication
SRC_DIR := src/main/java
BUILD_DIR := target/classes

.PHONY: clean package run

package:
	mkdir -p $(BUILD_DIR)
	javac -source 1.8 -target 1.8 -encoding UTF-8 -d $(BUILD_DIR) $(SRC_DIR)/com/example/security/SwaggerExposureDemoApplication.java
	jar cfe target/$(JAR_NAME) $(MAIN_CLASS) -C $(BUILD_DIR) .

run: package
	java -jar target/$(JAR_NAME)

clean:
	rm -rf target
