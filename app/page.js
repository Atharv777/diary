"use client"

import { useEffect, useState, useRef } from "react"
import { Button } from "../components/ui/button"
import { Textarea } from "../components/ui/textarea"
import MusicBadge from "../components/MusicBadge"
import MusicDialog from "../components/MusicDialog"
import VoiceRecorder from "../components/VoiceRecorder"
import { ChevronLeft, ChevronRight, Moon, Sun } from "lucide-react"
import { cn } from "@/lib/utils"

export default function DiaryPage() {
    const [entries, setEntries] = useState([])
    const [currentPage, setCurrentPage] = useState(0)
    const [currentContent, setCurrentContent] = useState("")
    const [isFlipping, setIsFlipping] = useState(false)
    const [flipDirection, setFlipDirection] = useState("right")
    const [saveStatus, setSaveStatus] = useState("saved")
    const contentRef = useRef(currentContent)
    const autoSaveTimerRef = useRef(null)
    const [theme, setTheme] = useState("light");

    // Load entries from local storage on initial render
    useEffect(() => {
        const savedEntries = localStorage.getItem("diaryEntries")
        if (savedEntries) {
            const parsedEntries = JSON.parse(savedEntries)
            setEntries(parsedEntries)

            // Set current page to the latest entry
            if (parsedEntries.length > 0) {
                setCurrentPage(parsedEntries.length - 1)
                setCurrentContent(parsedEntries[parsedEntries.length - 1].content)
                contentRef.current = parsedEntries[parsedEntries.length - 1].content
            }
        }

        const savedTheme = localStorage.getItem('theme');
        if (savedTheme) {
            setTheme(savedTheme)
        }
        else {
            const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
            setTheme(systemPrefersDark ? 'dark' : 'light')
        }
    }, [])

    useEffect(() => {
        const root = window.document.documentElement;

        if (theme === 'dark') {
            root.classList.add('dark');
            root.setAttribute('data-theme', 'dark');
        } else {
            root.classList.remove('dark');
            root.setAttribute('data-theme', 'light');
        }

        localStorage.setItem('theme', theme);
    }, [theme]);

    // Update current content when changing pages
    useEffect(() => {
        if (entries.length > 0 && currentPage >= 0 && currentPage < entries.length) {
            setCurrentContent(entries[currentPage].content)
            contentRef.current = entries[currentPage].content
        }
    }, [currentPage, entries])

    // Save entries to local storage whenever they change
    useEffect(() => {
        if (entries.length > 0) {
            localStorage.setItem("diaryEntries", JSON.stringify(entries))
        }
    }, [entries])

    // Auto-save functionality
    useEffect(() => {
        // Clear any existing timer when component mounts or unmounts
        return () => {
            if (autoSaveTimerRef.current) {
                clearInterval(autoSaveTimerRef.current)
            }
        }
    }, [])

    // Set up auto-save timer
    useEffect(() => {
        if (autoSaveTimerRef.current) {
            clearInterval(autoSaveTimerRef.current)
        }

        autoSaveTimerRef.current = setInterval(() => {
            if (contentRef.current !== currentContent) {
                setSaveStatus("saving")
                saveCurrentEntry()
                setTimeout(() => {
                    setSaveStatus("saved")
                }, 1000)
                contentRef.current = currentContent
            }
        }, 3000)

        return () => {
            if (autoSaveTimerRef.current) {
                clearInterval(autoSaveTimerRef.current)
            }
        }
    }, [currentContent])

    // Update save status when content changes
    useEffect(() => {
        if (contentRef.current !== currentContent) {
            setSaveStatus("unsaved")
        }
    }, [currentContent])

    const formatDateForDisplay = (dateString) => {
        const date = new Date(dateString)
        return date.toLocaleDateString("en-US", {
            day: "numeric",
            month: "short",
        })
    }

    const createNewEntry = () => {
        const now = new Date()
        const newEntry = {
            id: Date.now(),
            content: "",
            lastEdited: now.toISOString(),
            createdAt: now.toISOString(),
            date: formatDateForDisplay(now.toISOString()),
            song: ""
        }

        setEntries([...entries, newEntry])
        setCurrentPage(entries.length)
        setCurrentContent("")
        contentRef.current = ""

        // Animate page flip
        setFlipDirection("right")
        setIsFlipping(true)
        setTimeout(() => setIsFlipping(false), 700)
    }

    const saveCurrentEntry = () => {
        if (entries.length === 0) {
            createNewEntry()
            return
        }

        if (currentContent === entries[currentPage].content) {
            return
        }

        const now = new Date()
        const updatedEntries = [...entries]
        updatedEntries[currentPage] = {
            ...updatedEntries[currentPage],
            content: currentContent,
            lastEdited: now.toISOString(),
        }

        setEntries(updatedEntries)
        setSaveStatus("saved")
    }

    const goToPreviousPage = () => {
        if (currentPage > 0) {
            // Save current content before navigating
            saveCurrentEntry()

            setFlipDirection("left")
            setIsFlipping(true)
            setTimeout(() => {
                setCurrentPage(currentPage - 1)
                setIsFlipping(false)
            }, 350)
        }
    }

    const goToNextPage = () => {
        if (currentPage < entries.length - 1) {
            // Save current content before navigating
            saveCurrentEntry()

            setFlipDirection("right")
            setIsFlipping(true)
            setTimeout(() => {
                setCurrentPage(currentPage + 1)
                setIsFlipping(false)
            }, 350)
        } else {
            createNewEntry()
        }
    }

    const formatTime = (dateString) => {
        const date = new Date(dateString)
        return date.toLocaleTimeString("en-US", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hour12: false })
    }

    const handleSelectSong = (song) => {
        if (entries.length === 0) {
            createNewEntry()
            return
        }

        const now = new Date()
        const updatedEntries = [...entries]
        updatedEntries[currentPage] = {
            ...updatedEntries[currentPage],
            song,
            lastEdited: now.toISOString()
        }

        setEntries(updatedEntries)
        saveCurrentEntry()
    }

    const handleRemoveSong = () => {
        if (entries.length === 0 || !entries[currentPage]?.song) return

        const now = new Date()
        const updatedEntries = [...entries]
        const { song, ...entryWithoutSong } = updatedEntries[currentPage]
        updatedEntries[currentPage] = {
            ...entryWithoutSong,
            lastEdited: now.toISOString()
        }

        setEntries(updatedEntries)
        saveCurrentEntry()
    }

    const handleAudioChange = (audioUrl) => {
        if (entries.length === 0) {
            createNewEntry()
            return
        }

        const now = new Date()
        const updatedEntries = [...entries]
        if (audioUrl) {
            updatedEntries[currentPage] = {
                ...updatedEntries[currentPage],
                audioUrl,
                lastEdited: now.toISOString()
            }
        } else {
            const { audioUrl, ...entryWithoutAudio } = updatedEntries[currentPage]
            updatedEntries[currentPage] = {
                ...entryWithoutAudio,
                lastEdited: now.toISOString()
            }
        }

        setEntries(updatedEntries)
        saveCurrentEntry()
    }

    const toggleTheme = () => {
        setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
    };

    return (
        <div className="text-foreground flex flex-col items-center justify-center min-h-screen bg-card p-0 sm:p-4">
            <div className="w-full max-w-4xl h-screen md:h-[95vh]">
                <div className="relative h-full">
                    <div
                        className={cn(
                            "bg-background rounded-md shadow-lg p-6 transition-all duration-1000 border border-border h-full",
                            isFlipping && flipDirection === "right" && "animate-page-flip-right",
                            isFlipping && flipDirection === "left" && "animate-page-flip-left",
                            "hover:shadow-xl transition-shadow duration-300",
                        )}
                        style={{
                            lineHeight: "25px",
                            padding: "16px 12px",
                            lineHeight: "25px",
                            padding: "16px 12px",
                        }}
                    >
                        {entries.length >= 0 && (
                            <div className="flex flex-col md:flex-row gap-2 justify-between mb-4">
                                <div className="flex items-center gap-5">
                                    <div className="text-sm text-gray-500 dark:text-gray-400 font-light flex items-center gap-2 animate-fade-in">
                                        <span>{formatTime(entries[currentPage]?.lastEdited || new Date().toISOString())}</span>
                                        <span className="text-xs px-1.5 py-0.5 rounded-full bg-gray-100 dark:bg-white/10">
                                            {saveStatus === "saved" && "saved"}
                                            {saveStatus === "saving" && "saving..."}
                                            {saveStatus === "unsaved" && "unsaved"}
                                        </span>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <MusicDialog
                                            onSelectSong={handleSelectSong}
                                            onRemoveSong={handleRemoveSong}
                                            currentSong={entries[currentPage]?.song}
                                        />

                                        <VoiceRecorder
                                            onAudioChange={handleAudioChange}
                                            audioUrl={entries[currentPage]?.audioUrl}
                                        />

                                        <div className="rounded-full p-2 mr-3 text-gray-400 bg-gray-50 hover:bg-gray-100 dark:bg-transparent dark:hover:bg-white/10" onClick={toggleTheme}>
                                            {theme === "light" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex space-x-2">
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={goToPreviousPage}
                                        disabled={currentPage === 0}
                                        className="text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-transparent transition-all duration-300"
                                    >
                                        <ChevronLeft className="h-4 w-4 mr-1" />
                                        <span className="text-xs font-light">
                                            {currentPage > 0
                                                ? entries[currentPage - 1]?.date || formatDateForDisplay(entries[currentPage - 1]?.createdAt)
                                                : ""}
                                        </span>
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={goToNextPage}
                                        className="text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-transparent transition-all duration-300"
                                    >
                                        <span className="text-xs font-light">
                                            {currentPage < entries.length - 1
                                                ? entries[currentPage + 1]?.date || formatDateForDisplay(entries[currentPage + 1]?.createdAt)
                                                : "New Entry"}
                                        </span>
                                        <ChevronRight className="h-4 w-4 ml-1" />
                                    </Button>
                                </div>
                            </div>
                        )}

                        <Textarea
                            value={currentContent}
                            onChange={(e) => setCurrentContent(e.target.value)}
                            className="w-full min-h-[50vh] h-[calc(100%-40px)] resize-none border-none focus-visible:ring-0 focus-visible:ring-offset-0 text-lg transition-all duration-300 ease-in-out shadow-none dark:text-white/80 bg-[repeating-linear-gradient(#f8fafc_0px,_#f8fafc_24px,_#e2e8f0_25px)] dark:bg-[repeating-linear-gradient(#181818_0px,_#181818_24px,_#2f2f2f_25px)] dark:placeholder:text-white/40"
                            placeholder="Dear Diary..."
                            style={{
                                backgroundSize: "100% 25px",
                                lineHeight: "25px",
                            }}
                        />

                        <div className="w-full flex justify-end items-end absolute bottom-3 right-3">
                            <MusicBadge currentSong={entries[currentPage]?.song} />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}