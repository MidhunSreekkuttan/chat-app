import React, { useRef, useState } from 'react'
import { Image as ImageIcon, Loader, Send, X } from 'lucide-react'
import { toast } from 'react-hot-toast'
import axiosInstance from '../../lib/axiosInstance';
import { useQueryClient } from '@tanstack/react-query';

const SendingMsg = ({ selectedUer }) => {

    const [text, setText] = useState("");
    const [imagePreview, setImagePreview] = useState(null);
    const [image, setImage] = useState(null)
    const [isLoading, setLoading] = useState(false)

    // Create a reference to the hidden file input
    const inputRef = useRef(null)
    const queryClient = useQueryClient()

    // Handles picking an image and showing a preview
    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImage(file)
            const reader = new FileReader();
            reader.onloadend = () => setImagePreview(reader.result);
            reader.readAsDataURL(file);
        }
    };

    // Create a function to clear the image AND reset the input
    const removeFile = () => {
        setImagePreview(null)
        if (inputRef.current) {
            inputRef.current.value = ''
        }
    }

    // Handle form submit
    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!text.trim() && !imagePreview) return; // Don't send empty messages

        const formData = new FormData()
        formData.append("text", text)
        if (imagePreview) {
            formData.append("image", image)
        }

        try {
            setLoading(true)

            const { data } = await axiosInstance.post(`/api/messages/send/${selectedUer?._id}`, formData)
            if (data.success) {
                // Clear the input after sending
                setText("");
                removeFile()

                //Tell React Query to instantly refresh the chat window!
                queryClient.invalidateQueries({ queryKey: ["messages", selectedUer] })
            } else {
                toast.error(data.message)
            }

        } catch (error) {
            console.log(error);
            toast.error(error.message)
        }
        finally {
            setLoading(false)
        }

    };

    return (
        <div className='p-3 sm:p-4 bg-slate-800/50 border-t border-slate-700/50 shrink-0 w-full'>
            <div className='max-w-3xl mx-auto w-full'>

                {/* Image Preview popup (Only shows if an image is selected) */}
                {imagePreview && (
                    <div className="relative inline-block mb-2 sm:mb-3">
                        <img
                            src={imagePreview}
                            alt="Preview"
                            className="h-16 w-16 sm:h-20 sm:w-20 object-cover rounded-lg border border-slate-600"
                        />
                        <button
                            onClick={removeFile}
                            type="button" // Prevents accidental form submission
                            className="absolute -top-2 -right-2 bg-slate-700 text-slate-300 rounded-full p-1 hover:bg-slate-600 transition-colors"
                        >
                            <X size={14} />
                        </button>
                    </div>
                )}

                {/* The Input Form - Tighter gap on mobile */}
                <form onSubmit={handleSendMessage} className='flex items-center gap-2 sm:gap-3'>

                    {/* Image Picker Button */}
                    <label
                        htmlFor="image-upload"
                        className='cursor-pointer shrink-0 text-slate-400 hover:text-slate-200 transition-colors p-2 bg-slate-900/50 hover:bg-slate-700 rounded-full'
                    >
                        <ImageIcon className='size-5 sm:size-[22px]' />
                        {/* Hidden file input */}
                        <input
                            type="file"
                            id="image-upload"
                            accept="image/*"
                            className="hidden"
                            onChange={handleImageChange}
                            ref={inputRef}
                            disabled={isLoading}
                        />
                    </label>

                    {/* Text Input Field */}
                    <input
                        type="text"
                        placeholder="Type a message..."
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        className='flex-1 bg-slate-900 border border-slate-700 text-slate-200
                         placeholder-slate-400 text-[14px] sm:text-[15px] rounded-full px-4 sm:px-5 py-2 sm:py-2.5 focus:outline-none focus:border-blue-500
                             focus:ring-1 focus:ring-blue-500 transition-all w-full'
                    />

                    {/* Send Button */}
                    <button
                        type="submit"
                        disabled={(!text.trim() && !imagePreview) || isLoading}
                        className={`p-2 sm:p-2.5 rounded-full flex shrink-0 items-center justify-center transition-colors ${text.trim() || imagePreview
                            ? 'bg-blue-600 hover:bg-blue-700 text-white cursor-pointer'
                            : 'bg-slate-700 text-slate-500 cursor-not-allowed'
                            }`}
                    >
                        {isLoading ? (
                            <Loader className='animate-spin size-4 sm:size-5' />
                        ) : (
                            <Send className='ml-0.5 size-4 sm:size-5' />
                        )}
                    </button>

                </form>
            </div>
        </div>
    )
}

export default SendingMsg