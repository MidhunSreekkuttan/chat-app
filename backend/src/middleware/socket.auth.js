import jwt from 'jsonwebtoken'
import UserModel from '../model/userModel.js'

const socketAuthMiddleware = async (socket, next) => {
    try {

        const rawCookie = socket.handshake.headers?.cookie
        const tokenCookie = rawCookie?.split('; ').find(raw => raw.startsWith('userLogin='))
        const token = tokenCookie ? tokenCookie.split('=')[1] : null
        if (!token) {
            return next(new Error("Authentication error: Token missing"))
        }

        const verifyToken = jwt.verify(token, process.env.JWT_SECRET)
        if (!verifyToken) return next(new Error("unautherized - invalid Token"))

        const user = await UserModel.findById(verifyToken.id).select("-password")

        socket.user = user
        socket.userId = user._id.toString()

        console.log(`Socket user is ${user.name} and userId is ${user._id}`);

        next()

    } catch (error) {
        console.log(error.message);
        next(new Error("Error Authendication failed"))
    }
}

export default socketAuthMiddleware