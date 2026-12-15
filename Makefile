# Project Hub command surface. Targets call npm scripts from package.json or scripts/*.mjs.
.DEFAULT_GOAL := dev
.PHONY: help dev phone build preview test e2e audit-ui check-links verify build-pages

help: ## List the available targets
	@grep -E '^[a-z0-9-]+:.*## ' $(MAKEFILE_LIST) | awk -F':.*## ' '{printf "  make %-12s %s\n", $$1, $$2}'

dev: ## Start the Vite dev server (default target)
	@[ -x node_modules/.bin/vite ] || npm ci --include=dev
	npm run dev

phone: ## Start the dev server on the LAN for testing on a phone
	npm run dev -- --host

build: ## Type-check and build the production site into dist/
	npm run build

preview: ## Serve the built dist/ locally
	npm run preview

test: ## Run the unit tests (node --test)
	npm test

e2e: ## Run the Playwright browser tests
	npm run test:e2e

audit-ui: build ## Audit the built UI for overflow, clipping, overlap, <44px targets
	node scripts/audit-ui.mjs


check-links: ## Check every external link in the config
	npm run check:links

verify: ## Full gate: install if needed, unit tests, build, e2e
	@[ -d node_modules ] || npm ci
	npm test
	npm run build
	npm run test:e2e

# Vite base is './', so the regular build already works under a Pages sub-path.
build-pages: ## Production build for GitHub Pages (relative base, output dist/)
	npm run build
