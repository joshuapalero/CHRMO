
import { Request, Response } from 'express';
import { db } from '../db/index.js';
import jwt from 'jsonwebtoken';

/**
 * DEV LOGIN
 * Bypasses password check. Accepts email or employeeId.
 * POST /api/dev/login
 * Body: { identifier: string }
 */
export const devLogin = async (req: Request, res: Response): Promise<void> => {
    try {
        const { identifier } = req.body as { identifier: string };
        if (!identifier) {
            res.status(400).json({ success: false, message: 'Identifier is required' });
            return;
        }

        const user = await db.query.authentication.findFirst({
            where: (u, { or, eq }) => or(eq(u.email, identifier), eq(u.employeeId, identifier))
        });

        if (!user) {
            res.status(404).json({ success: false, message: 'User not found' });
            return;
        }

        const jwtSecret = process.env.JWT_SECRET;
        if (!jwtSecret) throw new Error('JWT_SECRET missing');

        const token = jwt.sign(
            { 
                id: user.id, 
                employeeId: user.employeeId, 
                role: user.role.toLowerCase() 
            },
            jwtSecret,
            { expiresIn: '1d' }
        );

        res.cookie('accessToken', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 24 * 60 * 60 * 1000
        });

        res.json({
            success: true,
            message: 'DEV LOGIN SUCCESS',
            token,
            user: {
                id: user.id,
                email: user.email,
                name: `${user.firstName} ${user.lastName}`,
                role: user.role
            }
        });

    } catch (_error) {

        res.status(500).json({ success: false, message: 'Dev login failed' });
    }
};


