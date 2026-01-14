"use client"

import type React from "react"
import { useState, useEffect, useRef } from "react"
import { Heart, Clock, Calendar, Send, User, MessageCircle, Pin, ChevronDown, Trash2 } from "lucide-react"
import Image from "next/image"
import MusicPlayer from "@/components/music-player"

// --- CONFIGURATION (请在这里修改日期) ---
const START_DATE = "2025-11-26"
const PROMISE_DATE = "2027-11-26"
const PAGE_TITLE = "花不会落，心之所向"

// --- COMPONENTS ---

// 这个SB组件处理背景动画，随机值必须在客户端生成避免hydration错误
const BackgroundAnimation = () => {
  const [hearts, setHearts] = useState<Array<{ id: number; left: string; top: string; fontSize: string; duration: string; delay: string }>>([])

  useEffect(() => {
    // 只在客户端生成随机值，避免服务端和客户端不一致
    const generatedHearts = Array.from({ length: 12 }, (_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      fontSize: `${Math.random() * 2 + 1}rem`,
      duration: `${Math.random() * 5 + 5}s`,
      delay: `${Math.random() * 2}s`,
    }))
    setHearts(generatedHearts)
  }, [])

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10 bg-gradient-to-br from-pink-100 via-purple-50 to-rose-100">
      <div className="absolute top-0 left-0 w-full h-full opacity-30">
        {hearts.map((heart) => (
          <div
            key={heart.id}
            className="absolute animate-float text-pink-300"
            style={{
              left: heart.left,
              top: heart.top,
              fontSize: heart.fontSize,
              animationDuration: heart.duration,
              animationDelay: heart.delay,
            }}
          >
            ❤
          </div>
        ))}
      </div>
    </div>
  )
}

const TimeCard = ({
  title,
  date,
  type,
  icon: Icon,
}: {
  title: string
  date: string
  type: "countup" | "countdown"
  icon: React.ComponentType<{ size?: number }>
}) => {
  const [timeLeft, setTimeLeft] = useState({})

  useEffect(() => {
    const calculateTime = () => {
      const targetDate = new Date(date).getTime()
      const now = new Date().getTime()
      let difference

      if (type === "countup") {
        difference = now - targetDate
      } else {
        difference = targetDate - now
      }

      if (difference < 0) difference = 0

      const days = Math.floor(difference / (1000 * 60 * 60 * 24))
      const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60))
      const seconds = Math.floor((difference % (1000 * 60)) / 1000)

      setTimeLeft({ days, hours, minutes, seconds })
    }

    const timer = setInterval(calculateTime, 1000)
    calculateTime()

    return () => clearInterval(timer)
  }, [date, type])

  return (
    <div className="bg-white/80 backdrop-blur-md rounded-2xl p-6 shadow-xl border border-white/50 flex flex-col items-center transform transition hover:scale-105 duration-300">
      <div className="p-3 bg-pink-100 rounded-full mb-4 text-pink-500">
        <Icon size={28} />
      </div>
      <h3 className="text-gray-600 font-medium mb-2">{title}</h3>
      <div className="text-3xl md:text-4xl font-bold text-gray-800 font-serif flex items-baseline gap-2">
        <span className="text-pink-600">{(timeLeft as any).days || 0}</span>
        <span className="text-sm text-gray-400 font-sans">天</span>
      </div>
      <div className="flex gap-3 mt-2 text-gray-500 text-xs md:text-sm font-mono">
        <div>
          <span className="font-bold">{(timeLeft as any).hours || 0}</span> 时
        </div>
        <div>
          <span className="font-bold">{(timeLeft as any).minutes || 0}</span> 分
        </div>
        <div>
          <span className="font-bold">{(timeLeft as any).seconds || 0}</span> 秒
        </div>
      </div>
    </div>
  )
}

const MessageBoard = () => {
  const [messages, setMessages] = useState<any[]>([])
  const [newMessage, setNewMessage] = useState("")
  const [senderName, setSenderName] = useState("")
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(false)
  const [loadingMore, setLoadingMore] = useState(false)
  const [total, setTotal] = useState(0)
  const messagesEndRef = useRef(null)

  const fetchMessages = async (pageNum = 1, append = false) => {
    try {
      const response = await fetch(`/api/messages?page=${pageNum}&limit=20`)
      const data = await response.json()

      if (append) {
        setMessages((prev) => [...prev, ...(data.messages || [])])
      } else {
        setMessages(data.messages || [])
      }

      setHasMore(data.pagination?.hasMore || false)
      setTotal(data.pagination?.total || 0)
    } catch (error) {
      console.error("Error fetching messages:", error)
      // 错误处理：不做任何操作，避免影响用户体验
    }
  }

  useEffect(() => {
    fetchMessages(1, false)
    // 优化轮询频率：从5秒改为30秒，减少服务器压力
    const interval = setInterval(() => fetchMessages(1, false), 30000)
    return () => clearInterval(interval)
  }, [])

  const loadMore = async () => {
    if (loadingMore || !hasMore) return

    setLoadingMore(true)
    const nextPage = page + 1
    await fetchMessages(nextPage, true)
    setPage(nextPage)
    setLoadingMore(false)
  }

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newMessage.trim() || !senderName.trim()) return

    setLoading(true)
    try {
      // 添加15秒超时控制，避免请求永久挂起
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 15000)

      const response = await fetch("/api/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: newMessage,
          sender: senderName,
        }),
        signal: controller.signal,
      })

      clearTimeout(timeoutId)

      if (response.ok) {
        const data = await response.json()
        setMessages([data.message, ...messages])
        setNewMessage("")
        setTotal((prev) => prev + 1)
      } else {
        alert("发送失败，请稍后再试")
      }
    } catch (error) {
      console.error("Error sending message:", error)
      if ((error as Error).name === "AbortError") {
        alert("请求超时，请检查网络连接后重试")
      } else {
        alert("发送失败，请稍后再试")
      }
    } finally {
      setLoading(false)
    }
  }

  const handleClearMessages = async () => {
    const confirmed = window.confirm("确定要清空所有留言吗？此操作无法撤销！")
    if (!confirmed) return

    setLoading(true)
    try {
      const response = await fetch("/api/messages", {
        method: "DELETE",
      })

      if (response.ok) {
        setMessages([])
        setTotal(0)
        setPage(1)
        setHasMore(false)
        alert("留言板已清空")
      } else {
        alert("清空失败，请稍后再试")
      }
    } catch (error) {
      console.error("Error clearing messages:", error)
      alert("清空失败，请稍后再试")
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteMessage = async (messageId: string) => {
    const confirmed = window.confirm("确定要删除这条留言吗？")
    if (!confirmed) return

    try {
      const response = await fetch(`/api/messages?id=${messageId}`, {
        method: "DELETE",
      })

      if (response.ok) {
        // 从本地state中移除这条留言
        setMessages((prev) => prev.filter((msg) => msg.id !== messageId))
        setTotal((prev) => prev - 1)
      } else {
        alert("删除失败，请稍后再试")
      }
    } catch (error) {
      console.error("Error deleting message:", error)
      alert("删除失败，请稍后再试")
    }
  }

  const getNoteStyle = (id: string) => {
    const colors = [
      "bg-yellow-100 text-yellow-900",
      "bg-pink-100 text-pink-900",
      "bg-blue-100 text-blue-900",
      "bg-green-100 text-green-900",
      "bg-purple-100 text-purple-900",
      "bg-orange-100 text-orange-900",
    ]

    let hash = 0
    for (let i = 0; i < id.length; i++) {
      hash = id.charCodeAt(i) + ((hash << 5) - hash)
    }

    const colorIndex = Math.abs(hash) % colors.length
    const rotation = (Math.abs(hash) % 6) - 3

    return {
      className: colors[colorIndex],
      style: { transform: `rotate(${rotation}deg)` },
    }
  }

  return (
    <div className="w-full max-w-4xl mx-auto mt-8 flex flex-col gap-6">
      <div className="text-center">
        <div className="flex items-center justify-center gap-4">
          <h2 className="text-2xl font-serif text-gray-700 flex items-center justify-center gap-2">
            <MessageCircle className="text-pink-500" />
            我们想说的话
          </h2>
          {total > 0 && (
            <button
              onClick={handleClearMessages}
              disabled={loading}
              className="text-gray-400 hover:text-red-500 transition-colors disabled:opacity-50"
              title="清空留言板"
            >
              <Trash2 size={18} />
            </button>
          )}
        </div>
        <p className="text-sm text-gray-400 mt-1">{total > 0 ? `已有 ${total} 条悄悄话` : "贴上我们的悄悄话"}</p>
      </div>

      <div className="min-h-[400px] p-6 bg-amber-50/50 rounded-xl border-4 border-dashed border-amber-200/50 overflow-y-auto max-h-[600px] scroll-smooth">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-400 opacity-60">
            <div className="w-32 h-32 bg-yellow-100 rounded shadow-md rotate-2 mb-4 flex items-center justify-center">
              <span className="text-4xl">?</span>
            </div>
            <p>墙上空空的，快来贴第一张便签吧！</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 content-start">
              {messages.map((msg) => {
                const { className, style } = getNoteStyle(msg.id)
                return (
                  <div
                    key={msg.id}
                    className={`${className} p-4 rounded-sm shadow-lg hover:z-10 hover:scale-110 hover:shadow-xl transition-all duration-300 flex flex-col min-h-[140px] relative group`}
                    style={style}
                  >
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 text-red-400 opacity-80 drop-shadow-sm">
                      <Pin size={20} fill="currentColor" />
                    </div>

                    {/* 删除按钮 - 鼠标悬停时显示 */}
                    <button
                      onClick={() => handleDeleteMessage(msg.id)}
                      className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 hover:bg-red-600 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-md flex items-center justify-center"
                      title="删除这条留言"
                    >
                      <span className="text-xs font-bold">×</span>
                    </button>

                    <div className="flex-1 mt-2 font-handwriting text-sm md:text-base leading-relaxed break-words whitespace-pre-wrap font-medium">
                      {msg.text}
                    </div>

                    <div className="mt-3 pt-2 border-t border-black/5 flex flex-col gap-1 text-[10px] opacity-70 font-mono">
                      <div className="flex justify-between items-end">
                        <span className="font-bold truncate max-w-[60%]">-- {msg.sender}</span>
                      </div>
                      <span className="text-[9px]">
                        {new Date(msg.createdAt).toLocaleString("zh-CN", {
                          year: "numeric",
                          month: "2-digit",
                          day: "2-digit",
                          hour: "2-digit",
                          minute: "2-digit",
                          hour12: false,
                        })}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>

            {hasMore && (
              <div className="flex justify-center mt-6">
                <button
                  onClick={loadMore}
                  disabled={loadingMore}
                  className="px-6 py-2 bg-white/80 hover:bg-white text-gray-600 rounded-full shadow-md hover:shadow-lg transition-all flex items-center gap-2 disabled:opacity-50"
                >
                  {loadingMore ? (
                    <span className="text-sm">加载中...</span>
                  ) : (
                    <>
                      <span className="text-sm">加载更多</span>
                      <ChevronDown size={16} />
                    </>
                  )}
                </button>
              </div>
            )}
          </>
        )}
      </div>

      <div className="bg-white rounded-2xl shadow-xl p-4 md:p-6 border border-gray-100 relative z-20">
        <form onSubmit={handleSendMessage} className="flex flex-col md:flex-row gap-4 items-start md:items-center">
          <div className="w-full md:w-1/4">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <User size={16} className="text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="署名"
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-gray-50 border-b-2 border-gray-200 focus:border-pink-400 outline-none transition-colors text-sm"
                maxLength={10}
                required
              />
            </div>
          </div>
          <div className="flex-1 w-full flex gap-2">
            <input
              type="text"
              placeholder="写下这一刻的心情..."
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              className="flex-1 px-4 py-2 bg-gray-50 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-pink-200 text-sm transition-all"
              required
            />
            <button
              type="submit"
              disabled={loading}
              className="bg-pink-500 hover:bg-pink-600 text-white px-6 py-2 rounded-lg shadow-md hover:shadow-lg transition-all active:scale-95 disabled:opacity-50 flex items-center gap-2 font-medium"
            >
              <span>贴上</span>
              <Send size={16} />
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <div className="min-h-screen font-sans text-gray-800 relative selection:bg-pink-200 pb-20">
      <BackgroundAnimation />
      <MusicPlayer />

      <main className="container mx-auto px-4 py-12 flex flex-col items-center relative z-10">
        <header className="text-center mb-12 animate-fade-in-down">
          <div className="inline-block p-3 rounded-full bg-white/50 backdrop-blur-sm mb-4 shadow-sm">
            <Heart className="text-red-500 fill-red-500 animate-pulse" size={32} />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-pink-600 to-purple-600 tracking-wider font-serif">
            {PAGE_TITLE}
          </h1>
          <p className="mt-4 text-gray-600 tracking-widest text-sm md:text-base">遇见你， 世界突然这就变小了</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-4xl mb-12">
          <TimeCard title="初见时种下的种子" date={START_DATE} type="countup" icon={Calendar} />
          <TimeCard title="让时间变小，让爱变大" date={PROMISE_DATE} type="countdown" icon={Clock} />
        </div>

        <div className="relative w-full max-w-4xl mb-12 min-h-[500px] md:min-h-[400px]">
          {/* 第一张照片 - 情书 */}
          <div className="absolute top-0 left-[-10%] md:left-[-10%] w-[38%] md:w-[28%] rotate-[-8deg] z-10">
            <div className="relative group">
              <div className="absolute -inset-2 bg-gradient-to-r from-pink-200 via-rose-200 to-purple-200 rounded-xl blur-sm opacity-30 group-hover:opacity-50 transition-opacity duration-500"></div>
              <div className="relative bg-white p-2 rounded-lg shadow-xl transform hover:rotate-[-2deg] hover:scale-110 transition-all duration-300">
                <div className="absolute -top-1 -left-1 w-3 h-3 border-t-2 border-l-2 border-pink-400 rounded-tl"></div>
                <div className="absolute -top-1 -right-1 w-3 h-3 border-t-2 border-r-2 border-pink-400 rounded-tr"></div>
                <div className="absolute -bottom-1 -left-1 w-3 h-3 border-b-2 border-l-2 border-pink-400 rounded-bl"></div>
                <div className="absolute -bottom-1 -right-1 w-3 h-3 border-b-2 border-r-2 border-pink-400 rounded-br"></div>

                <div className="relative aspect-[3/4] w-full overflow-hidden rounded-md shadow-md">
                  <Image src="/love-letter.png" alt="情书" fill className="object-contain" />
                </div>
              </div>
            </div>
          </div>

          {/* 第二张照片 - 情侣 */}
          <div className="absolute top-[20px] md:top-[10px] right-[2%] md:right-[8%] w-[42%] md:w-[30%] rotate-[10deg] z-20">
            <div className="relative group">
              <div className="absolute -inset-2 bg-gradient-to-r from-rose-200 via-pink-200 to-red-200 rounded-xl blur-sm opacity-30 group-hover:opacity-50 transition-opacity duration-500"></div>
              <div className="relative bg-white p-2 rounded-lg shadow-xl transform hover:rotate-[5deg] hover:scale-110 transition-all duration-300">
                <div className="absolute -top-1 -left-1 w-3 h-3 border-t-2 border-l-2 border-rose-400 rounded-tl"></div>
                <div className="absolute -top-1 -right-1 w-3 h-3 border-t-2 border-r-2 border-rose-400 rounded-tr"></div>
                <div className="absolute -bottom-1 -left-1 w-3 h-3 border-b-2 border-l-2 border-rose-400 rounded-bl"></div>
                <div className="absolute -bottom-1 -right-1 w-3 h-3 border-b-2 border-r-2 border-rose-400 rounded-br"></div>

                <div className="relative aspect-square w-full overflow-hidden rounded-md shadow-md">
                  <Image src="/couple-photo.png" alt="你是我唯一的爱" fill className="object-cover" />
                </div>
              </div>
            </div>
          </div>

          {/* 第三张照片 - 文字 */}
          <div className="absolute top-[300px] md:top-[220px] left-[58%] md:left-[48%] -translate-x-1/2 w-[48%] md:w-[32%] rotate-[-4deg] z-30">
            <div className="relative group">
              <div className="absolute -inset-2 bg-gradient-to-r from-purple-200 via-pink-200 to-rose-200 rounded-xl blur-sm opacity-30 group-hover:opacity-50 transition-opacity duration-500"></div>
              <div className="relative bg-white p-2 rounded-lg shadow-xl transform hover:rotate-[0deg] hover:scale-110 transition-all duration-300">
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 text-red-400 opacity-80 drop-shadow-sm">
                  <Pin size={20} fill="currentColor" />
                </div>

                <div className="relative aspect-[3/4] w-full overflow-hidden rounded-md shadow-md bg-white">
                  <Image src="/love-text.png" alt="花不会落" fill className="object-contain" />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="w-full max-w-md flex items-center gap-4 mb-4 opacity-60">
          <div className="h-px bg-gray-300 flex-1"></div>
          <Heart size={12} className="text-pink-300" />
          <div className="h-px bg-gray-300 flex-1"></div>
        </div>

        <MessageBoard />

        <footer className="mt-16 text-center text-gray-400 text-xs">
          <p>© {new Date().getFullYear()} By Me • For You</p>
        </footer>
      </main>

      <style jsx>{`
        @keyframes float {
          0% { transform: translateY(0px) rotate(0deg); opacity: 0; }
          50% { opacity: 0.5; }
          100% { transform: translateY(-100vh) rotate(360deg); opacity: 0; }
        }
        @keyframes fade-in-down {
          0% { opacity: 0; transform: translateY(-20px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        .animate-float {
          animation: float 10s linear infinite;
        }
        .animate-fade-in-down {
          animation: fade-in-down 1s ease-out;
        }
        .font-handwriting {
            font-family: 'Comic Sans MS', 'Chalkboard SE', 'Marker Felt', sans-serif;
        }
      `}</style>
    </div>
  )
}
