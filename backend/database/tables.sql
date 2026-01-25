DROP DATABASE IF EXISTS teszt_jatek;
CREATE DATABASE teszt_jatek;
USE teszt_jatek;

CREATE TABLE users (
	id INT PRIMARY KEY AUTO_INCREMENT,
	username VARCHAR(255) UNIQUE,
	email VARCHAR(255) UNIQUE,  
	password VARCHAR(255), 
	register_date DATE DEFAULT CURRENT_DATE(),
	isVerified BOOLEAN DEFAULT 0
);

CREATE TABLE friends (
	user_1_id INT,
	user_2_id INT,
	PRIMARY KEY (user_1_id, user_2_id),
    CHECK (user_1_id <> user_2_id),
	FOREIGN KEY (user_1_id) REFERENCES users(id),
    FOREIGN KEY (user_2_id) REFERENCES users(id)
);

CREATE TABLE languages (
	id INT PRIMARY KEY AUTO_INCREMENT,
	name VARCHAR(255)
);

CREATE TABLE settings (
	user_id INT PRIMARY KEY,
	language_id INT,
	dark_mode BOOLEAN,
	FOREIGN KEY (user_id) REFERENCES users(id),
	FOREIGN KEY (language_id) REFERENCES languages(id)
);

-- GAME
CREATE TABLE swords (
	id INT PRIMARY KEY AUTO_INCREMENT,
	name VARCHAR(255),
	damage INT
);

CREATE TABLE math_problems (
	id INT PRIMARY KEY AUTO_INCREMENT,
	name VARCHAR(255),
	result DECIMAl(10, 2),
	sword_id INT,
	FOREIGN KEY (sword_id) REFERENCES swords(id)
);

CREATE TABLE completed_math_problems (
	id INT PRIMARY KEY AUTO_INCREMENT,
	user_id INT,
	math_problems_id INT,
	FOREIGN KEY (user_id) REFERENCES users(id),
	FOREIGN KEY (math_problems_id) REFERENCES math_problems(id)
);

CREATE TABLE game_settings (
	id INT PRIMARY KEY AUTO_INCREMENT,
	user_id INT,
	sword_id INT,
	volume INT,
	FOREIGN KEY (user_id) REFERENCES users(id),
	FOREIGN KEY (sword_id) REFERENCES swords(id)
);

CREATE TABLE game_stats (
	id INT PRIMARY KEY AUTO_INCREMENT,
	user_id INT,
	played_time INT,
	kill_count INT,
	math_solved INT,
	FOREIGN KEY (user_id) REFERENCES users(id)
);