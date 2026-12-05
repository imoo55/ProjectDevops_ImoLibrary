import type { ConnectionOptions, Connection } from "mysql2/promise";
import mysql from "mysql2/promise";
const acces: ConnectionOptions = {
  connectionLimit: 10,
  host: "localhost",
  user: "root",
  password: "root",
  database: "ImoLibrary",
};

let connection: Connection;

export async function connect(): Promise<Connection> {
  try {
    connection = await mysql.createConnection(acces);
    return connection;
  } catch (error) {
    throw error;
  }
}
