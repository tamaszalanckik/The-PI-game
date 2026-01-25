import mysql2 from "mysql2";
import dotenv from "dotenv";

dotenv.config({ path : "things.env" });

const settings = {
    host : process.env.DBHOST, 
    user : process.env.DBUSER,
    password : process.env.DBPASSWORD,
    database : process.env.DB,
    port : 3306
}

const connection = mysql2.createConnection(settings);
connection.connect((error) => {
    if (error) console.log(error);
});

export default connection;