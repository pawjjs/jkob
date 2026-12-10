import { body, validationResult } from "express-validator";

export function createUserController(userService) {
    return {
            async registerUser(req, res) {
                const { username, password, email } = req.body;
                await body("password")
                .isString().withMessage("Hasło musi składać się z liter i cyfr.")
                .isLength({ min: 8, max: 32 }).withMessage("Hasło musi mieć od 8 do 32 znaków")
                .run(req);

                await body("username")
                .isString().withMessage("Nazwa użytkownika musi składać się z liter i cyfr.")
                .isLength({ min: 5, max: 12 }).withMessage("Nazwa użytkownika musi mieć od 5 do 12 znaków")
                .run(req);

                await body("email")
                .isEmail().withMessage("Nieprawidłowy format adresu email")
                .isLength({max: 64}).withMessage("Adres email nie może przekraczać 64 znaków")
                .normalizeEmail()
                .run(req);

                const errors = await validationResult(req);
                if (!errors.isEmpty()) {
                    return res.status(400).json({ errors: errors.array() });
                }
                try {
                    const user = await userService.createUser(username, password, email);
                    console.log("Rejestracja przebiegła pomyślnie!")
                    return res.status(201).json({ message: "Rejestracja przebiegła pomyślnie!" }); 
                } catch (error) {
                    console.error("Błąd podczas rejestracji użytkownika:", error);
                    return res.status(500).json({ error: "Wystąpił błąd podczas rejestracji użytkownika." });
                }
        },
            async loginUser(req, res) {
            const { username, password } = req.body;
            try {
                const user = await userService.loginUser(username, password);
                
                console.log(user)
                //todo autoryzacja, sesja + role
                
                req.session.save(err => {
                    if (err) return res.status(500).end();
                    res.json({ user });
                });
                
                console.log("Logowanie udane.")
                return res.status(200).json({ user, accessToken, message: "Zalogowano pomyślnie!" });
            } catch (error) {
                console.error("Błąd podczas logowania użytkownika:", error);
                return res.status(401).json({ error: "Nieprawidłowa nazwa użytkownika lub hasło." });
            }

    }
}
}