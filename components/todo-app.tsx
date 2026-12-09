"use client"

import { useEffect, useRef, useState, useSyncExternalStore } from "react"
import { PencilIcon, Trash2Icon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useTodos, type Todo } from "@/hooks/use-todos"
import { cn } from "@/lib/utils"

type Filter = "all" | "active" | "completed"

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "전체" },
  { value: "active", label: "진행중" },
  { value: "completed", label: "완료" },
]

// 지운 뒤 "되돌리기"를 보여 주는 시간
const UNDO_MS = 6000

// localStorage 지원 여부는 바뀌지 않으므로 구독할 이벤트가 없다
const subscribeNothing = () => () => {}

// 필터는 URL의 ?filter= 에 둔다. 새로고침하거나 주소를 공유해도 같은 화면이 보인다
const filterListeners = new Set<() => void>()

function isFilter(value: string | null): value is Filter {
  return FILTERS.some((f) => f.value === value)
}

function readFilter(): Filter {
  const value = new URLSearchParams(window.location.search).get("filter")
  return isFilter(value) ? value : "all"
}

function writeFilter(filter: Filter) {
  const url = new URL(window.location.href)
  if (filter === "all") url.searchParams.delete("filter")
  else url.searchParams.set("filter", filter)
  // 필터를 바꿀 때마다 뒤로 가기 기록이 쌓이지 않도록 replaceState를 쓴다
  window.history.replaceState(window.history.state, "", url)
  filterListeners.forEach((listener) => listener())
}

function subscribeFilter(listener: () => void) {
  filterListeners.add(listener)
  window.addEventListener("popstate", listener)
  return () => {
    filterListeners.delete(listener)
    window.removeEventListener("popstate", listener)
  }
}

type Undo = { message: string; snapshot: Todo[] }

export function TodoApp() {
  const {
    todos,
    addTodo,
    toggleTodo,
    deleteTodo,
    editTodo,
    clearCompleted,
    restoreTodos,
  } = useTodos()
  const [draft, setDraft] = useState("")
  // 서버는 URL을 알 수 없으므로 "전체"로 그리고, hydration 뒤 실제 값으로 바꾼다
  const filter = useSyncExternalStore(subscribeFilter, readFilter, () => "all")
  const [undo, setUndo] = useState<Undo | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const completedCount = todos.filter((todo) => todo.completed).length

  const visibleTodos = todos.filter((todo) =>
    filter === "all"
      ? true
      : filter === "active"
        ? !todo.completed
        : todo.completed
  )

  // 마우스를 쓰는 기기에서만 입력칸에 바로 포커스한다 (모바일은 키보드가 갑자기 뜨지 않게)
  useEffect(() => {
    if (window.matchMedia?.("(pointer: fine)").matches) {
      inputRef.current?.focus()
    }
  }, [])

  // 되돌리기 안내는 잠시 뒤 사라진다
  useEffect(() => {
    if (!undo) return
    const timer = window.setTimeout(() => setUndo(null), UNDO_MS)
    return () => window.clearTimeout(timer)
  }, [undo])

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // 한글 조합 중 Enter는 무시 (중복 추가 방지)
    if (e.key !== "Enter" || e.nativeEvent.isComposing) return
    const text = draft.trim()
    if (!text) return
    addTodo(text)
    setDraft("")
    // 지운 뒤에 목록이 바뀌면 이전 목록으로 되돌리면 안 되므로 안내를 닫는다
    setUndo(null)
    // 새 항목이 필터에 가려지지 않도록 전체 보기로 돌아간다
    writeFilter("all")
  }

  const handleDelete = (todo: Todo) => {
    setUndo({
      message: `“${todo.text}” 항목을 지웠습니다`,
      snapshot: todos,
    })
    deleteTodo(todo.id)
  }

  const handleClearCompleted = () => {
    setUndo({
      message: `완료한 일 ${completedCount}개를 지웠습니다`,
      snapshot: todos,
    })
    clearCompleted()
  }

  const handleUndo = () => {
    if (!undo) return
    restoreTodos(undo.snapshot)
    setUndo(null)
  }

  const canSave = useSyncExternalStore(
    subscribeNothing,
    () => "localStorage" in window,
    // 서버는 브라우저 기능을 알 수 없으므로 대부분의 경우인 "저장됨"으로 그린다.
    // hydration이 끝난 뒤 실제 브라우저 값으로 다시 그려 불일치 에러를 막는다
    () => true
  )

  return (
    <div className="flex flex-col gap-4">
      <p aria-live="polite" className="text-xs text-muted-foreground">
        {canSave
          ? "할 일은 이 브라우저에 저장됩니다"
          : "이 브라우저에서는 할 일이 저장되지 않습니다"}
      </p>
      <Input
        ref={inputRef}
        name="new-todo"
        autoComplete="off"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="예: 우유 사기…"
        aria-label="새 할 일"
        enterKeyHint="done"
      />
      <Tabs value={filter} onValueChange={(v) => writeFilter(v as Filter)}>
        <TabsList aria-label="필터">
          {FILTERS.map(({ value, label }) => (
            <TabsTrigger key={value} value={value}>
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      {visibleTodos.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted-foreground">
          {todos.length === 0
            ? "할 일이 없습니다"
            : "해당하는 할 일이 없습니다"}
        </p>
      ) : (
        <ul className="flex flex-col gap-1">
          {visibleTodos.map((todo) => (
            <TodoItem
              key={todo.id}
              todo={todo}
              onToggle={() => {
                setUndo(null)
                toggleTodo(todo.id)
              }}
              onDelete={() => handleDelete(todo)}
              onEdit={(text) => {
                setUndo(null)
                editTodo(todo.id, text)
              }}
            />
          ))}
        </ul>
      )}
      {/* 안내 문구 영역은 항상 두어야 화면 읽기 프로그램이 바뀐 내용을 읽어 준다 */}
      <div
        className={cn(
          "flex min-h-9 items-center justify-end gap-3",
          !undo && completedCount === 0 && "sr-only"
        )}
      >
        <p
          role="status"
          aria-live="polite"
          className="mr-auto min-w-0 truncate text-sm text-muted-foreground"
        >
          {undo?.message}
        </p>
        {undo ? (
          <Button variant="outline" size="sm" onClick={handleUndo}>
            되돌리기
          </Button>
        ) : (
          completedCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClearCompleted}
              className="text-muted-foreground hover:text-destructive"
            >
              완료한 일 지우기 ({completedCount})
            </Button>
          )
        )}
      </div>
    </div>
  )
}

function TodoItem({
  todo,
  onToggle,
  onDelete,
  onEdit,
}: {
  todo: Todo
  onToggle: () => void
  onDelete: () => void
  onEdit: (text: string) => void
}) {
  const [editing, setEditing] = useState(false)
  const [value, setValue] = useState(todo.text)
  // 편집 종료 후 언마운트 시 발생하는 blur가 다시 저장하지 않도록 막는다
  const editingRef = useRef(false)

  const startEdit = () => {
    setValue(todo.text)
    editingRef.current = true
    setEditing(true)
  }

  const finish = () => {
    editingRef.current = false
    setEditing(false)
  }

  const commit = () => {
    if (!editingRef.current) return
    const text = value.trim()
    // 빈 값이면 원래 텍스트 유지
    if (text && text !== todo.text) onEdit(text)
    finish()
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing) return
    if (e.key === "Enter") commit()
    if (e.key === "Escape") finish()
  }

  return (
    <li className="group flex min-h-11 items-center gap-3 rounded-lg px-2 hover:bg-muted/50">
      <Checkbox
        checked={todo.completed}
        onCheckedChange={onToggle}
        aria-label={`${todo.text} 완료`}
      />
      {editing ? (
        <Input
          name="edit-todo"
          autoComplete="off"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={commit}
          aria-label="할 일 수정"
          // 사용자가 직접 수정을 시작했을 때만 열리므로 바로 포커스한다
          autoFocus
          className="h-8 flex-1"
        />
      ) : (
        <span
          onDoubleClick={startEdit}
          className={cn(
            "min-w-0 flex-1 cursor-text py-2 text-sm break-all select-none",
            todo.completed && "text-muted-foreground line-through"
          )}
        >
          {todo.text}
        </span>
      )}
      {!editing && (
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={startEdit}
          aria-label={`${todo.text} 수정`}
          className="text-muted-foreground"
        >
          <PencilIcon aria-hidden="true" />
        </Button>
      )}
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={onDelete}
        aria-label={`${todo.text} 삭제`}
        className="text-muted-foreground hover:text-destructive"
      >
        <Trash2Icon aria-hidden="true" />
      </Button>
    </li>
  )
}
