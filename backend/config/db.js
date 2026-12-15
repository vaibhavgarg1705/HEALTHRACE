import mysql from "mysql2/promise"
import dotenv from "dotenv"

dotenv.config() 
const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0 , 
    allowPublicKeyRetrieval: true
});

try {
    const connection = await db.getConnection() ; 
    console.log("Database connnected successfully !")
    connection.release()
} catch (error) {
    console.log(error)
}

export default db ; 