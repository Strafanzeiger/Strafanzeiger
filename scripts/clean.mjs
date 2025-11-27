import { rimraf } from "rimraf"

const TARGETS = ["build", ".plasmo", ".parcel-cache"]

const clean = async () => {
  for (const target of TARGETS) {
    try {
      await rimraf(target)
      console.log(`Removed ${target}`)
    } catch (error) {
      if (error?.code === "ENOENT") {
        continue
      }
      if (error?.code === "EBUSY") {
        console.warn(
          `Skipping ${target}: resource busy (${error.message || error})`
        )
        continue
      }
      console.warn(`clean warning for ${target}: ${error?.message || error}`)
    }
  }
}

clean().catch((error) => {
  console.error("clean failed:", error)
  process.exitCode = 1
})
