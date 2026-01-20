// ANSI color codes
const colors = {
  reset: "\x1b[0m",
  cyan: "\x1b[36m",
  green: "\x1b[32m",
  red: "\x1b[31m",
}

/**
 * Logs messages with file location and custom divider, with colors
 * @param divider string to separate messages
 * @param messages any messages to log
 */
export function logger(divider = " | ", ...messages: any[]) {
  // Capture stack trace
  const stack = new Error().stack

  // Extract the caller line (3rd line in stack trace)
  const callerLine = stack?.split("\n")[2]?.trim() || "unknown location"

  // Format location nicely
  const location = callerLine.replace(/^at\s+/g, "")

  // Join messages with divider, stringify objects
  const msg = messages
    .map((m) => (typeof m === "object" ? JSON.stringify(m, null, 2) : m))
    .join(divider)

  // Print colored log
  console.log(
    `${colors.cyan}[${location}]${colors.reset} ${colors.green}${msg}${colors.reset}`
  )
}
