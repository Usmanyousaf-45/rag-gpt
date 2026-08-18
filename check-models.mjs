const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  console.error("GEMINI_API_KEY is missing");
  process.exit(1);
}

const response = await fetch(
  `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`
);

const data = await response.json();

if (!response.ok) {
  console.error(data);
  process.exit(1);
}

for (const model of data.models ?? []) {
  const methods = model.supportedGenerationMethods ?? [];

  if (
    methods.includes("embedContent") ||
    model.name.toLowerCase().includes("embedding")
  ) {
    console.log(model.name, methods);
  }
}