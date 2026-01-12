import { NextResponse } from "next/server"
import { Redis } from "@upstash/redis"

// Cloudflare Pages 必须使用 Edge Runtime
export const runtime = 'edge'

const PAGE_SIZE = 20
const MESSAGES_KEY = "love_messages"

// 初始化 Redis 客户端
const redis = new Redis({
  url: process.env.KV_REST_API_URL!,
  token: process.env.KV_REST_API_TOKEN!,
})

// 读取所有留言（从 Redis 列表中获取）
async function readMessages(): Promise<any[]> {
  try {
    const length = await redis.llen(MESSAGES_KEY)
    if (length === 0) return []

    // 获取所有留言（从最新到最旧）
    const messages = await redis.lrange(MESSAGES_KEY, 0, -1)
    return messages as any[]
  } catch (error) {
    console.error("读取留言失败:", error)
    return []
  }
}

// 添加留言（推送到 Redis 列表头部）
async function addMessage(message: any) {
  try {
    await redis.lpush(MESSAGES_KEY, message)
  } catch (error) {
    console.error("添加留言失败:", error)
    throw error
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const page = Number.parseInt(searchParams.get("page") || "1")
    const limit = Number.parseInt(searchParams.get("limit") || String(PAGE_SIZE))

    // 从 Redis 读取所有留言
    const allMessages = await readMessages()

    // Redis LRANGE 已经按时间倒序（最新的在前），不需要再排序
    const start = (page - 1) * limit
    const end = start + limit
    const messages = allMessages.slice(start, end)
    const total = allMessages.length

    return NextResponse.json({
      messages,
      pagination: {
        page,
        limit,
        total,
        hasMore: end < total,
      },
    })
  } catch (error) {
    console.error("Error fetching messages:", error)
    return NextResponse.json({ error: "Failed to fetch messages" }, { status: 500 })
  }
}

export async function POST(request: Request) {
  try {
    const { text, sender } = await request.json()

    if (!text || !sender) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const message = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      text: text.trim(),
      sender: sender.trim(),
      createdAt: Date.now(),
    }

    // 添加到 Redis（推送到列表头部，保持最新的在前）
    await addMessage(message)

    return NextResponse.json({ message })
  } catch (error) {
    console.error("Error creating message:", error)
    return NextResponse.json({ error: "Failed to create message" }, { status: 500 })
  }
}

export async function DELETE() {
  try {
    // 删除 Redis 中的留言列表
    await redis.del(MESSAGES_KEY)
    return NextResponse.json({ success: true, message: "All messages cleared" })
  } catch (error) {
    console.error("Error clearing messages:", error)
    return NextResponse.json({ error: "Failed to clear messages" }, { status: 500 })
  }
}
