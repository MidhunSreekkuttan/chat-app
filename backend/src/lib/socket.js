import { Server } from 'socket.io'
import http from 'http'
import express from 'express'
import socketAuthMiddleware from '../middleware/socket.auth.js'

const app = express()

const server = http.createServer(app)

const io = new Server(server, {
    cors: {
        origin: process.env.FRONTEND_URL,
        credentials: true
    }
})

// socket middleware
io.use(socketAuthMiddleware)

// Storing Online users
const userSocketMap = {}

// to verify the user is online or what
export const getReceiverSocketId = (receiverId) => {
    return userSocketMap[receiverId]
}

io.on("connection", (socket) => {
    console.log("A user connected", socket.user?.name);

    const userId = socket.userId
    userSocketMap[userId] = socket.id

    io.emit("onlineUser", Object.keys(userSocketMap))

    socket.on("disconnect", () => {
        if (userSocketMap[socket.userId] === socket.id) {
            delete userSocketMap[socket.userId];
            console.log(`${socket?.user?.name} is discconnect`);
        }

        io.emit("onlineUser", Object.keys(userSocketMap));
    });
})

export { app, server, io }