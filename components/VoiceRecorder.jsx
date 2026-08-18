"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Mic, Square, Play, Pause, Trash2 } from "lucide-react"
import { cn } from "@/lib/utils"

export default function VoiceRecorder({ audioUrl, onAudioChange }) {
    const [isRecording, setIsRecording] = useState(false)
    const [isPlaying, setIsPlaying] = useState(false)
    const [recordingTime, setRecordingTime] = useState(0)
    const [audioBlob, setAudioBlob] = useState(null)

    const mediaRecorderRef = useRef(null)
    const audioChunksRef = useRef([])
    const audioPlayerRef = useRef(null)
    const timerRef = useRef(null)

    useEffect(() => {

        if (audioUrl) {
            audioPlayerRef.current = new Audio(audioUrl)
            audioPlayerRef.current.addEventListener("ended", () => {
                setIsPlaying(false)
            })
        }

        return () => {
            if (audioPlayerRef.current) {
                audioPlayerRef.current.pause()
                audioPlayerRef.current.removeEventListener("ended", () => {
                    setIsPlaying(false)
                })
            }
        }
    }, [audioUrl])

    // Handle recording timer
    useEffect(() => {
        if (isRecording) {
            timerRef.current = setInterval(() => {
                setRecordingTime((prev) => prev + 1)
            }, 1000)
        } else {
            if (timerRef.current) {
                clearInterval(timerRef.current)
            }
        }

        return () => {
            if (timerRef.current) {
                clearInterval(timerRef.current)
            }
        }
    }, [isRecording])

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true })

            const mediaRecorder = new MediaRecorder(stream)
            mediaRecorderRef.current = mediaRecorder
            audioChunksRef.current = []

            mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    audioChunksRef.current.push(event.data)
                }
            }

            mediaRecorder.onstop = () => {
                const audioBlob = new Blob(audioChunksRef.current, { type: "audio/wav" })
                setAudioBlob(audioBlob)

                const reader = new FileReader()
                reader.readAsDataURL(audioBlob)
                reader.onloadend = () => {
                    const base64Audio = reader.result
                    onAudioChange(base64Audio)
                }

                const audioUrl = URL.createObjectURL(audioBlob)

                if (audioPlayerRef.current) {
                    audioPlayerRef.current.src = audioUrl
                } else {
                    audioPlayerRef.current = new Audio(audioUrl)
                    audioPlayerRef.current.addEventListener("ended", () => {
                        setIsPlaying(false)
                    })
                }

                // Stop all tracks from the stream
                stream.getTracks().forEach((track) => track.stop())
            }

            mediaRecorder.start()
            setIsRecording(true)
            setRecordingTime(0)
        } catch (error) {
            console.error("Error accessing microphone:", error)
            alert("Could not access your microphone. Please check permissions.")
        }
    }

    const stopRecording = () => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop()
            setIsRecording(false)
        }
    }

    const togglePlayback = () => {
        if (!audioPlayerRef.current) return

        if (isPlaying) {
            audioPlayerRef.current.pause()
        } else {
            audioPlayerRef.current.play()
        }

        setIsPlaying(!isPlaying)
    }

    const deleteRecording = () => {
        if (audioPlayerRef.current) {
            audioPlayerRef.current.pause()
            audioPlayerRef.current = null
        }

        setAudioBlob(null)
        setIsPlaying(false)
        onAudioChange(null)
    }

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60)
        const secs = seconds % 60
        return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
    }

    return (
        <div className="flex items-center">
            {!audioBlob && !audioUrl ? (
                <>
                    <div
                        size="sm"
                        className={cn("rounded-full p-2", isRecording ? "animate-pulse bg-red-500" : "text-gray-400 bg-gray-50 hover:bg-gray-100 dark:bg-transparent dark:hover:bg-white/10")}
                        onClick={isRecording ? stopRecording : startRecording}
                    >
                        {isRecording ? <Square className="h-3 w-3" fill="#7d040a" stroke="#7d040a" /> : <Mic className="h-4 w-4" />}
                    </div>
                    {isRecording && <div className="text-xs font-medium text-red-500">{formatTime(recordingTime)}</div>}
                </>
            ) : (
                <>
                    <div variant="outline" size="sm" className="rounded-full p-2 hover:bg-black/[0.05]" onClick={togglePlayback}>
                        {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                    </div>
                    <div className="h-1 bg-gray-200 rounded-full flex-1 relative">
                        <div className="absolute inset-0 bg-amber-400 rounded-full w-1/3"></div>
                    </div>
                    <div
                        variant="ghost"
                        size="sm"
                        className="rounded-full p-2 text-red-500 hover:text-red-700 hover:bg-red-50"
                        onClick={deleteRecording}
                    >
                        <Trash2 className="h-4 w-4" />
                    </div>
                </>
            )}
        </div>
    )
}

