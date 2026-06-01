const express = require('express');
const cors = require('cors');
const sql = require('mssql/msnodesqlv8'); // Importante para Autenticación de Windows

const app = express();

// Middlewares
app.use(cors());
app.use(express.json()); // Para poder recibir JSON desde tu index.html

const dbConfig = {
    server: 'WSERVER\\JUSPC', 
    database: 'DBVENTAS_WEB',
    driver: 'SQL Server', // <-- ESTE ES EL CAMBIO MÁGICO
    options: {
        trustedConnection: true,
        encrypt: false 
    }
};

// Ruta/Endpoint para el Login
app.post('/api/login', async (req, res) => {
    const { correo, clave } = req.body;

    try {
        // Conectar a SQL Server
        let pool = await sql.connect(dbConfig);
        
        // Ejecutar tu procedimiento almacenado 'usp_LoginUsuario'
        let result = await pool.request()
            .input('Correo', sql.VarChar(60), correo)
            .input('Clave', sql.VarChar(100), clave)
            .output('IdUsuario', sql.Int) // Tu parámetro de salida
            .execute('usp_LoginUsuario');

        // Capturar el ID que devuelve el procedimiento
        const idUsuario = result.output.IdUsuario;

        if (idUsuario > 0) {
            res.json({ success: true, message: 'Acceso concedido', idUsuario: idUsuario });
        } else {
            res.status(401).json({ success: false, message: 'Credenciales incorrectas o usuario inactivo' });
        }
    } catch (err) {
        console.error("Error en SQL:", err);
        res.status(500).json({ success: false, message: 'Error interno del servidor' });
    }
});

// Arrancar el servidor
const PORT = 3000;
app.listen(PORT, () => {
    console.log(` Servidor backend corriendo en http://localhost:${PORT}`);
});