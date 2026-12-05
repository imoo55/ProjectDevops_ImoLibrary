import "./style.css";

// Normally, I would reuse the interface from the ImoLibrary backend,
// but this application is intended to work independently.
interface Book {
  key: string;
  title: string;
  author_name?: string[];
  first_publish_year?: number;
  cover_i?: number;
  edition_count?: number;
  isbn?: string[];
  language?: string[];
}
interface SearchResponse {
  docs: Book[];
  numFound: number;
}

const searchForm = document.querySelector<HTMLFormElement>("#searchForm")!;
const searchInput = document.querySelector<HTMLInputElement>("#searchInput")!;
const results = document.querySelector<HTMLElement>("#results")!;
const status = document.querySelector<HTMLElement>("#status")!;

searchForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const query = searchInput.value.trim();

  if (!query) return;

  results.innerHTML = "";
  status.textContent = "Searching for books...";

  try {
    //const url = `https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=20&fields=title,author_name,first_publish_year,cover_i,edition_count,isbn,language`;
    const url = `/api/books?q=${encodeURIComponent(query)}`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error("Something went wrong while fetching the books.");
    }

    const data: SearchResponse = await response.json();

    if (data.docs.length === 0) {
      status.textContent = "No books found.";
      return;
    }

    status.textContent = `${data.numFound} books found.`;

    data.docs.forEach((book) => {
      displayBook(book);
    });
  } catch (error) {
    status.textContent = "An error occurred while searching for books.";
    console.error(error);
  }
});

function displayBook(book: Book): void {
  const card = document.createElement("article");
  card.classList.add("book-card");

  const cover = document.createElement("img");
  cover.classList.add("book-cover");

  if (book.cover_i) {
    cover.src = `https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg`;
  } else {
    cover.src = "https://placehold.co/120x180?text=No+Cover";
  }

  cover.alt = `Cover of ${book.title}`;

  const title = document.createElement("h2");
  title.textContent = book.title;

  const author = document.createElement("p");
  author.textContent = `Author: ${book.author_name?.join(", ") ?? "Unknown"}`;

  const year = document.createElement("p");
  year.textContent = `First published: ${book.first_publish_year ?? "Unknown"}`;

  const editions = document.createElement("p");
  editions.textContent = `Editions: ${book.edition_count ?? "Unknown"}`;

  const isbn = document.createElement("p");
  isbn.textContent = `ISBN: ${book.isbn?.slice(0, 3).join(", ") ?? "Not available"}`;

  const language = document.createElement("p");
  language.textContent = `Language: ${book.language?.join(", ") ?? "Unknown"}`;

  card.append(cover, title, author, year, editions, isbn, language);

  results.appendChild(card);
}
