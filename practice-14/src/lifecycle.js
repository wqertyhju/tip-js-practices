export function createShutdown({ server, pool, logger, timeoutMs = 10_000 } = {}) {
  let shutdownPromise = null;

  return function shutdown(signal) {
    if (shutdownPromise) {
      return shutdownPromise;
    }

    shutdownPromise = new Promise((resolve) => {
      const startedAt = Date.now();
      let finished = false;

      function finish(reason) {
        if (finished) {
          return;
        }
        finished = true;
        logger.info("shutdown", {
          signal,
          reason,
          durationMs: Date.now() - startedAt,
        });
        resolve();
      }

      const timer = setTimeout(() => {
        logger.warn("shutdown_timeout", { signal, timeoutMs });
        finish("timeout");
      }, timeoutMs);
      if (typeof timer.unref === "function") {
        timer.unref();
      }

      server.close(async () => {
        try {
          if (pool && typeof pool.end === "function") {
            await pool.end();
          }
          clearTimeout(timer);
          finish("graceful");
        } catch (error) {
          logger.error("shutdown_pool_error", { signal, message: error.message });
          clearTimeout(timer);
          finish("pool_error");
        }
      });
    });

    return shutdownPromise;
  };
}
