import "@testing-library/jest-dom/vitest"
import { cleanup } from "@testing-library/react"
import { afterEach } from "vitest"

afterEach(() => {
  cleanup()
  window.localStorage.clear()
  // 필터가 URL(?filter=)에 남아 다음 테스트로 넘어가지 않게 한다
  window.history.replaceState(null, "", "/")
})
