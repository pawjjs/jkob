import express from "express";
import swaggerUi from "swagger-ui-express";
import YAML from "yaml";
import { readFileSync } from "node:fs";
import playersRouter from "./routes/players.js";
import gamesRouter from "./routes/games.js";
import { db } from "./storage/db.js";
import { createUserRepository } from "./storage/userRepository.js";
import { createUserService } from "./services/userService.js";
import { createUserController } from "./controllers/userController.js";
import { createUserRouter } from "./routes/userRouter.js";
import { createLoginRouter } from "./routes/userRouter.js";
import session from "express-session";

const app = express();

app.use(express.json());

const spec = YAML.parse(
    readFileSync(new URL("./openapi.yaml", import.meta.url), "utf8")
);

app.use(session({
    name: 'sid', 
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    rolling: true,
    cookie: {
        httpOnly: true,
        secure: false,
        sameSite: "lax",
        maxAge: 1000 * 60 * 60
    }
}));



app.use("/api/users/", createLoginRouter(createUserController(createUserService(createUserRepository(db)))));

app.use("/api/users/", createUserRouter(createUserController(createUserService(createUserRepository(db)))));

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(spec));

app.use("/api/players", playersRouter);

app.use("/api/games", gamesRouter);

app.get("/", (req, res) => {
    res.send("Backend Dormsy działa!");
});

app.get("/ping", (req, res) => {
    res.json({ message: "pong" });
});

app.use((error, req, res, next) => {
    const status = error.status || 500;

    if (status >= 500) {
        console.error(error);
    }

    const message = error.type === "entity.parse.failed"
        ? "Niepoprawny JSON"
        : error.message;

    res.status(status).json({
        error: status >= 500 ? "Blad serwera" : message
    });
});

export default app;
