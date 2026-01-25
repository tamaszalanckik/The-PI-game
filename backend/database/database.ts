import mysql2 from "mysql2";

const settings = {
    host : "localhost", 
    user : "root",
    password : "",
    database : "teszt_jatek",
    port : 3306
}

const connection = mysql2.createConnection(settings);
connection.connect((error) => {
    if (error) console.log(error);
});

export default connection;