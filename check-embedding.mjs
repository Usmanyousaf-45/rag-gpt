const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  throw new Error("GEMINI_API_KEY missing");
}

const response = await fetch(
  `https://generativelanguage.googleapis.com/v1beta/models/gemini-embedding-001:embedContent?key=${apiKey}`,
  {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      content: {
        parts: [
          {
            text: "Hello world",
          },
        ],
      },
    }),
  }
);

const data = await response.json();

if (!response.ok) {
  console.error(data);
  process.exit(1);
}

console.log(
  "Embedding dimension:",
  data.embedding.values.length
);