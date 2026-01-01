const {
  PutCommand,
  QueryCommand,
  GetCommand,
  DeleteCommand,
  UpdateCommand,
} = require("@aws-sdk/lib-dynamodb");
const { v4: uuidv4 } = require("uuid");
const dynamo = require("../config/dynamo");

const TABLE = "Plants";

/* CREATE PLANT */
exports.createPlant = async (data) => {
  const plantId = uuidv4();
  const now = new Date().toISOString();

  const item = {
    PK: `USER#${data.userId}`,
    SK: `PLANT#${plantId}`,
    plantId,
    ...data,
    createdAt: now,
    updatedAt: now,
  };

  await dynamo.send(
    new PutCommand({
      TableName: TABLE,
      Item: item,
    })
  );

  return item;
};

/* GET ALL PLANTS FOR USER */
exports.getPlantsByUser = async (userId) => {
  const res = await dynamo.send(
    new QueryCommand({
      TableName: TABLE,
      KeyConditionExpression: "PK = :pk",
      ExpressionAttributeValues: {
        ":pk": `USER#${userId}`,
      },
      ScanIndexForward: false,
    })
  );

  return res.Items || [];
};

/* GET SINGLE PLANT */
exports.getPlantById = async (userId, plantId) => {
  const res = await dynamo.send(
    new GetCommand({
      TableName: TABLE,
      Key: {
        PK: `USER#${userId}`,
        SK: `PLANT#${plantId}`,
      },
    })
  );

  return res.Item;
};

/* UPDATE PLANT */
exports.updatePlant = async (userId, plantId, updates) => {
  const exp = [];
  const names = {};
  const values = {};

  Object.keys(updates).forEach((k) => {
    exp.push(`#${k} = :${k}`);
    names[`#${k}`] = k;
    values[`:${k}`] = updates[k];
  });

  await dynamo.send(
    new UpdateCommand({
      TableName: TABLE,
      Key: {
        PK: `USER#${userId}`,
        SK: `PLANT#${plantId}`,
      },
      UpdateExpression: `SET ${exp.join(", ")}`,
      ExpressionAttributeNames: names,
      ExpressionAttributeValues: values,
    })
  );
};

/* DELETE PLANT */
exports.deletePlant = async (userId, plantId) => {
  await dynamo.send(
    new DeleteCommand({
      TableName: TABLE,
      Key: {
        PK: `USER#${userId}`,
        SK: `PLANT#${plantId}`,
      },
    })
  );
};
