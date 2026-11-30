import createHttpError from 'http-errors';
import db from '../database/models/index.js';
import userService from '../services/userService.js';

class UserController {
    async registration(req, res, next) {
        try {
            const body = req.body;
            const userData = await userService.registration(body);

            res.cookie('refreshToken', userData.refreshToken, {
                maxAge: 2 * 60 * 60 * 1000,
                httpOnly: true,
            });

            return res.status(201).send(userData);
        } catch (error) {
            next(error);
        }
    }

    async login(req, res, next) {
        try {
            const body = req.body;
            const userData = await userService.login(body);

            res.cookie('refreshToken', userData.refreshToken, {
                maxAge: 2 * 60 * 60 * 1000,
                httpOnly: true,
            });

            return res.status(200).send(userData);
        } catch (error) {
            next(error);
        }
    }

    async refresh(req, res, next) {
        try {
            const { refreshToken } = req.cookies;
            const userData = await userService.refresh(refreshToken);

            res.cookie('refreshToken', userData.refreshToken, {
                maxAge: 2 * 60 * 60 * 1000,
                httpOnly: true,
            });

            return res.status(200).send(userData);
        } catch (error) {
            next(error);
        }
    }

    async logout(req, res, next) {
        try {
            const { refreshToken } = req.cookies;
            const token = await userService.logout(refreshToken);

            res.clearCookie('refreshToken');
            return res.status(204).send(token);
        } catch (error) {
            next(error);
        }
    }

    async getAuthorizedUser(req, res, next) {
        try {
            const user = await db.User.findByPk(req.user.id);

            if (!user) {
                return next(createHttpError(404, 'User not found'));
            }

            const { firstName, lastName, email } = user;

            return res.status(200).send({ firstName, lastName, email });
        } catch (error) {
            next(error);
        }
    }
}

export default new UserController();
