export class ApiError extends Error {
  constructor(status, code, message, details = undefined) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function errorHandler(err, req, res, _next) {
  if (err instanceof ApiError) {
    return res.status(err.status).json({
      error: {
        code: err.code,
        message: err.message,
        details: err.details,
      },
    });
  }

  if (err.type === "entity.parse.failed") {
    return res.status(400).json({
      error: {
        code: "INVALID_JSON",
        message: "Тело запроса не является корректным JSON",
      },
    });
  }

  if (err.type === "entity.too.large") {
    return res.status(413).json({
      error: {
        code: "PAYLOAD_TOO_LARGE",
        message: "Тело запроса слишком большое",
      },
    });
  }

  if (
    err.status === 415 ||
    err.type === "charset.unsupported" ||
    err.type === "encoding.unsupported"
  ) {
    return res.status(415).json({
      error: {
        code: "UNSUPPORTED_MEDIA_TYPE",
        message: "Неподдерживаемый тип содержимого",
      },
    });
  }

  if (err.code === "23503") {
    return res.status(409).json({
      error: {
        code: "CONSTRAINT_VIOLATION",
        message: "Нарушено ограничение целостности данных",
      },
    });
  }

  if (typeof err.code === "string" && err.code.startsWith("08")) {
    return res.status(503).json({
      error: {
        code: "DATABASE_UNAVAILABLE",
        message: "База данных временно недоступна",
      },
    });
  }

  console.error(err);
  res.status(500).json({
    error: {
      code: "INTERNAL_ERROR",
      message: "Внутренняя ошибка сервера",
    },
  });
}
