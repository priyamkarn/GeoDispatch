import { createClient } from "redis";

const redisClient = createClient({
  socket: {
    host: "localhost",
    port: 6379,
  },
});

redisClient.on("error", (err) => {
  console.log("Redis Client Error:", err);
});

async function connectRedis() {
  try {
    await redisClient.connect();
    console.log("Connected to Redis");
  } catch (err) {
    console.log("Error connecting to Redis:", err);
  }
}


async function addLocation(userId, location) {
  try {
    await redisClient.geoAdd("driverLocations", {
      longitude: location.longitude,
      latitude: location.latitude,
      member: userId.toString(),
    });

    console.log("Location added");
  } catch (err) {
    console.log("Error adding location:", err);
  }
}
async function getNearbyDrivers(location, radius) {
  try {
    const nearbyDrivers = await redisClient.geoSearch(
      "driverLocations",
      {
        longitude: location.longitude,
        latitude: location.latitude,
      },
      {
        radius,
        unit: "km",
        SORT: "ASC",
      }
    );

    return nearbyDrivers;
  } catch (err) {
    console.log("Error getting nearby drivers:", err);
    return [];
  }
}

export {
  redisClient,
  connectRedis,
  addLocation,
  getNearbyDrivers,
};