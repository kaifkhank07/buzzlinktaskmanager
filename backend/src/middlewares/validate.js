const validate = (schema) => (req, res, next) => {
  try {
    if (!schema) {
      throw new Error("Validation schema is not defined");
    }
    const parsed = schema.parse({
      body: req.body,
      params: req.params,
      query: req.query,
    });

    if (parsed.body) req.body = parsed.body;

    next();
  } catch (error) {
    console.error("Validation Error:", error);
    return res.status(400).json({
      success: false,
      message: error.issues?.[0]?.message || error.errors?.[0]?.message || error.message || "Validation failed",
    });
  }
};

export default validate;
