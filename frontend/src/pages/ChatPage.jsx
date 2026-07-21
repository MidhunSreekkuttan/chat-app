import React, { useState } from 'react'
import ProfileHeader from '../components/ProfileHeader'
import ActiveTabSwitch from '../components/ActiveTabSwitch'
import ChatList from '../components/ChatList'
import ContactList from '../components/ContactList'
import ChatContainer from '../components/chat-box/ChatContainer'
import NoConversationPlaceholder from '../components/NoConversationPlaceholder'

const ChatPage = () => {

  const [activeTab, setActiveTab] = useState("chats")
  const [seletedUser, setSeletedUser] = useState(null)

  return (
    // FIX: Changed min-h-screen to h-[100dvh] for mobile browser compatibility
    <div className='relative flex w-full h-[100dvh] sm:h-screen justify-center items-center text-white bg-black'>

      {/* Container: Full screen on mobile, modal-like on desktop */}
      <div className='flex w-full h-full sm:h-[90vh] sm:max-w-6xl bg-slate-900 sm:rounded-2xl overflow-hidden sm:shadow-2xl sm:shadow-blue-900/20'>

        {/* Left Side (Sidebar) - Hidden on mobile if a user is selected */}
        <div className={`flex-col w-full md:w-80 h-full bg-slate-800/80 backdrop-blur-sm sm:rounded-l-lg border-r border-slate-700/50 shrink-0 ${seletedUser ? 'hidden md:flex' : 'flex'}`}>
          <ProfileHeader />
          <ActiveTabSwitch setActiveTab={setActiveTab} activeTab={activeTab} />

          <div className='flex-1 overflow-y-auto p-3 space-y-2 scrollbar-hide'>
            {
              activeTab === "chats" ?
                <ChatList setSeletedUser={setSeletedUser} /> :
                <ContactList setSeletedUser={setSeletedUser} />
            }
          </div>
        </div>

        {/* Right Side (Chat Box) - Hidden on mobile if NO user is selected */}
        <div className={`flex-1 flex-col w-full h-full bg-slate-900 backdrop-blur-sm sm:rounded-r-lg min-w-0 ${!seletedUser ? 'hidden md:flex' : 'flex'}`}>
          {
            seletedUser ?
              <ChatContainer key={seletedUser._id} seletedUser={seletedUser} setSeletedUser={setSeletedUser} />
              :
              <NoConversationPlaceholder />
          }
        </div>

      </div>
    </div>
  )
}

export default ChatPage