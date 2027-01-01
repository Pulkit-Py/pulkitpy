// Every animated system on the site is described here and drawn by FlowDiagram.astro.
// "at" is [column, row]. On phones the grid is turned on its side.
export interface Node { id: string; at: [number, number]; label: string; sub?: string; kind?: "store" | "stop" }
export interface Step { to: string; from?: string; text: string; end?: "ok" | "stop" }
export interface Diagram {
  cols: number; rows: number; alt: string; nodes: Node[]; edges: [string, string][]
  scenarios: { name: string; steps: Step[] }[]
  about?: Record<string, string> // nodes a visitor can choose, and what each one does
}

export const diagrams: Record<string, Diagram> = {
  suite: {
    cols: 4, rows: 4,
    alt: "A browser talks to a single gateway. Behind it, sign-in, mail, chat and files are separate services, and each keeps its own data.",
    nodes: [
      { id: "app", at: [0, 1.5], label: "Browser or app" },
      { id: "gate", at: [1, 1.5], label: "Gateway", sub: "the only public door" },
      { id: "auth", at: [2, 0], label: "Sign-in" }, { id: "mail", at: [2, 1], label: "Mail" },
      { id: "chat", at: [2, 2], label: "Chat" }, { id: "drive", at: [2, 3], label: "Files" },
      { id: "dauth", at: [3, 0], label: "Accounts", kind: "store" }, { id: "dmail", at: [3, 1], label: "Mailboxes", kind: "store" },
      { id: "dchat", at: [3, 2], label: "Messages", kind: "store" }, { id: "ddrive", at: [3, 3], label: "Documents", kind: "store" },
    ],
    edges: [["app", "gate"], ["gate", "auth"], ["gate", "mail"], ["gate", "chat"], ["gate", "drive"], ["auth", "dauth"], ["mail", "dmail"], ["chat", "dchat"], ["drive", "ddrive"]],
    scenarios: [
      { name: "Send a chat message", steps: [
        { to: "app", text: "Someone presses send. The app has one address to talk to and doesn't know which service will answer." },
        { from: "app", to: "gate", text: "The gateway reads the path and picks the chat service." },
        { from: "gate", to: "chat", text: "Chat checks the signed pass itself. It doesn't trust a request just because it came from inside." },
        { from: "chat", to: "dchat", text: "The message is saved in chat's own database. No other service can read it.", end: "ok" },
      ] },
      { name: "Open a file", steps: [
        { to: "app", text: "The same browser session opens a document." },
        { from: "app", to: "gate", text: "Same door, different path." },
        { from: "gate", to: "drive", text: "Files checks the pass, then checks who the document is shared with." },
        { from: "drive", to: "ddrive", text: "The file comes back. If chat were down at this moment, nothing here would notice.", end: "ok" },
      ] },
      { name: "Use an expired pass", steps: [
        { to: "app", text: "A tab was left open and its pass has run out. Passes last 15 minutes." },
        { from: "app", to: "gate", text: "The request reaches the gateway as usual." },
        { from: "gate", to: "mail", text: "Mail checks the pass, sees it has expired and refuses. No data is read.", end: "stop" },
      ] },
    ],
  },
  // The whole of Py Connects, for the home page. The day it follows is the one told on pyconnects.com.
  workplace: {
    cols: 3, rows: 5,
    alt: "A browser talks to a single gateway. Around it are sign-in and nine products: Mail, Calendar, Chat, Meet, Docs, Drive, Sheets, Slides and Sign. Each is a separate service.",
    nodes: [
      { id: "app", at: [1, 0], label: "Browser" }, { id: "gate", at: [1, 2], label: "Gateway", sub: "the only public door" },
      ...["Mail", "Calendar", "Chat", "Meet", "Sign-in"].map((label, i): Node => ({ id: label.toLowerCase(), at: [0, i], label })),
      ...["Docs", "Drive", "Sheets", "Slides", "Sign"].map((label, i): Node => ({ id: label.toLowerCase(), at: [2, i], label })),
    ],
    edges: [["app", "gate"], ...["mail", "calendar", "chat", "meet", "sign-in", "docs", "drive", "sheets", "slides", "sign"].map((id): [string, string] => ["gate", id])],
    about: {
      mail: "Business email on your own domain, with rules, labels and signatures.", calendar: "Shared calendars that sit next to your mail.",
      chat: "Channels, direct messages and file sharing.", meet: "Video meetings with guests.", "sign-in": "Two-step sign-in, once for every product.",
      docs: "Write and share documents in the browser.", drive: "Files for the whole team, with sharing you control.", sheets: "Spreadsheets in the browser.",
      slides: "Presentations in the browser.", sign: "Send a document and collect signatures.",
    },
    scenarios: [
      { name: "A client asks to meet", steps: [
        { to: "app", text: "One sign-in opens every product." },
        { from: "app", to: "gate", text: "Every request goes through one gateway, which passes it to the right product." },
        { from: "gate", to: "mail", text: "Mail: the invite lands in your inbox." },
        { from: "gate", to: "calendar", text: "Calendar: you add it straight from the invite." },
        { from: "gate", to: "chat", text: "Chat: you post it in the team channel and mention who needs to be there." },
        { from: "gate", to: "docs", text: "Docs: you write the agenda and share it with the people coming.", end: "ok" },
      ] },
      { name: "Open a file", steps: [
        { to: "app", text: "The same browser session opens a file." },
        { from: "app", to: "gate", text: "Same door, different path." },
        { from: "gate", to: "drive", text: "Drive checks the pass, then who the file is shared with. If Chat were down at this moment, nothing here would notice.", end: "ok" },
      ] },
      { name: "Use an expired pass", steps: [
        { to: "app", text: "A tab was left open and its pass has run out. Passes last 15 minutes." },
        { from: "app", to: "gate", text: "The request reaches the gateway as usual." },
        { from: "gate", to: "mail", text: "Mail checks the pass, sees it has expired and refuses. No data is read.", end: "stop" },
      ] },
    ],
  },
  deploy: {
    cols: 5, rows: 3,
    alt: "GitHub calls the receiver. Genuine calls are written to a queue on disk, deployed one at a time, and then made live or rolled back.",
    nodes: [
      { id: "git", at: [0, 1], label: "GitHub", sub: "a push" }, { id: "recv", at: [1, 1], label: "Receiver", sub: "checks the signature" },
      { id: "no", at: [2, 0], label: "Refused", kind: "stop" }, { id: "queue", at: [2, 1], label: "Queue", sub: "saved to disk", kind: "store" },
      { id: "build", at: [3, 1], label: "Build", sub: "in a new folder" }, { id: "live", at: [4, 0], label: "New release live" }, { id: "back", at: [4, 2], label: "Previous release" },
    ],
    edges: [["git", "recv"], ["recv", "no"], ["recv", "queue"], ["queue", "build"], ["build", "live"], ["build", "back"]],
    scenarios: [
      { name: "A normal push", steps: [
        { to: "git", text: "You push to the branch you deploy from." },
        { from: "git", to: "recv", text: "GitHub calls the receiver. The signature is checked over the raw body." },
        { from: "recv", to: "queue", text: "The job is on disk before GitHub hears \"accepted\"." },
        { from: "queue", to: "build", text: "The commit is built in its own folder. The live app keeps running." },
        { from: "build", to: "live", text: "One link moves to the new folder, and the app restarts.", end: "ok" },
      ] },
      { name: "A forged call", steps: [
        { to: "git", text: "Someone finds the address and sends a fake push." },
        { from: "git", to: "recv", text: "The signature doesn't match the secret." },
        { from: "recv", to: "no", text: "It is refused. Nothing from the request ever reaches a shell.", end: "stop" },
      ] },
      { name: "A release that won't start", steps: [
        { to: "queue", text: "A job is waiting its turn." },
        { from: "queue", to: "build", text: "It builds without errors, so the link is moved and the app restarts." },
        { from: "build", to: "back", text: "The health check fails. The link moves back and the previous release is restarted.", end: "stop" },
      ] },
    ],
  },
  agent: {
    cols: 4, rows: 3,
    alt: "Input and memory go to a language model. The model answers, or asks for a tool and is called again with the result.",
    nodes: [
      { id: "in", at: [0, 0], label: "Your request" }, { id: "mem", at: [0, 2], label: "Memory", kind: "store" },
      { id: "model", at: [1.5, 1], label: "Model", sub: "any of six providers" }, { id: "tool", at: [1.5, 2], label: "Tool", sub: "your Python function" },
      { id: "engine", at: [2.6, 1], label: "Engine", sub: "decides when to stop" }, { id: "out", at: [3, 0], label: "Answer" },
    ],
    edges: [["in", "model"], ["mem", "model"], ["model", "tool"], ["tool", "model"], ["model", "engine"], ["engine", "out"]],
    scenarios: [
      { name: "Answer with a tool", steps: [
        { to: "in", text: "A request arrives." },
        { from: "in", to: "model", text: "The prompt is built from the request and what the agent remembers." },
        { from: "model", to: "tool", text: "The model asks for a tool instead of answering." },
        { from: "tool", to: "model", text: "The result goes back, and the model is asked again." },
        { from: "model", to: "engine", text: "The engine checks the answer. Empty, repeated or marked final means stop." },
        { from: "engine", to: "out", text: "The answer is returned. A step limit guarantees this always happens.", end: "ok" },
      ] },
    ],
  },
  campaign: {
    cols: 4, rows: 3,
    alt: "A campaign picks an audience, removes people who opted out, sends through WhatsApp, and routes replies to a chatbot or a person.",
    nodes: [
      { id: "aud", at: [0, 1], label: "Audience", sub: "tag, list or CSV" }, { id: "skip", at: [1, 0], label: "Left out", kind: "stop" },
      { id: "send", at: [1, 1], label: "Campaign", sub: "approved template" }, { id: "wa", at: [2, 1], label: "WhatsApp" },
      { id: "bot", at: [3, 0], label: "Chatbot" }, { id: "team", at: [3, 2], label: "Team inbox" }, { id: "again", at: [2, 2], label: "Follow-up" },
    ],
    edges: [["aud", "skip"], ["aud", "send"], ["send", "wa"], ["wa", "bot"], ["bot", "team"], ["wa", "again"]],
    scenarios: [
      { name: "A customer replies", steps: [
        { to: "aud", text: "The campaign starts from a tag, a list or an uploaded file." },
        { from: "aud", to: "send", text: "Each person's name and offer are filled into an approved template." },
        { from: "send", to: "wa", text: "Messages go out, and sent, delivered and read counts update as they arrive." },
        { from: "wa", to: "bot", text: "The customer taps a button. The chatbot answers." },
        { from: "bot", to: "team", text: "It meets a question it can't handle and passes the chat to a person.", end: "ok" },
      ] },
      { name: "Someone opted out", steps: [
        { to: "aud", text: "A customer once replied STOP." },
        { from: "aud", to: "skip", text: "They are left out of every campaign, including ones made from an uploaded list.", end: "stop" },
      ] },
      { name: "Nobody replied", steps: [
        { to: "wa", text: "The message was delivered but not read, or read and not answered." },
        { from: "wa", to: "again", text: "Those people become the audience of a follow-up.", end: "ok" },
      ] },
    ],
  },
  school: {
    cols: 4, rows: 3,
    alt: "Every request passes the same checks: is it valid, who is asking, and what is their role. Only then does it reach the school's records.",
    nodes: [
      { id: "teacher", at: [0, 0], label: "Teacher" }, { id: "parent", at: [0, 2], label: "Parent" },
      { id: "check", at: [1, 1], label: "Sign-in check" }, { id: "role", at: [2, 1], label: "Role check" },
      { id: "rec", at: [3, 0], label: "Records", kind: "store" }, { id: "no", at: [3, 2], label: "Refused", kind: "stop" },
    ],
    edges: [["teacher", "check"], ["parent", "check"], ["check", "role"], ["role", "rec"], ["role", "no"]],
    scenarios: [
      { name: "A teacher marks attendance", steps: [
        { to: "teacher", text: "A teacher marks today's class." },
        { from: "teacher", to: "check", text: "The request is validated and the sign-in token is verified." },
        { from: "check", to: "role", text: "The teacher role may write attendance." },
        { from: "role", to: "rec", text: "It is saved to the student's record.", end: "ok" },
      ] },
      { name: "A parent tries the same", steps: [
        { to: "parent", text: "A parent account sends the same request." },
        { from: "parent", to: "check", text: "The sign-in is genuine." },
        { from: "check", to: "role", text: "The role is parent, which can only look at its own child." },
        { from: "role", to: "no", text: "Refused by the server, whatever the screen showed.", end: "stop" },
      ] },
    ],
  },
  rewards: {
    cols: 4, rows: 3,
    alt: "A carpenter scans a code. The claim is checked before any points are added, and used codes are refused.",
    nodes: [
      { id: "scan", at: [0, 1], label: "Karigar scans", sub: "or types the code" }, { id: "check", at: [1, 1], label: "Claim check" },
      { id: "no", at: [2, 0], label: "Refused", kind: "stop" }, { id: "led", at: [2, 1], label: "Points record", kind: "store" },
      { id: "bal", at: [3, 1], label: "Balance" }, { id: "brand", at: [3, 2], label: "Brand's view" },
    ],
    edges: [["scan", "check"], ["check", "no"], ["check", "led"], ["led", "bal"], ["led", "brand"]],
    scenarios: [
      { name: "A first scan", steps: [
        { to: "scan", text: "A carpenter opens a pack and scans its code." },
        { from: "scan", to: "check", text: "The code is looked up: is it real, and has anyone used it?" },
        { from: "check", to: "led", text: "The points are written to a permanent record." },
        { from: "led", to: "bal", text: "The new balance shows straight away." },
        { from: "led", to: "brand", text: "The brand sees which product reached which hands.", end: "ok" },
      ] },
      { name: "The same code again", steps: [
        { to: "scan", text: "Someone photographs the code and scans it later." },
        { from: "scan", to: "check", text: "The code already has a claim on record." },
        { from: "check", to: "no", text: "Refused, and no points move.", end: "stop" },
      ] },
    ],
  },
  servers: {
    cols: 4, rows: 3,
    alt: "A workflow runs commands on several servers in order. Each job has one route for success and another for failure.",
    nodes: [
      { id: "panel", at: [0, 1], label: "Control panel" }, { id: "a", at: [1, 1], label: "Server A", sub: "back up" },
      { id: "b", at: [2, 0], label: "Server B", sub: "update" }, { id: "c", at: [3, 0], label: "Server C", sub: "check health" },
      { id: "alert", at: [2, 2], label: "Stop and report", kind: "stop" },
    ],
    edges: [["panel", "a"], ["a", "b"], ["b", "c"], ["a", "alert"], ["b", "alert"]],
    scenarios: [
      { name: "Everything works", steps: [
        { to: "panel", text: "The run starts on schedule. A run that misses its minute is marked missed, never started late." },
        { from: "panel", to: "a", text: "Server A runs its backup over SSH." },
        { from: "a", to: "b", text: "Success opens the next job, on a different machine." },
        { from: "b", to: "c", text: "The last job reads the health of the system and changes nothing.", end: "ok" },
      ] },
      { name: "The update fails", steps: [
        { to: "a", text: "The backup finished." },
        { from: "a", to: "b", text: "The update starts, and exits with an error." },
        { from: "b", to: "alert", text: "The failure route is followed. A lost connection counts as unknown, not as failed.", end: "stop" },
      ] },
    ],
  },
}
