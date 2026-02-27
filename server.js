require("dotenv").config();
const express = require("express");
const cors = require("cors");
const axios = require("axios");
const path = require("path");

const app = express();

app.use(cors());
app.use(express.json());

app.post("/chat", async (req, res) => {
  try {
    const messages = req.body.messages;

    const response = await axios.post(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        model: "llama-3.1-8b-instant",
        messages: [
          {
            role: "system",
            content:
              "You are a helpful and responsible relationship and life guidance assistant.",
          },
          ...messages,
        ],
        stream: true,
      }, 
      {
        headers: {
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
          "Content-Type": "application/json",
        },
        responseType: "stream",
      }
    );

   res.setHeader("Content-Type", "text/plain");
   res.setHeader("Transfer-Encoding", "chunked");


    response.data.on("data", (chunk) => {
      const lines = chunk.toString().split("\n");

      for (const line of lines) {
        if (line.startsWith("data: ")) {
          const jsonStr = line.replace("data: ", "").trim();
          if (jsonStr === "[DONE]") return;

          try {
            const parsed = JSON.parse(jsonStr);
            const content =
              parsed.choices?.[0]?.delta?.content;

            if (content) {
              res.write(content);
            }
          } catch (err) {}
        }
      }
    });

    response.data.on("end", () => {
      res.end();
    });
  } catch (error) {
    console.error(error.response?.data || error.message);
    res.status(500).end();
  }
});

// Serve frontend build
app.use(express.static(path.join(__dirname, "frontend", "dist")));

app.use((req, res) => {
  res.sendFile(path.join(__dirname, "frontend", "dist", "index.html"));
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});