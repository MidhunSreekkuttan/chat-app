import express from 'express'
import 'dotenv/config'
import dns from 'dns'
import path from 'path'
import cookieParser from 'cookie-parser'
import connectDB from './lib/connectDB.js'
import userRouter from './routes/userRouter.js'
import messageRouter from './routes/messageRouter.js'
import cors from "cors"
import { app, server } from './lib/socket.js'
import https from 'https'

dns.setServers(["1.1.1.1", "8.8.8.8"])

const URL = 'https://real-time-chat-app-7sa0.onrender.com'

function keepActive() {
    https.get(URL, res => console.log(`Pinged: ${res.statusCode}`)).
        on("error", err => console.log(`Error: ${err.message}`))
}

const PORT = process.env.PORT || 3000
const __dirname = path.resolve()

//midleware
app.use(express.json())
app.use(cookieParser())
app.use(cors({ origin: process.env.FRONTEND_URL, credentials: true }))

//api end points
app.use("/api/user", userRouter) // api end point for user
app.use("/api/messages", messageRouter) // api end point for messages

await connectDB()

if (process.env.ENVIRONMENT_VARIABLE === "production") {
    app.use(express.static(path.join(__dirname, '../frontend/dist')))

    app.get(/.*/, (_, res) => {
        res.sendFile(path.join(__dirname, '../frontend/dist/index.html'))
    })
}

server.listen(PORT, () => {
    console.log(`server is running on port http://localhost:${PORT}`);

    setInterval(keepActive, 600000)

})

export default app