function validate(schema) {
  return (req, res, next) => {
    try {
      const result = schema.parse({
        body: req.body,
        query: req.query,
        params: req.params
      });
      req.body = result.body;
      req.query = result.query;
      req.params = result.params;
      next();
    } catch (err) {
      next(err);
    }
  };
}

function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

module.exports = { validate, asyncHandler };