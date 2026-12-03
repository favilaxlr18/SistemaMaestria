import { Request, Response, NextFunction } from 'express';
import { loginUsuario } from '../services/authService.js';

export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { correo, password } = req.body;
    const result = await loginUsuario(correo, password);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

export async function me(req: Request, res: Response): Promise<void> {
  res.json({ usuario: req.user });
}
