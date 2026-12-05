import express, { Router } from "express";
import type {
  Express,
  Request as ExpressRequest,
  Response as ExpressResponse,
} from "express";

export const router: Router = express.Router();

router.route("/Library").get((req, res) => {});
