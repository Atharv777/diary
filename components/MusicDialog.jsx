"use client"

import { useState } from "react"
import { Music, X } from "lucide-react"
import { Button } from "./ui/button"
import { Input } from "./ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog"

export default function MusicDialog({ currentSong, onSelectSong, onRemoveSong }) {
    const [spotifyId, setSpotifyId] = useState("")

    const saveSong = () => {
        if (spotifyId.trim() !== "") {
            onSelectSong(spotifyId.trim())
        }
        setSpotifyId("")
    }

    return (
        <div className="flex items-center gap-2">
            {currentSong
                ? <Button onClick={onRemoveSong} variant="ghost" size="sm" className="rounded-full h-8 w-8 p-0" title="">
                    <X className="h-4 w-4 text-gray-400" />
                </Button>
                :
                <Dialog>
                    <DialogTrigger asChild>
                        <Button variant="ghost" size="sm" className="rounded-full h-8 w-8 p-0">
                            <Music className="h-4 w-4 text-gray-400" />
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Enter Spotify Song ID</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4 py-2">
                            <Input
                                placeholder="e.g., 6nRGPf5tpeJtKpXZO5cgIT"
                                value={spotifyId}
                                onChange={(e) => setSpotifyId(e.target.value)}
                            />
                            <Button onClick={saveSong} className="w-full">Save</Button>
                        </div>
                    </DialogContent>
                </Dialog>}
        </div>
    )
}