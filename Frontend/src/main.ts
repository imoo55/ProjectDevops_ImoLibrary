import "./style.css";
import type { Book } from "../../Backend/types.ts";

const API_URL: string = "http://localhost:3000";

// HTML-elementen
const tbrBooks: HTMLElement = document.querySelector("#tbrBooks")!;
const readBooks: HTMLElement = document.querySelector("#readBooks")!;
const ownedBooks: HTMLElement = document.querySelector("#ownedBooks")!;

const bookDialog: HTMLDialogElement = document.querySelector("#bookDialog")!;
const bookForm: HTMLFormElement = document.querySelector("#bookForm")!;
const statusInput: HTMLSelectElement = document.querySelector("#status")!;
const isOwnedInput: HTMLInputElement = document.querySelector("#isOwned")!;
const ratingFields: HTMLElement = document.querySelector("#ratingFields")!;

const dialogTitle: HTMLElement = document.querySelector("#bookDialogTitle")!;
const saveBookButton: HTMLButtonElement =
  document.querySelector("#saveBookButton")!;

let editingBookId: number | null = null;

// Boeken ophalen en tonen
await getBooks();

async function getBooks(): Promise<void> {
  const tbr: Book[] = await getResults("/books/tbr");
  const read: Book[] = await getResults("/books/read");
  const owned: Book[] = await getResults("/books/owned");

  displayBooks(tbr, tbrBooks);
  displayBooks(read, readBooks);
  displayBooks(owned, ownedBooks);
}

async function getResults(route: string): Promise<Book[]> {
  const response = await fetch(API_URL + route);

  if (!response.ok) {
    throw new Error(
      "Sorry!! Seems that the book got lost in the library maze...",
    );
  }

  return await response.json();
}

// Boeken weergeven
function displayBooks(books: Book[], container: HTMLElement): void {
  container.innerHTML = "";

  for (const book of books) {
    const card: HTMLElement = document.createElement("article");
    const title: HTMLElement = document.createElement("h3");
    const author: HTMLElement = document.createElement("p");
    const language: HTMLElement = document.createElement("p");
    const img: HTMLImageElement = document.createElement("img");

    const status: HTMLSelectElement = document.createElement("select");
    const tbrOption: HTMLOptionElement = document.createElement("option");
    const readOption: HTMLOptionElement = document.createElement("option");

    const editButton: HTMLButtonElement = document.createElement("button");
    const deleteButton: HTMLButtonElement = document.createElement("button");
    editButton.type = "button";
    deleteButton.type = "button";

    card.classList.add("book-card");

    title.innerText = book.title;
    author.innerText = book.author;
    language.innerText = book.language;

    if (book.coverImageUrl) {
      img.src = book.coverImageUrl;
      img.alt = book.title;
      img.classList.add("book-cover");
      card.appendChild(img);
    }

    tbrOption.value = "tbr";
    tbrOption.innerText = "To Be Read";

    readOption.value = "read";
    readOption.innerText = "Have Read";

    status.appendChild(tbrOption);
    status.appendChild(readOption);
    status.value = book.status;

    editButton.innerText = "Edit";
    deleteButton.innerText = "Delete";

    const ownedText: HTMLElement = document.createElement("p");
    ownedText.innerText = book.isOwned ? "Owned" : "Not owned";

    card.appendChild(title);
    card.appendChild(author);
    card.appendChild(language);
    card.appendChild(ownedText);
    card.appendChild(status);

    if (book.status === "read") {
      const rating: HTMLElement = document.createElement("p");
      const review: HTMLElement = document.createElement("p");

      rating.innerText = book.rating
        ? `Rating: ${book.rating}/5`
        : "No rating yet";

      review.innerText = book.review ?? "";

      card.appendChild(rating);
      card.appendChild(review);
    }

    card.appendChild(editButton);
    card.appendChild(deleteButton);

    container.appendChild(card);

    // Status aanpassen
    status.onchange = async () => {
      book.status = status.value as "tbr" | "read";

      if (book.status === "tbr") {
        book.rating = undefined;
        book.review = undefined;
      }

      await updateBook(book);
      await getBooks();
    };

    // Boek bewerken
    editButton.onclick = () => {
      editingBookId = book.id;

      dialogTitle.innerText = "Edit book";
      saveBookButton.innerText = "Save changes";

      (document.querySelector("#title") as HTMLInputElement).value = book.title;

      (document.querySelector("#author") as HTMLInputElement).value =
        book.author;

      (document.querySelector("#isbn") as HTMLInputElement).value =
        book.isbn ?? "";

      (document.querySelector("#language") as HTMLInputElement).value =
        book.language;

      (document.querySelector("#description") as HTMLTextAreaElement).value =
        book.description ?? "";

      (document.querySelector("#coverImageUrl") as HTMLInputElement).value =
        book.coverImageUrl ?? "";

      statusInput.value = book.status;
      isOwnedInput.checked = book.isOwned;

      (document.querySelector("#rating") as HTMLInputElement).value =
        book.rating?.toString() ?? "";

      (document.querySelector("#review") as HTMLTextAreaElement).value =
        book.review ?? "";

      ratingFields.hidden = book.status !== "read";

      bookDialog.showModal();
    };

    // Boek verwijderen
    deleteButton.onclick = async () => {
      await deleteBook(book.id);
      await getBooks();
    };
  }
}

// Boek toevoegen
const addButtons: NodeListOf<HTMLButtonElement> =
  document.querySelectorAll(".addButton");

for (const button of addButtons) {
  button.onclick = () => {
    editingBookId = null;

    bookForm.reset();

    dialogTitle.innerText = "Add a book";
    saveBookButton.innerText = "Add book";

    statusInput.value = button.dataset.status ?? "tbr";
    isOwnedInput.checked = button.dataset.owned === "true";

    ratingFields.hidden = statusInput.value !== "read";

    bookDialog.showModal();
  };
}

// Ratingvelden tonen wanneer status Have Read is
statusInput.onchange = () => {
  ratingFields.hidden = statusInput.value !== "read";
};

// Boek opslaan of aanpassen

bookForm.onsubmit = async (event: SubmitEvent) => {
  event.preventDefault();

  console.log("Form submitted");
  console.log("Editing book ID:", editingBookId);

  const book: Omit<Book, "id"> = {
    title: (document.querySelector("#title") as HTMLInputElement).value,
    author: (document.querySelector("#author") as HTMLInputElement).value,
    isbn:
      (document.querySelector("#isbn") as HTMLInputElement).value || undefined,
    language: (document.querySelector("#language") as HTMLInputElement).value,
    description:
      (document.querySelector("#description") as HTMLTextAreaElement).value ||
      undefined,
    coverImageUrl:
      (document.querySelector("#coverImageUrl") as HTMLInputElement).value ||
      undefined,
    status: statusInput.value as "tbr" | "read",
    isOwned: isOwnedInput.checked,
    rating:
      statusInput.value === "read"
        ? Number(
            (document.querySelector("#rating") as HTMLInputElement).value,
          ) || undefined
        : undefined,
    review:
      statusInput.value === "read"
        ? (document.querySelector("#review") as HTMLTextAreaElement).value ||
          undefined
        : undefined,
  };

  try {
    let response: Response;

    if (editingBookId !== null) {
      console.log("Sending PUT request...");

      response = await fetch(`${API_URL}/book/${editingBookId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(book),
      });
    } else {
      console.log("Sending POST request...");

      response = await fetch(`${API_URL}/book`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(book),
      });
    }

    console.log("Response status:", response.status);

    if (!response.ok) {
      throw new Error(await response.text());
    }

    bookDialog.close();
    bookForm.reset();

    editingBookId = null;
    dialogTitle.innerText = "Add a book";
    saveBookButton.innerText = "Add book";

    await getBooks();
  } catch (error) {
    console.error("Error saving book:", error);
    alert("Could not save book. Check the console for details.");
  }
};

/*
bookForm.onsubmit = async (event: SubmitEvent) => {
  event.preventDefault();

  const book: Omit<Book, "id"> = {
    title: (document.querySelector("#title") as HTMLInputElement).value,
    author: (document.querySelector("#author") as HTMLInputElement).value,
    isbn:
      (document.querySelector("#isbn") as HTMLInputElement).value || undefined,
    language: (document.querySelector("#language") as HTMLInputElement).value,
    description:
      (document.querySelector("#description") as HTMLTextAreaElement).value ||
      undefined,
    coverImageUrl:
      (document.querySelector("#coverImageUrl") as HTMLInputElement).value ||
      undefined,
    status: statusInput.value as "tbr" | "read",
    isOwned: isOwnedInput.checked,
    rating:
      statusInput.value === "read"
        ? Number(
            (document.querySelector("#rating") as HTMLInputElement).value,
          ) || undefined
        : undefined,
    review:
      statusInput.value === "read"
        ? (document.querySelector("#review") as HTMLTextAreaElement).value ||
          undefined
        : undefined,
  };

  let response: Response;

  if (editingBookId !== null) {
    response = await fetch(`${API_URL}/book/${editingBookId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ ...book, id: editingBookId }),
    });
  } else {
    response = await fetch(API_URL + "/book", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(book),
    });
  }

  if (!response.ok) {
    alert("Could not save book.");
    return;
  }

  bookDialog.close();
  bookForm.reset();

  editingBookId = null;
  dialogTitle.innerText = "Add a book";
  saveBookButton.innerText = "Add book";

  await getBooks();
};

*/
// Boek aanpassen
async function updateBook(book: Book): Promise<void> {
  const response = await fetch(`${API_URL}/book/${book.id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(book),
  });

  if (!response.ok) {
    alert("Could not update book.");
  }
}

// Boek verwijderen
async function deleteBook(id: number): Promise<void> {
  const response = await fetch(`${API_URL}/book/${id}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    alert("Could not delete book.");
  }
}

// Formulier sluiten
const cancelButton: HTMLButtonElement =
  document.querySelector("#cancelButton")!;

cancelButton.onclick = () => {
  bookDialog.close();
  editingBookId = null;
  bookForm.reset();

  dialogTitle.innerText = "Add a book";
  saveBookButton.innerText = "Add book";
};
