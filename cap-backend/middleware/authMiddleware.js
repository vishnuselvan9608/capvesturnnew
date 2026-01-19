export const authMiddleware = (req, res, next) => {
  const auth = req.headers.authorization;

  if (!auth) {
    return res.status(401).json({ error: "No token provided" });
  }

  // TEMP DEV MODE
  req.userId = 1; // 👈 NUMBER, not string
  next();
};
