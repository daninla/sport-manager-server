import bcrypt from 'bcrypt';
import createHttpError from 'http-errors';

import db from '../database/models/index.js';
import tokenService from './tokenService.js';
import UserDto from '../dtos/userDto.js';

class UserService {
    async registration({ firstName, lastName, email, password }) {
        const candidate = await db.User.findOne({ where: { email } });

        if (candidate) {
            throw createHttpError(409, 'User with this email already exists!');
        }

        const hashPassword = await bcrypt.hash(password, 10);

        const user = await db.User.create({
            firstName,
            lastName,
            email,
            password_hash: hashPassword,
        });

        const rolePlayer = await db.Role.findOne({ where: { title: 'player' } });

        await db.UserRole.create({ userId: user.id, roleId: rolePlayer.id });

        const userDto = new UserDto(user);
        const tokens = await tokenService.generateTokens({ ...userDto });

        await tokenService.saveToken(userDto.id, tokens.refreshToken);

        return { ...tokens };
    }

    async login({ email, password }) {
        const user = await db.User.findOne({ where: { email } });

        if (!user) {
            throw createHttpError(401, 'No user with this email was found!');
        }

        const isPassEquals = await bcrypt.compare(password, user.password_hash);

        if (!isPassEquals) {
            throw createHttpError(401, 'Incorrect password!');
        }

        const userDto = new UserDto(user);
        const tokens = await tokenService.generateTokens({ ...userDto });

        await tokenService.saveToken(userDto.id, tokens.refreshToken);
        return { ...tokens };
    }

    async logout(refreshToken) {
        const token = await tokenService.removeToken(refreshToken);
        return token;
    }

    async refresh(refreshToken) {
        if (!refreshToken) {
            throw createHttpError(401, 'User is not authorized!');
        }

        const userData = tokenService.validateRefreshToken(refreshToken);
        const tokenFromDb = await tokenService.findToken(refreshToken);

        if (!userData || !tokenFromDb) {
            throw createHttpError(401, 'User is not authorized!');
        }

        const user = await db.User.findByPk(userData.id);
        const userDto = new UserDto(user);
        const tokens = await tokenService.generateTokens({ ...userDto });

        await tokenService.saveToken(userDto.id, tokens.refreshToken);

        return { ...tokens };
    }
}

export default new UserService();
