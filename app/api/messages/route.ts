import { NextResponse } from "next/server"
import { Redis } from "@upstash/redis"

// 注释掉 Edge Runtime，使用 Node.js Runtime 以兼容 Cloudflare Pages
// export const runtime = 'edge'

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

// 删除单条留言（通过消息ID从Redis列表中移除）
async function deleteMessageById(messageId: string) {
  try {
    const allMessages = await readMessages()
    const filteredMessages = allMessages.filter((msg: any) => msg.id !== messageId)

    // 如果没找到要删除的消息，返回false
    if (filteredMessages.length === allMessages.length) {
      return false
    }

    // 删除旧列表，重新创建
    await redis.del(MESSAGES_KEY)

    // 倒序推入（因为lpush会反转顺序）
    if (filteredMessages.length > 0) {
      for (let i = filteredMessages.length - 1; i >= 0; i--) {
        await redis.lpush(MESSAGES_KEY, filteredMessages[i])
      }
    }

    return true
  } catch (error) {
    console.error("删除留言失败:", error)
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

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const messageId = searchParams.get("id")

    if (messageId) {
      // 删除单条留言
      const deleted = await deleteMessageById(messageId)
      if (!deleted) {
        return NextResponse.json({ error: "Message not found" }, { status: 404 })
      }
      return NextResponse.json({ success: true, message: "Message deleted" })
    } else {
      // 删除所有留言（清空留言板）
      await redis.del(MESSAGES_KEY)
      return NextResponse.json({ success: true, message: "All messages cleared" })
    }
  } catch (error) {
    console.error("Error deleting messages:", error)
    return NextResponse.json({ error: "Failed to delete messages" }, { status: 500 })
  }
}
