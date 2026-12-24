// Validates request data with Zod schemas before the controller runs.
//
// Usage in a route:
//   router.get('/:id', validate({ params: serviceIdParamsSchema }), getServiceById)
//
// The cleaned values are stored in req.validated.params / .query / .body.
// (Express 5 makes req.query read-only, so we don't overwrite it.)
// If validation fails, Zod throws and the error handler replies with 400 + field errors.
export function validate(schemas) {
  return function validateRequest(req, res, next) {
    req.validated = {
      params: schemas.params ? schemas.params.parse(req.params) : req.params,
      query: schemas.query ? schemas.query.parse(req.query) : req.query,
      body: schemas.body ? schemas.body.parse(req.body) : req.body,
    }
    next()
  }
}
