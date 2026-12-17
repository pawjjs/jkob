import { Router } from "express";

export function createUserRouter(userController) {
        const router = Router();
        router.post("/register", userController.registerUser);
        return router;
}

export function createLoginRouter(userController) {
        const router = Router();
        router.post("/login", userController.loginUser);
        router.get("/me", requireAuth, (req, res) => {
        res.json({ userId: req.session.userId, role: req.session.role });
        });
        return router;
}

export function requireAuth(req, res, next) {
    if (req.session && req.session.userId) {
        return next();
    }
    return res.status(401).json({ error: 'Brak autoryzacji. Zaloguj się, aby uzyskać dostęp.' });
}

export function requireAdmin(req,res,next){
    if(req.session.role = "ADMIN"){
        return next();
    }
    return res.status(403).json({ error: 'Brak statusu ADMIN'});
}
