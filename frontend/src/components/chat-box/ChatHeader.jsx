import React, { useContext, useEffect } from 'react'
import { XIcon, ChevronLeft } from 'lucide-react'
import { UserContext } from '../../lib/UserContext'

const ChatHeader = ({ seletedUser, setSeletedUser }) => {

    const { onlineUsers } = useContext(UserContext)

    useEffect(() => {
        const handleKey = (e) => {
            if (e.key === "Escape") setSeletedUser(null)
        }
        window.addEventListener("keydown", handleKey)
        return () => window.removeEventListener("keydown", handleKey)
    }, [setSeletedUser])

    return (
        <div className='flex justify-between items-center bg-slate-800/50 border-b border-slate-700/50 min-h-[84px] p-4 sm:p-6 shrink-0'>
            <div className='flex items-center space-x-3'>

                {/* Mobile Back Button */}
                <button onClick={() => setSeletedUser(null)} className="md:hidden mr-1">
                    <ChevronLeft className='size-6 text-slate-400 hover:text-white transition-colors' />
                </button>

                <div className='Online relative shrink-0'>
                    <div className='size-12 sm:size-14 rounded-full overflow-hidden'>
                        <img className='w-full h-full object-cover' src={seletedUser?.profilePic || "/No-Pfp-Icon-Instagram.jpg"} alt="Profile" />
                    </div>
                </div>

                <div className='flex flex-col justify-center overflow-hidden'>
                    <h3 className='text-slate-200 font-medium truncate'>
                        {seletedUser?.name ? seletedUser?.name?.[0].toUpperCase() + seletedUser?.name?.slice(1) : "UserName"}
                    </h3>
                    <p className='text-slate-400 text-xs sm:text-sm'>
                        {onlineUsers?.includes(seletedUser._id) ? "Online" : "Offline"}
                    </p>
                </div>
            </div>

            {/* Desktop Close Button */}
            <button onClick={() => setSeletedUser(null)} className="hidden md:block">
                <XIcon className='size-5 text-slate-400 hover:text-slate-200 transition-colors' />
            </button>
        </div>
    )
}

export default ChatHeader