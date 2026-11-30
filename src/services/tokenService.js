import jwt from 'jsonwebtoken';
import db from '../database/models/index.js';

class TokenService {
    async generateTokens(payload) {
        const accessToken = jwt.sign(payload, process.env.JWT_ACCESS_SECRET, { expiresIn: '30m' });
        const refreshToken = jwt.sign(payload, process.env.JWT_REFRESH_SECRET, { expiresIn: '1d' });
        return { accessToken, refreshToken };
    }

    validateAccessToken(token) {
        try {
            const userData = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
            return userData;
        } catch {
            return null;
        }
    }

    validateRefreshToken(token) {
        try {
            const userData = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
            return userData;
        } catch {
            return null;
        }
    }

    async saveToken(userId, refreshToken) {
        const tokenData = await db.Token.findOne({ where: { userId } });
        if (tokenData) {
            await db.Token.update({ refreshToken }, { where: { userId } });
            return;
        }
        const token = await db.Token.create({ userId, refreshToken });
        return token;
    }

    async removeToken(refreshToken) {
        const tokenData = await db.Token.destroy({ where: { refreshToken } });
        return tokenData;
    }

    async findToken(refreshToken) {
        const tokenData = await db.Token.findOne({ where: { refreshToken } });
        return tokenData;
    }
}

export default new TokenService();
