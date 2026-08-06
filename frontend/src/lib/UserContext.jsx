import { createContext, useMemo } from "react";
import axios from "axios"
import { useCallback } from "react";
import { toast } from "react-hot-toast"
import { useState } from "react";
import { useEffect } from "react";
import axiosInstance from "./axiosInstance";
import { io } from 'socket.io-client'

const BASE_URL = import.meta.env.VITE_MODE === "development" ? "http://localhost:5000" : "/"

export const UserContext = createContext()

axios.defaults.withCredentials = true

const UserContextProvider = ({ children }) => {

    const [authState, setAuthState] = useState(false)
    const [userData, setUserData] = useState(null)
    const [isLoading, setIsLoading] = useState(true)
    const [socket, setSocket] = useState(null)
    const [onlineUsers, setOnlineUsers] = useState([])

    // check user is logged in or not
    const checkUserAuth = useCallback(async () => {

        try {

            const { data } = await axiosInstance.get("/api/user/userAuth")
            if (data.success) {
                setAuthState(true)
                connectSocket()
            } else {
                setAuthState(false)
            }

        } catch (error) {
            console.log(error);
            toast.error(error.message)
        } finally {
            setIsLoading(false)
        }

    }, [axiosInstance])

    //get userData
    const getUserData = useCallback(async () => {

        try {

            const { data } = await axiosInstance.get("/api/user/userData")
            if (data.success) {
                setUserData(data.userData)
            } else {
                toast.error(data.message)
                return []
            }

        } catch (error) {
            console.log(error);
            toast.error(error.message)
        }
        finally {
            setIsLoading(false)
        }

    }, [axiosInstance])

    //socket.io
    const connectSocket = useCallback(async () => {

        if (socket) return

        const newSocket = io(BASE_URL, { withCredentials: true })

        newSocket.on("connect", () => {
            console.log("Connected", newSocket.id);
        })
        setSocket(newSocket)

        newSocket.on("connect_error", (err) => {
            console.log("Connect Error:", err.message);
        });

        newSocket.on("onlineUser", (userIds) => {
            setOnlineUsers(userIds)
        })

    }, [BASE_URL, socket])

    const disconnectSocket = useCallback(() => {
        if (socket?.connected) {
            socket.disconnect()
            setSocket(null)
        }
    }, [socket])

    // user logout
    const logout = useCallback(async () => {

        try {

            const { data } = await axiosInstance.post("/api/user/logout")
            if (data.success) {
                setAuthState(false)
                disconnectSocket()
                toast.success(data.message)
            } else {
                toast.error(data.message)
            }

        } catch (error) {
            console.log(error);
            toast.error(error.message)
        }

    }, [axiosInstance, disconnectSocket])

    const values = useMemo(() => ({

        axiosInstance,
        authState, setAuthState,
        isLoading,
        logout,
        userData,
        getUserData,
        connectSocket,
        onlineUsers,
        socket

    }), [axiosInstance, authState, isLoading, logout, userData, getUserData, connectSocket, onlineUsers, socket])

    useEffect(() => {
        checkUserAuth()
    }, [checkUserAuth])

    return (
        <UserContext.Provider value={values}>
            {children}
        </UserContext.Provider>
    )

}

export default UserContextProvider