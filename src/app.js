const express = require('express');
const path = require('path');
const { db: defaultDb, createDatabase } = require('../database/database');

async function enviarAlerta(titulo, mensaje) {
    const webhookUrl = process.env.ALERT_WEBHOOK_URL;
    if (!webhookUrl || process.env.NODE_ENV === 'test') {
        return;
    }

    try {
        await fetch(webhookUrl, {
            method: 'POST',
            headers: {
                Title: titulo,
                Priority: 'high'
            },
            body: mensaje
        });
    } catch (err) {
        console.error(JSON.stringify({
            nivel: 'error',
            mensaje: 'No se pudo enviar la alerta',
            detalle: err.message,
            timestamp: new Date().toISOString()
        }));
    }
}

function createApp(database) {
    const app = express();

    // Usar una base temporal durante las pruebas
    const db = database || (
        process.env.NODE_ENV === 'test'
            ? createDatabase(':memory:')
            : defaultDb
    );

    app.use(express.json());
    app.use(express.static(path.join(__dirname, '..', 'public')));

    const metricas = {
        solicitudes: 0,
        errores: 0,
        inicio: Date.now()
    };

    // Registro estructurado de solicitudes y alertas en errores 5xx
    app.use((req, res, next) => {
        metricas.solicitudes++;

        const t0 = Date.now();

        res.on('finish', () => {
            let nivel = 'info';

            if (res.statusCode >= 500) {
                metricas.errores++;
                nivel = 'error';
                enviarAlerta(
                    'Error 500 en App DevOps',
                    `${req.method} ${req.path} respondio con HTTP ${res.statusCode}`
                );
            } else if (res.statusCode >= 400) {
                nivel = 'warn';
            }

            if (process.env.NODE_ENV !== 'test') {
                console.log(JSON.stringify({
                    nivel,
                    metodo: req.method,
                    ruta: req.path,
                    estado: res.statusCode,
                    ms: Date.now() - t0,
                    timestamp: new Date().toISOString()
                }));
            }
        });

        next();
    });

    // Estado de la aplicación
    app.get('/health', (req, res) => {
        res.json({ estado: 'ok' });
    });

    // Métricas
    app.get('/metrics', (req, res) => {
        const resultado = db.prepare(
            'SELECT COUNT(*) AS total FROM tareas'
        ).get();

        res.json({
            solicitudes: metricas.solicitudes,
            errores: metricas.errores,
            tareas: resultado.total,
            segundosActivo: Math.round(
                (Date.now() - metricas.inicio) / 1000
            )
        });
    });

    // Consultar todas las tareas
    app.get('/api/tareas', (req, res) => {
        const tareas = db.prepare(
            'SELECT * FROM tareas ORDER BY id ASC'
        ).all();

        res.json(tareas.map(tarea => ({
            ...tarea,
            completada: Boolean(tarea.completada)
        })));
    });

    // Crear una tarea
    app.post('/api/tareas', (req, res) => {
        const titulo = (
            req.body && typeof req.body.titulo === 'string'
        ) ? req.body.titulo.trim() : '';

        if (!titulo) {
            return res.status(400).json({
                error: 'El título es obligatorio'
            });
        }

        const resultado = db.prepare(
            'INSERT INTO tareas (titulo) VALUES (?)'
        ).run(titulo);

        const tarea = db.prepare(
            'SELECT * FROM tareas WHERE id = ?'
        ).get(resultado.lastInsertRowid);

        res.status(201).json({
            ...tarea,
            completada: Boolean(tarea.completada)
        });
    });

    // Alternar estado de una tarea
    app.patch('/api/tareas/:id', (req, res) => {
        const id = Number(req.params.id);

        const tarea = db.prepare(
            'SELECT * FROM tareas WHERE id = ?'
        ).get(id);

        if (!tarea) {
            return res.status(404).json({
                error: 'Tarea no encontrada'
            });
        }

        const nuevoEstado = tarea.completada ? 0 : 1;

        db.prepare(
            'UPDATE tareas SET completada = ? WHERE id = ?'
        ).run(nuevoEstado, id);

        const actualizada = db.prepare(
            'SELECT * FROM tareas WHERE id = ?'
        ).get(id);

        res.json({
            ...actualizada,
            completada: Boolean(actualizada.completada)
        });
    });

    // Eliminar una tarea
    app.delete('/api/tareas/:id', (req, res) => {
        const id = Number(req.params.id);

        const resultado = db.prepare(
            'DELETE FROM tareas WHERE id = ?'
        ).run(id);

        if (resultado.changes === 0) {
            return res.status(404).json({
                error: 'Tarea no encontrada'
            });
        }

        res.json({
            mensaje: 'Tarea eliminada correctamente'
        });
    });

    // Manejador global de errores inesperados
    // eslint-disable-next-line no-unused-vars
    app.use((err, req, res, next) => {
        if (process.env.NODE_ENV !== 'test') {
            console.error(JSON.stringify({
                nivel: 'error',
                metodo: req.method,
                ruta: req.path,
                error: err.message,
                timestamp: new Date().toISOString()
            }));
        }

        res.status(500).json({
            error: 'Error interno del servidor'
        });
    });

    return app;
}

module.exports = { createApp };