import jwt from "jsonwebtoken";
import UserModel from "../model/userModel.js";

const socketAuthMiddleware = async (socket, next) => {
    try {

        const rawCookie = socket.handshake.headers?.cookie;

        if (!rawCookie) {
            return next(new Error("No cookies received"));
        }

        const tokenCookie = rawCookie
            .split(";")
            .map(c => c.trim())
            .find(c => c.startsWith("userLogin="));

        if (!tokenCookie) {
            return next(new Error("JWT cookie not found"));
        }

        const token = tokenCookie.split("=")[1];

        const verifyToken = jwt.verify(token, process.env.JWT_SECRET);

        const user = await UserModel.findById(verifyToken.id).select("-password");

        if (!user) {
            return next(new Error("User not found"));
        }

        socket.user = user;
        socket.userId = user._id.toString();

        next();
    } catch (error) {
        console.log("Socket Auth Error:", error.message);
        next(error);
    }
};

export default socketAuthMiddleware;