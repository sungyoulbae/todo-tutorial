import Link from "next/link"
import { CircleHelpIcon } from "lucide-react"

import { TodoApp } from "@/components/todo-app"
import { Button } from "@/components/ui/button"

export default function Page() {
  return (
    <main className="mx-auto flex min-h-svh w-full max-w-md flex-col gap-6 p-6 pt-16">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-3xl font-bold tracking-tight">오늘의 할 일</h1>
        <Button variant="ghost" size="sm" asChild>
          <Link href="/guide">
            <CircleHelpIcon />
            사용법
          </Link>
        </Button>
      </div>
      <TodoApp />
    </main>
  )
}
