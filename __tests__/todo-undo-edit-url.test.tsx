import { act, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import { TodoApp } from "@/components/todo-app"

const SEED = [
  { id: "1", text: "장보기", completed: true },
  { id: "2", text: "청소하기", completed: false },
  { id: "3", text: "운동하기", completed: true },
]

function setup() {
  const user = userEvent.setup()
  render(<TodoApp />)
  const itemTexts = () =>
    screen.queryAllByRole("listitem").map((li) => li.textContent)
  const stored = () =>
    JSON.parse(window.localStorage.getItem("todos") ?? "[]").map(
      (t: { id: string }) => t.id
    )
  return { user, itemTexts, stored }
}

beforeEach(() => {
  window.localStorage.setItem("todos", JSON.stringify(SEED))
})

describe("지운 뒤 되돌리기", () => {
  it("항목을 지우면 안내가 뜨고, 되돌리기를 누르면 원래 자리로 돌아온다", async () => {
    const { user, itemTexts, stored } = setup()

    await user.click(screen.getByRole("button", { name: "청소하기 삭제" }))
    expect(itemTexts()).toEqual(["장보기", "운동하기"])
    expect(screen.getByRole("status")).toHaveTextContent(
      "“청소하기” 항목을 지웠습니다"
    )

    await user.click(screen.getByRole("button", { name: "되돌리기" }))
    expect(itemTexts()).toEqual(["장보기", "청소하기", "운동하기"])
    expect(stored()).toEqual(["1", "2", "3"])
    expect(
      screen.queryByRole("button", { name: "되돌리기" })
    ).not.toBeInTheDocument()
  })

  it("완료한 일 지우기도 되돌릴 수 있다", async () => {
    const { user, itemTexts } = setup()

    await user.click(screen.getByRole("button", { name: /완료한 일 지우기/ }))
    expect(itemTexts()).toEqual(["청소하기"])
    expect(screen.getByRole("status")).toHaveTextContent(
      "완료한 일 2개를 지웠습니다"
    )

    await user.click(screen.getByRole("button", { name: "되돌리기" }))
    expect(itemTexts()).toEqual(["장보기", "청소하기", "운동하기"])
  })

  it("지운 뒤 다른 변경을 하면 되돌리기가 사라져 그 변경을 덮어쓰지 않는다", async () => {
    const { user, itemTexts } = setup()

    await user.click(screen.getByRole("button", { name: "청소하기 삭제" }))
    await user.type(
      screen.getByRole("textbox", { name: "새 할 일" }),
      "빨래하기{Enter}"
    )

    expect(
      screen.queryByRole("button", { name: "되돌리기" })
    ).not.toBeInTheDocument()
    expect(itemTexts()).toEqual(["빨래하기", "장보기", "운동하기"])
  })

  describe("시간이 지나면", () => {
    afterEach(() => {
      vi.useRealTimers()
    })

    it("되돌리기 안내가 저절로 사라진다", async () => {
      vi.useFakeTimers({ shouldAdvanceTime: true })
      const user = userEvent.setup({
        advanceTimers: vi.advanceTimersByTime,
      })
      render(<TodoApp />)

      await user.click(screen.getByRole("button", { name: "청소하기 삭제" }))
      expect(screen.getByRole("button", { name: "되돌리기" })).toBeVisible()

      act(() => {
        vi.advanceTimersByTime(6000)
      })
      expect(
        screen.queryByRole("button", { name: "되돌리기" })
      ).not.toBeInTheDocument()
    })
  })
})

describe("수정 버튼", () => {
  it("더블클릭 없이 수정 버튼으로 고칠 수 있다 (키보드로도 가능)", async () => {
    const { user, itemTexts } = setup()

    screen.getByRole("button", { name: "청소하기 수정" }).focus()
    await user.keyboard("{Enter}")
    const editInput = screen.getByRole("textbox", { name: "할 일 수정" })
    expect(editInput).toHaveFocus()

    await user.clear(editInput)
    await user.type(editInput, "방 청소{Enter}")
    expect(itemTexts()).toEqual(["장보기", "방 청소", "운동하기"])
  })
})

describe("필터와 URL", () => {
  it("필터를 고르면 URL의 ?filter= 가 바뀌고, '전체'면 빠진다", async () => {
    const { user } = setup()

    await user.click(screen.getByRole("tab", { name: "완료" }))
    expect(window.location.search).toBe("?filter=completed")

    await user.click(screen.getByRole("tab", { name: "전체" }))
    expect(window.location.search).toBe("")
  })

  it("URL에 ?filter=active 가 있으면 처음부터 진행중만 보인다", () => {
    window.history.replaceState(null, "", "/?filter=active")
    const { itemTexts } = setup()

    expect(screen.getByRole("tab", { name: "진행중" })).toHaveAttribute(
      "aria-selected",
      "true"
    )
    expect(itemTexts()).toEqual(["청소하기"])
  })

  it("알 수 없는 filter 값이면 전체를 보여 준다", () => {
    window.history.replaceState(null, "", "/?filter=weird")
    const { itemTexts } = setup()

    expect(itemTexts()).toEqual(["장보기", "청소하기", "운동하기"])
  })
})
