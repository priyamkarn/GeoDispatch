import { Kafka } from "kafkajs";

const kafkaClient = new Kafka({
    clientId: "uber-service",
    brokers: ["localhost:9092"],
});

const producer = kafkaClient.producer();

async function connectKafka() {
    try {
        await producer.connect();
        console.log("Connected to Kafka");
    } catch (err) {
        console.log("Error connecting to Kafka", err);
    }
}

async function sendMessage(topic, message) {
    try {
        await producer.send({
            topic,
            messages: [{ value: JSON.stringify(message) }],
        });
    } catch (err) {
        console.log("Error sending message to Kafka", err);
    }
}

async function consumeMessages(topic, callback) {
    const consumer = kafkaClient.consumer({ groupId: "uber-group" });
    try {
        await consumer.connect();
        await consumer.subscribe({ topic, fromBeginning: false });
        await consumer.run({
            eachMessage: async ({ message }) => {
                const parsedMessage = JSON.parse(message.value.toString());
                callback(parsedMessage);
            },
        });
    } catch (err) {
        console.log("Error consuming messages", err);
    }
}

export { connectKafka, sendMessage, consumeMessages };
