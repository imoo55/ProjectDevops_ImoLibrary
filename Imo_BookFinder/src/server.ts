//dit is alleen om een user agent te hebben want ik gebruik de open library api en die vragen om mijn app te registeren en een user agent te gebruiken

import express from "express";

const app = express();
const port = 3000;

app.get("/api/books", async (req, res) => {
  try {
    const query = req.query.q;

    const response = await fetch(
      `https://openlibrary.org/search.json?q=${encodeURIComponent(String(query))}&limit=20&fields=title,author_name,first_publish_year,cover_i,edition_count,isbn,language`,
      {
        headers: {
          "User-Agent": "BookFinder/1.0 (imo959@outlook.be)",
        },
      },
    );

    const data = await response.json();
    res.json(data);
  } catch {
    res.status(500).json({ error: "Could not fetch books." });
  }
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
