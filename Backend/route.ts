import express, { Router } from "express";
import type {
  Express,
  Request as ExpressRequest,
  Response as ExpressResponse,
} from "express";
import type { Book } from "./types.ts";

import {
  getAllBooks,
  getBookById,
  getTbrBooks,
  getReadBooks,
  getOwnedBooks,
  addBook,
  updateBook,
  deleteBook,
} from "./queries.ts";

export const router: Router = express.Router();

// Get all books
router
  .route("/books")
  .get(async (req: ExpressRequest, res: ExpressResponse) => {
    const books: Book[] = await getAllBooks();
    res.status(200).json(books);
  });

// Get TBR books
router
  .route("/books/tbr")
  .get(async (req: ExpressRequest, res: ExpressResponse) => {
    const books: Book[] = await getTbrBooks();
    res.status(200).json(books);
  });

// Get read books
router
  .route("/books/read")
  .get(async (req: ExpressRequest, res: ExpressResponse) => {
    const books: Book[] = await getReadBooks();
    res.status(200).json(books);
  });

// Get owned books
router
  .route("/books/owned")
  .get(async (req: ExpressRequest, res: ExpressResponse) => {
    const books: Book[] = await getOwnedBooks();
    res.status(200).json(books);
  });

// Get a specific book
router
  .route("/book/:id")
  .get(async (req: ExpressRequest, res: ExpressResponse) => {
    const id: number = Number(req.params.id);
    const book = await getBookById(id);

    if (!book) {
      res.status(404).send("Book not found!");
      return;
    }

    res.status(200).json(book);
  });

// Add a book
router
  .route("/book")
  .post(async (req: ExpressRequest, res: ExpressResponse) => {
    const book: Book = req.body;

    await addBook(book);

    res.status(201).send("Book was added successfully!");
  });

// Update a book
router
  .route("/book/:id")
  .put(async (req: ExpressRequest, res: ExpressResponse) => {
    try {
      const id: number = Number(req.params.id);
      const book: Book = { ...req.body, id };

      console.log("PUT route reached. Book ID:", id);
      console.log("Book data:", book);

      await updateBook(book);

      res.status(200).send("Book was updated successfully!");
    } catch (error) {
      console.error("Error updating book:", error);
      res.status(500).send("Could not update book.");
    }
  });

/*router
  .route("/book/:id")
  .put(async (req: ExpressRequest, res: ExpressResponse) => {
    const id: number = Number(req.params.id);
    const book: Book = { ...req.body, id };

    await updateBook(book);

    res.status(200).send("Book was updated successfully!");
  });*/

// Delete a book
router
  .route("/book/:id")
  .delete(async (req: ExpressRequest, res: ExpressResponse) => {
    const id: number = Number(req.params.id);

    await deleteBook(id);

    res.status(200).send("Book was deleted successfully!");
  });
