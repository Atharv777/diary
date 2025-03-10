"use client"

export default function MusicBadge({ currentSong }) {

    return (
        <div className="flex items-center gap-2">
            {currentSong &&
                <div className="relative">
                    <iframe
                        src={`https://open.spotify.com/embed/track/${currentSong}?autoplay=1`}
                        width="300"
                        height="80"
                        frameBorder="0"
                        allow="autoplay; encrypted-media"
                    ></iframe>
                </div>
            }
        </div>
    )
}