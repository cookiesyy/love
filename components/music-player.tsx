"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { Play, Pause, SkipBack, SkipForward, Music, Upload, X } from "lucide-react"

interface Song {
  id: string
  name: string
  url: string
}

const PRESET_SONGS: Song[] = [
  {
    id: "preset-1",
    name: "类似爱情",
    url: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/%E7%B1%BB%E4%BC%BC%E7%88%B1%E6%83%85-6X3AaPv3BCx30BaY7crTCLWs2yN1h1.mp4",
  },
  {
    id: "preset-2",
    name: "张信哲 - 太想爱你",
    url: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/%E5%BC%A0%E4%BF%A1%E5%93%B2%20-%20%E5%A4%AA%E6%83%B3%E7%88%B1%E4%BD%A0-3WDSNj5ohRqRz9mfUC6UkBhnaBR8ls.mp3",
  },
  {
    id: "preset-3",
    name: "天外来物",
    url: "/images/e5-a4-a9-e5-a4-96-e6-9d-a5-e7-89-a9.mp3",
  },
  {
    id: "preset-4",
    name: "早安",
    url: "/images/e6-97-a9-e5-ae-89.mp3",
  },
]

export default function MusicPlayer() {
  const [songs, setSongs] = useState<Song[]>(PRESET_SONGS)
  const [currentSongIndex, setCurrentSongIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isExpanded, setIsExpanded] = useState(false)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const currentSong = songs[currentSongIndex]

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch((error) => console.error("播放失败:", error))
      } else {
        audioRef.current.pause()
      }
    }
  }, [isPlaying, currentSongIndex])

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return

    const newSongs: Song[] = []
    Array.from(files).forEach((file) => {
      if (file.type.startsWith("audio/")) {
        const url = URL.createObjectURL(file)
        newSongs.push({
          id: Math.random().toString(36).substr(2, 9),
          name: file.name.replace(/\.[^/.]+$/, ""),
          url,
        })
      }
    })

    setSongs((prev) => [...prev, ...newSongs])
    if (songs.length === 0 && newSongs.length > 0) {
      setCurrentSongIndex(0)
    }
  }

  const togglePlay = () => {
    if (songs.length === 0) return
    setIsPlaying(!isPlaying)
  }

  const playNext = () => {
    if (songs.length === 0) return
    setCurrentSongIndex((prev) => (prev + 1) % songs.length)
    setIsPlaying(true)
  }

  const playPrevious = () => {
    if (songs.length === 0) return
    setCurrentSongIndex((prev) => (prev - 1 + songs.length) % songs.length)
    setIsPlaying(true)
  }

  const handleSongEnd = () => {
    playNext()
  }

  const removeSong = (id: string) => {
    const index = songs.findIndex((song) => song.id === id)
    if (index === currentSongIndex && isPlaying) {
      setIsPlaying(false)
    }
    setSongs(songs.filter((song) => song.id !== id))
    if (index < currentSongIndex) {
      setCurrentSongIndex((prev) => prev - 1)
    } else if (index === currentSongIndex && songs.length > 1) {
      setCurrentSongIndex(0)
    }
  }

  return (
    <>
      <div className="fixed bottom-0 left-0 right-0 z-50">
        <div className="bg-gradient-to-r from-pink-500/95 to-rose-500/95 shadow-2xl border-t border-pink-300/30">
          {/* 主播放器控制 - 横向布局 */}
          <div className="max-w-7xl mx-auto px-4 py-3">
            <div className="flex items-center gap-4">
              {/* 歌曲信息 */}
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div className="p-2 bg-white/20 rounded-lg">
                  <Music size={20} className="text-white" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-white truncate">
                    {currentSong ? currentSong.name : "暂无歌曲"}
                  </p>
                  <p className="text-xs text-white/80">
                    {songs.length > 0 ? `${currentSongIndex + 1} / ${songs.length}` : "添加音乐开始播放"}
                  </p>
                </div>
              </div>

              {/* 控制按钮 */}
              <div className="flex items-center gap-2">
                <button
                  onClick={playPrevious}
                  disabled={songs.length === 0}
                  className="p-2 rounded-full hover:bg-white/20 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <SkipBack size={20} className="text-white" />
                </button>

                <button
                  onClick={togglePlay}
                  disabled={songs.length === 0}
                  className="p-3 rounded-full bg-white/30 hover:bg-white/40 transition-all shadow-lg disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  {isPlaying ? <Pause size={22} className="text-white" /> : <Play size={22} className="text-white" />}
                </button>

                <button
                  onClick={playNext}
                  disabled={songs.length === 0}
                  className="p-2 rounded-full hover:bg-white/20 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <SkipForward size={20} className="text-white" />
                </button>
              </div>

              {/* 操作按钮 */}
              <div className="flex gap-2">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2 text-sm bg-white/20 hover:bg-white/30 text-white rounded-lg transition-colors flex items-center gap-2"
                >
                  <Upload size={16} />
                  <span className="hidden sm:inline">添加音乐</span>
                </button>
                <button
                  onClick={() => setIsExpanded(!isExpanded)}
                  className="px-4 py-2 text-sm bg-white/20 hover:bg-white/30 text-white rounded-lg transition-colors"
                >
                  {isExpanded ? "收起" : "列表"}
                </button>
              </div>
            </div>
          </div>

          {/* 播放列表 - 从底部展开 */}
          {isExpanded && (
            <div className="border-t border-white/20 bg-white/10">
              <div className="max-w-7xl mx-auto px-4 py-3">
                {songs.length === 0 ? (
                  <div className="py-8 text-center text-white/90 text-sm">
                    <Music size={32} className="mx-auto mb-2 opacity-60" />
                    <p>还没有添加音乐</p>
                    <p className="text-xs mt-1 opacity-80">点击"添加音乐"开始</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-60 overflow-y-auto">
                    {songs.map((song, index) => (
                      <div
                        key={song.id}
                        className={`flex items-center gap-2 p-3 rounded-lg transition-colors group ${
                          index === currentSongIndex ? "bg-white/30" : "hover:bg-white/20"
                        }`}
                      >
                        <button
                          onClick={() => {
                            setCurrentSongIndex(index)
                            setIsPlaying(true)
                          }}
                          className="flex-1 text-left min-w-0"
                        >
                          <p
                            className={`text-sm truncate ${
                              index === currentSongIndex ? "text-white font-medium" : "text-white/90"
                            }`}
                          >
                            {song.name}
                          </p>
                        </button>
                        <button
                          onClick={() => removeSong(song.id)}
                          className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-400/40 rounded transition-all"
                        >
                          <X size={16} className="text-white" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 隐藏的文件输入 */}
      <input ref={fileInputRef} type="file" accept="audio/*" multiple onChange={handleFileUpload} className="hidden" />

      {/* 音频元素 */}
      {currentSong && <audio ref={audioRef} src={currentSong.url} onEnded={handleSongEnd} preload="auto" />}
    </>
  )
}
