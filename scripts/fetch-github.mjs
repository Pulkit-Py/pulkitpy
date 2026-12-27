// Refreshes src/data/github.json at build time. If GitHub is unreachable or
// rate-limits us, the committed copy stays in place and the build carries on.
import { readFile, writeFile } from "node:fs/promises"

const LOGIN = "Pulkit-Py"
const FILE = new URL("../src/data/github.json", import.meta.url)
const token = process.env.GITHUB_TOKEN

const query = `query($login:String!){user(login:$login){
  followers{totalCount}
  repositories(first:100,privacy:PUBLIC,ownerAffiliations:OWNER,isFork:false,orderBy:{field:PUSHED_AT,direction:DESC}){
    nodes{name description url stargazerCount forkCount pushedAt createdAt primaryLanguage{name}}}
  contributionsCollection{restrictedContributionsCount
    contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}}}`

try {
  if (!token) throw new Error("GITHUB_TOKEN is not set")
  const response = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json", "user-agent": "portfolio-build" },
    body: JSON.stringify({ query, variables: { login: LOGIN } }),
    signal: AbortSignal.timeout(20_000),
  })
  if (!response.ok) throw new Error(`GitHub answered ${response.status}`)
  const { data, errors } = await response.json()
  if (errors?.length || !data?.user) throw new Error(errors?.[0]?.message ?? "no user in the reply")

  const { user } = data
  const calendar = user.contributionsCollection.contributionCalendar
  const repos = user.repositories.nodes.map((repo) => ({
    name: repo.name, description: repo.description, url: repo.url,
    stars: repo.stargazerCount, forks: repo.forkCount,
    language: repo.primaryLanguage?.name ?? null,
    created: repo.createdAt.slice(0, 10), pushed: repo.pushedAt.slice(0, 10),
  }))
  if (!repos.length || !calendar.weeks.length) throw new Error("the reply was empty")

  const result = {
    fetched: new Date().toISOString().slice(0, 10),
    followers: user.followers.totalCount,
    contributions: calendar.totalContributions,
    privateContributions: user.contributionsCollection.restrictedContributionsCount,
    weeks: calendar.weeks.map(({ contributionDays: days }) => ({
      start: days[0].date, count: days.reduce((sum, day) => sum + day.contributionCount, 0),
    })),
    repos,
  }
  await writeFile(FILE, JSON.stringify(result, null, 1) + "\n")
  console.log(`GitHub data refreshed: ${repos.length} repositories, ${result.contributions} contributions`)
} catch (error) {
  const saved = JSON.parse(await readFile(FILE, "utf8"))
  console.warn(`GitHub data not refreshed (${error.message}). Using the copy from ${saved.fetched}.`)
}
