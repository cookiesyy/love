import { Redis } from "@upstash/redis"

const redis = new Redis({
  url: process.env.KV_REST_API_URL!,
  token: process.env.KV_REST_API_TOKEN!,
})

const MESSAGES_KEY = "love_messages"

async function clearMessages() {
  try {
    console.log("正在清空留言板...")
    const total = await redis.llen(MESSAGES_KEY)
    console.log(`当前共有 ${total} 条留言`)

    await redis.del(MESSAGES_KEY)
    console.log("留言板已清空")

    const newTotal = await redis.llen(MESSAGES_KEY)
    console.log(`剩余留言数: ${newTotal}`)
  } catch (error) {
    console.error("清空失败:", error)
  }
}

clearMessages()
