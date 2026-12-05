import express from "express";
import type { Express, Request, Response } from "express";
import { router } from "./route.ts";
import cors from "cors";

const options: cors.CorsOptions = {
  origin: "http://localhost:5173",
  methods: "GET,POST,DELETE,UPDATE",
};

const app: Express = express();
app.use(cors(options));
app.use(express.json());
app.use("/", router);

const hostname: string = "localhost";
const port: number = 3000;

app.use((req: Request, res: Response) => {
  res
    .status(404)
    .send("404 -- Sorry you got lost in the pages of the books...");
});

app.listen(port, hostname, () => {
  console.log(`Server listening on http://${hostname}:${port}/`);
});
