// // auth.model.js
// const { QueryCommand, PutCommand, UpdateCommand } = require("@aws-sdk/lib-dynamodb");
// const { dynamo } = require("../config/dynamo");
// const { v4: uuidv4 } = require("uuid");

// const TABLE_NAME = "Users";

// /**
//  * 🔍 Get user by email (GSI)
//  */
// const getUserByEmail = async (email) => {
//   const result = await dynamo.send(
//     new QueryCommand({
//       TableName: TABLE_NAME,
//       IndexName: "email-index",
//       KeyConditionExpression: "email = :email",
//       ExpressionAttributeValues: {
//         ":email": email.toLowerCase(),
//       },
//       Limit: 1,
//     })
//   );

//   return result.Items?.[0] || null;
// };

// /**
//  * 🆕 Create user
//  */
// const createUser = async (user) => {
//   const userId = uuidv4();
//   const now = new Date().toISOString();

//   const item = {
//     PK: `USER#${userId}`,
//     SK: "PROFILE",

//     userId,
//     name: user.name,
//     email: user.email.toLowerCase(),
//     authProvider: user.authProvider || "local",
//     password: user.password || null,

//     createdAt: now,
//     updatedAt: now,
//     lastLogin: now,
//   };

//   await dynamo.send(
//     new PutCommand({
//       TableName: TABLE_NAME,
//       Item: item,
//       ConditionExpression: "attribute_not_exists(PK)",
//     })
//   );

//   return item;
// };

// /**
//  * 🔄 Update user (replacement for User.save())
//  */
// const updateUser = async (userId, updates) => {
//   const updateKeys = [];
//   const attrValues = {};
//   const attrNames = {};

//   Object.entries(updates).forEach(([key, value]) => {
//     updateKeys.push(`#${key} = :${key}`);
//     attrNames[`#${key}`] = key;
//     attrValues[`:${key}`] = value;
//   });

//   updateKeys.push("#updatedAt = :updatedAt");
//   attrNames["#updatedAt"] = "updatedAt";
//   attrValues[":updatedAt"] = new Date().toISOString();

//   await dynamo.send(
//     new UpdateCommand({
//       TableName: TABLE_NAME,
//       Key: {
//         PK: `USER#${userId}`,
//         SK: "PROFILE",
//       },
//       UpdateExpression: `SET ${updateKeys.join(", ")}`,
//       ExpressionAttributeNames: attrNames,
//       ExpressionAttributeValues: attrValues,
//     })
//   );
// };

// module.exports = {
//   getUserByEmail,
//   createUser,
//   updateUser,
// };

const crypto = require("crypto");
const { PutCommand, QueryCommand } = require("@aws-sdk/lib-dynamodb");
const { dynamo } = require("../config/dynamo");

const TABLE = "Users";

const getUserByEmail = async (email) => {
  const res = await dynamo.send(
    new QueryCommand({
      TableName: TABLE,
      IndexName: "email-index",
      KeyConditionExpression: "email = :e",
      ExpressionAttributeValues: { ":e": email },
    })
  );
  return res.Items?.[0] || null;
};

const createUser = async (user) => {
  const item = {
    userId: crypto.randomUUID(),
    createdAt: Date.now(),
    ...user,
  };

  await dynamo.send(
    new PutCommand({
      TableName: TABLE,
      Item: item,
    })
  );

  return item;
};

module.exports = { getUserByEmail, createUser };
