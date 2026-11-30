import jwt from 'jsonwebtoken';
import createHttpError from 'http-errors';

export default (req, res, next) => {
    const authorization = req.headers.authorization;

    if (!authorization?.startsWith('Bearer ')) {
        return next(createHttpError(401, 'Access token is required'));
    }

    const token = authorization.slice(7).trim();

    try {
        const payload = jwt.verify(token, process.env.JWT_ACCESS_SECRET);

        if (!payload || typeof payload !== 'object' || !payload.id) {
            return next(createHttpError(401, 'Invalid access token'));
        }

        req.user = { id: String(payload.id) };
        return next();
    } catch {
        next(createHttpError(401, 'Invalid or expired access token'));
    }
};
