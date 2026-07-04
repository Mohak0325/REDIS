import {Worker} from 'bullmq';
import {connection} from './queue.js';


const emailWorker = new Worker(
    // Give the name of the queue to process jobs from
    "emailQueue",

    // Define a processor function that will be called for each job
    async (job) => {
        // Simulate sending an email
        console.log("Processing job:", job.id, "with data:", job.data, 'with:', job.name);
        // Simulate a delay for sending the email
        await new Promise(resolve => setTimeout(resolve, 1000));
        console.log(`Email sent to ${job.data.to}`);
    },

    // Provide the connection options for Redis
    {connection}

);

// Handle events emitted by the worker
emailWorker.on('completed', (job) => {
    console.log(`Job ${job.id} has been completed`);
});

emailWorker.on('failed', (job, err) => {
    console.log(`Job ${job.id} has failed with error: ${err.message}`);
});