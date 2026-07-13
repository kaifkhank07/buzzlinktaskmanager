const validate = (schema) => (req, res, next) => {
  try {
    if (!schema) {
      throw new Error("Validation schema is not defined");
    }
    schema.parse({
      body: req.body,
      params: req.params,
      query: req.query,
    });

    next();
  } catch (error) {
    console.error("Validation Error:", error);
    return res.status(400).json({
      success: false,
      message: error.errors?.[0]?.message || error.message || "Validation failed",
    });
  }
};

export default validate;