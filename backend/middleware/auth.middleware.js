// // const jwt = require('jsonwebtoken');

// // const verifyToken = (req, res, next) => {
// //   const authHeader = req.headers["authorization"]; // e.g. "Bearer eyJhbGci..."

// //   if (!authHeader || !authHeader.startsWith("Bearer ")) {
// //     return res
// //       .status(401)
// //       .json({ message: "Authorization token missing or malformed" });
// //   }

// //   const token = authHeader.split(" ")[1]; // get token part

// //   jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
// //     if (err) {
// //       return res.status(401).json({ message: "Invalid token" });
// //     }
// //     req.user = decoded;
// //     next();
// //   });
// // };

// // module.exports = { verifyToken };

// const jwt = require("jsonwebtoken");

// const verifyToken = (req, res, next) => {
//   const auth = req.headers.authorization;

//   if (!auth || !auth.startsWith("Bearer ")) {
//     return res.status(401).json({ message: "Token missing" });
//   }

//   try {
//     const decoded = jwt.verify(auth.split(" ")[1], process.env.JWT_SECRET);
//     req.user = decoded;
//     next();
//   } catch {
//     res.status(401).json({ message: "Invalid token" });
//   }
// };

// module.exports = { verifyToken };

const jwt = require("jsonwebtoken");

exports.verifyToken = (req, res, next) => {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ message: "No token" });

  const token = auth.split(" ")[1];
  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) return res.status(401).json({ message: "Invalid token" });
    req.user = decoded;
    next();
  });
};
