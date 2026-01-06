import { Redis } from "@upstash/redis"
import { NextResponse } from "next/server"

const redis = new Redis({
  url: process.env.KV_REST_API_URL!,
  token: process.env.KV_REST_API_TOKEN!,
})

const MESSAGES_KEY = "love_messages"
const PAGE_SIZE = 20

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const page = Number.parseInt(searchParams.get("page") || "1")
    const limit = Number.parseInt(searchParams.get("limit") || String(PAGE_SIZE))

    const start = (page - 1) * limit
    const end = start + limit - 1

    const messages = await redis.lrange(MESSAGES_KEY, start, end)
    const total = await redis.llen(MESSAGES_KEY)

    const parsedMessages = messages.map((msg: any) => (typeof msg === "string" ? JSON.parse(msg) : msg))

    return NextResponse.json({
      messages: parsedMessages,
      pagination: {
        page,
        limit,
        total,
        hasMore: end < total - 1,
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

    await redis.lpush(MESSAGES_KEY, JSON.stringify(message))

    return NextResponse.json({ message })
  } catch (error) {
    console.error("Error creating message:", error)
    return NextResponse.json({ error: "Failed to create message" }, { status: 500 })
  }
}

export async function DELETE() {
  try {
    await redis.del(MESSAGES_KEY)
    return NextResponse.json({ success: true, message: "All messages cleared" })
  } catch (error) {
    console.error("Error clearing messages:", error)
    return NextResponse.json({ error: "Failed to clear messages" }, { status: 500 })
  }
}
