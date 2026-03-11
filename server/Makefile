# Makefile for SAM Build with Prisma

.PHONY: build-ApiFunction

build-ApiFunction:
	@echo "Installing dependencies..."
	npm ci --production
	
	@echo "Generating Prisma Client for Lambda environment..."
	npx prisma generate --schema=./src/prisma/schema.prisma
	
	@echo "Building with esbuild..."
	npx esbuild src/lambda.ts --bundle --platform=node --target=es2022 --format=cjs --external:@prisma/client --external:.prisma/client --outfile=$(ARTIFACTS_DIR)/lambda.js --minify
	
	@echo "Copying Prisma Client..."
	mkdir -p $(ARTIFACTS_DIR)/node_modules/@prisma
	cp -r node_modules/@prisma/client $(ARTIFACTS_DIR)/node_modules/@prisma/
	cp -r node_modules/.prisma $(ARTIFACTS_DIR)/node_modules/
	
	@echo "Build complete!"

