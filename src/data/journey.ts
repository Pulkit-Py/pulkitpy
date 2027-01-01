// The years on the Journey page, also shown in short on the home page.
export const stops: { year: string; title: string; text: string; streams: string[]; link?: string[] }[] = [
  { year: "2017", title: "The first paid program", text: "Someone paid me for a chatbot. It was small, and it proved that software could be work.", streams: ["Python"] },
  { year: "2020", title: "Build in public", text: "A voice assistant, a number plate reader, a phone that controls a laptop. I built them in Python and explained them on YouTube. The same year brought the first client, in digital marketing.", streams: ["Voice", "Computer vision", "Clients"], link: ["See the early projects", "/experiments/"] },
  { year: "2021", title: "Learning the fundamentals", text: "Two Microsoft certifications, Security Fundamentals in March and Azure AI Fundamentals in December. In between, a multiplayer game and a script that watched for vaccine slots.", streams: ["Security", "Cloud"] },
  { year: "2022", title: "On a stage", text: "First runner-up at Technomax 2022, at RIT Roorkee.", streams: [] },
  { year: "2023", title: "From projects to a product", text: "Work starts on Py School. It is the first thing we build for many customers at once. I also present five prototypes at Smart India Hackathon.", streams: ["Education"], link: ["Read about Py School", "/work/py-school/"] },
  { year: "2024", title: "A company on paper", text: "Py Digital Solution is registered, seven years after that first program.", streams: ["Py Digital Solution"] },
  { year: "2025", title: "Giving some of it away", text: "postman2openapi and geopointdb are published for anyone to use.", streams: ["Open source"], link: ["See the open source work", "/open-source/"] },
  { year: "2026", title: "Everything joins", text: "Our own products launch: QMessage and GatiQ Rewards at GatiQ, and Py Connects, built by both companies together. pyforgeai and universal-cicd join the open source packages.", streams: ["GatiQ", "AI agents", "WhatsApp"], link: ["See the products", "/products/"] },
]
