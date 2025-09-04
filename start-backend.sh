#!/bin/bash

echo "Starting Dynamic QR Code Backend..."
echo "=================================="

# Check if Java 21 is available
if ! command -v java &> /dev/null; then
    echo "Error: Java is not installed or not in PATH"
    exit 1
fi

# Check Java version
JAVA_VERSION=$(java -version 2>&1 | head -n 1 | cut -d'"' -f2 | cut -d'.' -f1)
if [ "$JAVA_VERSION" -lt 21 ]; then
    echo "Error: Java 21 or higher is required. Current version: $JAVA_VERSION"
    exit 1
fi

# Check if Maven is available
if ! command -v mvn &> /dev/null; then
    echo "Error: Maven is not installed or not in PATH"
    exit 1
fi

echo "Java version: $(java -version 2>&1 | head -n 1)"
echo "Maven version: $(mvn -version | head -n 1)"
echo ""

# Start the Spring Boot application
echo "Starting Spring Boot application on port 8080..."
echo "Backend will be available at: http://localhost:8080"
echo "H2 Database Console: http://localhost:8080/h2-console"
echo ""
echo "Press Ctrl+C to stop the backend"
echo ""

mvn spring-boot:run
