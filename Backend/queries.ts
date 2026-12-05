import { connect } from "./db.ts";
import type { Book } from "./types.ts";
import type { Connection } from "mysql2/promise";

export async function getAllBooks(): Promise<Book[]> {
  const conn: Connection = await connect();

  try {
    const [results] = await conn.query("SELECT * FROM books;");
    return results as Book[];
  } catch (error) {
    throw error;
  } finally {
    await conn.end();
  }
}

export async function getBookById(id: number): Promise<Book | undefined> {
  const conn: Connection = await connect();

  try {
    const [results] = await conn.query("SELECT * FROM books WHERE id = ?;", [
      id,
    ]);

    return (results as Book[])[0];
  } catch (error) {
    throw error;
  } finally {
    await conn.end();
  }
}

export async function getTbrBooks(): Promise<Book[]> {
  const conn: Connection = await connect();

  try {
    const [results] = await conn.query(
      "SELECT * FROM books WHERE status = 'tbr';",
    );

    return results as Book[];
  } catch (error) {
    throw error;
  } finally {
    await conn.end();
  }
}

export async function getReadBooks(): Promise<Book[]> {
  const conn: Connection = await connect();

  try {
    const [results] = await conn.query(
      "SELECT * FROM books WHERE status = 'read';",
    );

    return results as Book[];
  } catch (error) {
    throw error;
  } finally {
    await conn.end();
  }
}

export async function getOwnedBooks(): Promise<Book[]> {
  const conn: Connection = await connect();

  try {
    const [results] = await conn.query(
      "SELECT * FROM books WHERE isOwned = TRUE;",
    );

    return results as Book[];
  } catch (error) {
    throw error;
  } finally {
    await conn.end();
  }
}

export async function addBook(book: Book) {
  const conn: Connection = await connect();

  try {
    const [results] = await conn.query(
      `INSERT INTO books
      (title, author, isbn, language, description, coverImageUrl,
       isOwned, status, rating, review)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
      [
        book.title,
        book.author,
        book.isbn ?? null,
        book.language,
        book.description ?? null,
        book.coverImageUrl ?? null,
        book.isOwned,
        book.status,
        book.status === "read" ? (book.rating ?? null) : null,
        book.status === "read" ? (book.review ?? null) : null,
      ],
    );

    return;
  } catch (error) {
    throw error;
  } finally {
    await conn.end();
  }
}

export async function updateBook(book: Book) {
  const conn: Connection = await connect();

  try {
    const [results] = await conn.query(
      `UPDATE books SET
      title = ?, author = ?, isbn = ?, language = ?,
      description = ?, coverImageUrl = ?, isOwned = ?,
      status = ?, rating = ?, review = ?
      WHERE id = ?;`,
      [
        book.title,
        book.author,
        book.isbn ?? null,
        book.language,
        book.description ?? null,
        book.coverImageUrl ?? null,
        book.isOwned,
        book.status,
        book.status === "read" ? (book.rating ?? null) : null,
        book.status === "read" ? (book.review ?? null) : null,
        book.id,
      ],
    );

    return;
  } catch (error) {
    throw error;
  } finally {
    await conn.end();
  }
}

export async function deleteBook(id: number) {
  const conn: Connection = await connect();

  try {
    const [results] = await conn.query("DELETE FROM books WHERE id = ?;", [id]);

    return;
  } catch (error) {
    throw error;
  } finally {
    await conn.end();
  }
}
