import mongoose from 'mongoose';

// Register listeners
mongoose.connection.on("disconnected", () => console.log("MongoDB disconnected. Attempting to reconnect..."))
mongoose.connection.on("reconnected", () => console.log("MongoDB reconnected"))
mongoose.connection.on("error", (err) => console.log('MongoDB runtime error:', err.message))

const connectDB = async (retries = 5, delay = 5000) => {

    for (let attempt = 1; attempt <= retries; attempt++) {
        try {
            await mongoose.connect(process.env.MOGODB_URL);
            console.log('Database is connected');
            return // Stops the loop once connected
        } catch (error) {
            console.error(`Data Base connection failed (attempt ${attempt}/${retries}):`, error?.message);

            if (attempt === retries) {
                console.log("Max retries reached. Exiting...");
                process.exit(1);
            }

            console.log(`Retrying in ${delay / 1000} seconds`);
            await new Promise((res) => setTimeout(res, delay))

        }
    }

};

export default connectDB;