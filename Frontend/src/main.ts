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

    const status: HTMLSelectElement = document.createElement("select");
    const tbrOption: HTMLOptionElement = document.createElement("option");
    const readOption: HTMLOptionElement = document.createElement("option");

    const ownedLabel: HTMLLabelElement = document.createElement("label");
    const ownedCheckbox: HTMLInputElement = document.createElement("input");

    const deleteButton: HTMLButtonElement = document.createElement("button");

    card.classList.add("book-card");

    title.innerText = book.title;
    author.innerText = book.author;
    language.innerText = book.language;

    tbrOption.value = "tbr";
    tbrOption.innerText = "To Be Read";

    readOption.value = "read";
    readOption.innerText = "Have Read";

    status.appendChild(tbrOption);
    status.appendChild(readOption);
    status.value = book.status;

    ownedCheckbox.type = "checkbox";
    ownedCheckbox.checked = book.isOwned;

    ownedLabel.appendChild(ownedCheckbox);
    ownedLabel.append(" Own this book");

    deleteButton.innerText = "Delete";

    card.appendChild(title);
    card.appendChild(author);
    card.appendChild(language);
    card.appendChild(status);
    card.appendChild(ownedLabel);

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

    // Owned aanpassen
    ownedCheckbox.onchange = async () => {
      book.isOwned = ownedCheckbox.checked;

      await updateBook(book);
      await getBooks();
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
    bookForm.reset();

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

// Boek opslaan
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

  const response = await fetch(API_URL + "/book", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(book),
  });

  if (!response.ok) {
    alert("Could not add book.");
    return;
  }

  bookDialog.close();
  bookForm.reset();
  await getBooks();
};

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
};
