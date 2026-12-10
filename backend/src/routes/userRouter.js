import { Router } from "express";
import { expressjwt } from "express-jwt";


export function createUserRouter(userController) {
        const router = Router();
        router.post("/register", userController.registerUser);
        return router;
}

export function createLoginRouter(userController) {
        const router = Router();
        router.post("/login", userController.loginUser, requireAuth,  (req, res) => {
                res.json({ userId: req.session.userId });
        });

        return router;
}

export function requireAuth(req, res, next) {
    if (req.session && req.session.userId) {
        return next();
    }
    return.status(401).json({ error: 'Brak autoryzacji. Zaloguj się, aby uzyskać dostęp.' });
}
