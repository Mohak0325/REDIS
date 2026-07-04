import {express} from 'express';
import {emailQueue} from './queue.js';

const app = express();
app.use(express.json());


app.post('/welcome-email', async (req, res) => {

    const { to, name } = req.body;

    const job = await emailQueue.add('sendWelcomeEmail',
        { 
            to: to, 
            name: name || "User"
        },
        {
            attempts: 3, // Number of retry attempts if the job fails
            backoff: {
                type: 'exponential', // Use exponential backoff strategy
                delay: 5000 // Initial delay of 5 seconds before retrying
            }
        }
    );

    res.status(200).json({ message: 'Welcome email job added to the queue', jobId: job.id });
})



app.listen(3000, () => {
  console.log('Server is running on port 3000');
});     