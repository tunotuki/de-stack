# Test image: pinned bun, git for the hook tests.
#   docker build -t de-stack-test .
#   docker run --rm -v "$PWD:/w:ro" -w /w de-stack-test sh -c 'bun tools/check.mjs && bun test tests/'
FROM oven/bun:1.4.4
RUN apt-get update && apt-get install -y --no-install-recommends git ca-certificates \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /w
