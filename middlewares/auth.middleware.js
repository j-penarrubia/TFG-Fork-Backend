import jwt from 'jsonwebtoken';
import { Usuario } from '../models/index.js';

export function verificarAutenticacion(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Acceso denegado. Token no proporcionado.' });
    }

    const token = authHeader.split(' ')[1];

    try {
        const secreto = process.env.SUPABASE_JWT_SECRET;
        const decoded = jwt.verify(token, secreto);

        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).json({ error: 'Token inválido o expirado.' });
    }
}

export function verificarRol(rolRequerido) {
    return async (req, res, next) => {
        try {
            const userId = req.user.sub;
            const resultado = await Usuario.findOne({ where: { id: userId } });

            if (!resultado) {
                return res.status(401).json({ error: "Usuario no encontrado en la base de datos." });
            }

            if (resultado.rol !== rolRequerido) {
                return res.status(403).json({ error: `Acceso denegado. Se requiere rol: ${rolRequerido}` });
            }

            next();
        } catch (error) {
            return res.status(500).json({ error: "Error interno al verificar el rol." });
        }
    };
}

export default {
    verificarAutenticacion,
    verificarRol
};