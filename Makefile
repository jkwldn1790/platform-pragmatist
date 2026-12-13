# Use the pinned nvm installation even from a fresh, non-interactive shell.
NVM_DIR ?= $(HOME)/.nvm
NODE_VERSION := $(shell cat .nvmrc)
NODE_BIN := $(NVM_DIR)/versions/node/v$(NODE_VERSION)/bin
ifneq ($(wildcard $(NODE_BIN)/node),)
export PATH := $(NODE_BIN):$(PATH)
endif

PLAYWRIGHT := ./node_modules/.bin/playwright
ASTRO := ./node_modules/.bin/astro
PREVIEW_PORT ?= 4322

# Astro check and build both write generated files. Restart must stop first.
.NOTPARALLEL:
.PHONY: test-install test test-e2e test-accessibility test-links test-links-external
.PHONY: help install start dev stop restart status logs preview preview-stop \
        preview-status check build audit verify format docker-build docker-run docker-scan

help: ## List available commands
	@awk 'BEGIN {print "Eventually Consistent\n"} /^[a-z0-9-]+:.*## / {split($$0, a, "## "); sub(/:.*/, "", $$0); printf "  make %-21s %s\n", $$0, a[2]}' $(MAKEFILE_LIST)

install: ## Install locked dependencies
	npm ci

start: ## Start the background dev server (localhost:4321)
	npm run dev -- --background

dev: start ## Alias for start

stop: ## Stop the background dev server
	$(ASTRO) dev stop

restart: stop start ## Restart dev and refresh the search index

status: ## Show dev server status and URL
	$(ASTRO) dev status

logs: ## Show recent dev logs (use FOLLOW=1 to stream)
	$(ASTRO) dev logs $(if $(filter 1,$(FOLLOW)),--follow)

preview: build ## Build and start a background preview (default port 4322)
	npm run preview -- --background --port $(PREVIEW_PORT)

preview-stop: ## Stop the preview server
	$(ASTRO) preview stop

preview-status: ## Show preview server status and URL
	$(ASTRO) preview status

check: ## Run Astro diagnostics and TypeScript checks
	npm run check

build: ## Build the static site in dist/
	npm run build

audit: ## Check all dependencies for known vulnerabilities
	npm audit --audit-level=low

verify: audit check build ## Audit, check, build, and verify security policies
	node scripts/check-security.mjs

test-install: ## Install the Chromium headless shell for Playwright
	$(PLAYWRIGHT) install chromium --only-shell

test: build ## Run all local browser, accessibility and link tests
	$(PLAYWRIGHT) test

test-e2e: build ## Test desktop and mobile user journeys
	$(PLAYWRIGHT) test e2e.spec.ts

test-accessibility: build ## Run axe in both themes on all generated pages
	$(PLAYWRIGHT) test accessibility.spec.ts

test-links: build ## Check local links, fragments and assets
	$(PLAYWRIGHT) test links.spec.ts

test-links-external: build ## Also request third-party destinations (requires network)
	CHECK_EXTERNAL=1 $(PLAYWRIGHT) test links.spec.ts

format: ## Rewrite source files with Prettier
	npm run format

docker-build: ## Build the local container image
	docker build -t platform-pragmatist .

docker-run: docker-build ## Build and serve the container on localhost:3000 (Ctrl+C to stop)
	docker run --rm --read-only --tmpfs /tmp --cap-drop=ALL --security-opt=no-new-privileges -p 127.0.0.1:3000:8080 platform-pragmatist

docker-scan: docker-build ## Scan the rebuilt runtime image with Trivy
	trivy image --image-src docker --exit-code 1 platform-pragmatist:latest
