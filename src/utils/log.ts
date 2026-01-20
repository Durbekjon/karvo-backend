export function logger(message) {
  const err = new Error()
  const stack = err.stack?.split("\n")
  const caller = stack?.[2] || "" // line 2: immediate caller
  const match = caller.match(/\((.*):(\d+):(\d+)\)/)

  const location = match
    ? `${match[1].split("/src/")[1] || match[1]}:${match[2]}:${match[3]}`
    : "unknown location"

  console.log(location)
  console.log(message)
}
