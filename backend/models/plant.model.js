const crypto = require("crypto");
const { PutCommand, QueryCommand } = require("@aws-sdk/lib-dynamodb");
const { dynamo } = require("../config/dynamo");

const TABLE = "Plants";

exports.createPlant = async (userId, data) => {
  const plant = {
    userId,
    plantId: crypto.randomUUID(),
    createdAt: Date.now(),
    ...data,
  };

  await dynamo.send(
    new PutCommand({
      TableName: TABLE,
      Item: plant,
    })
  );

  return plant;
};

exports.getPlantsByUser = async (userId) => {
  const res = await dynamo.send(
    new QueryCommand({
      TableName: TABLE,
      KeyConditionExpression: "userId = :u",
      ExpressionAttributeValues: { ":u": userId },
    })
  );

  return res.Items || [];
};
