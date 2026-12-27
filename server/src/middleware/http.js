export function logger(req, res, next) {
  const start = performance.now();
  res.once('finish', () => {
    const time = (performance.now() - start).toFixed(1);
    console.log(req.method, req.originalUrl, res.statusCode, time + ' ms');
  });
  next();
}

export function fail(res, status, message) {
  return res.status(status).json({ message });
}

export function notFound(req, res) {
  return fail(res, 404, 'Route not found');
}

export function handleError(err, req, res, next) {
  if (res.headersSent) return next(err);
  if (err.publicMessage && [400, 409].includes(err.status)) return fail(res, err.status, err.publicMessage);
  if (err.code === '23505') return fail(res, 409, 'Record already exists');
  if (err.code === '23503') return fail(res, 400, 'Referenced record does not exist');
  if (['23502', '23514', '22001', '22003', '22007', '22008', '22P02'].includes(err.code)) {
    return fail(res, 400, 'Invalid field value');
  }
  if (err.status >= 400 && err.status < 500) {
    return fail(res, err.status, err.type === 'entity.parse.failed' ? 'Invalid JSON' : 'Invalid request');
  }
  return fail(res, 500, 'Internal server error');
}
