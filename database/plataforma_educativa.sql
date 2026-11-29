CREATE DATABASE  IF NOT EXISTS `plataforma_educativa` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;
USE `plataforma_educativa`;
-- MySQL dump 10.13  Distrib 8.0.46, for Win64 (x86_64)
--
-- Host: localhost    Database: plataforma_educativa
-- ------------------------------------------------------
-- Server version	8.0.46

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `assessment_answers`
--

DROP TABLE IF EXISTS `assessment_answers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `assessment_answers` (
  `id_answer` int NOT NULL AUTO_INCREMENT,
  `id_assessment_attempt` int NOT NULL,
  `id_exercise` int NOT NULL,
  `answer_text` longtext COLLATE utf8mb4_unicode_ci,
  `submitted_code` longtext COLLATE utf8mb4_unicode_ci,
  `selected_option` int DEFAULT NULL,
  `score` decimal(6,2) DEFAULT NULL,
  PRIMARY KEY (`id_answer`),
  UNIQUE KEY `id_assessment_attempt` (`id_assessment_attempt`,`id_exercise`),
  KEY `id_exercise` (`id_exercise`),
  KEY `selected_option` (`selected_option`,`id_exercise`),
  CONSTRAINT `assessment_answers_ibfk_1` FOREIGN KEY (`id_assessment_attempt`) REFERENCES `assessment_attempts` (`id_assessment_attempt`) ON DELETE CASCADE,
  CONSTRAINT `assessment_answers_ibfk_2` FOREIGN KEY (`id_exercise`) REFERENCES `exercises` (`id_exercise`),
  CONSTRAINT `assessment_answers_ibfk_3` FOREIGN KEY (`selected_option`, `id_exercise`) REFERENCES `exercise_options` (`id_option`, `id_exercise`),
  CONSTRAINT `assessment_answers_chk_1` CHECK (((`score` is null) or (`score` >= 0)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `assessment_answers`
--

LOCK TABLES `assessment_answers` WRITE;
/*!40000 ALTER TABLE `assessment_answers` DISABLE KEYS */;
/*!40000 ALTER TABLE `assessment_answers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `assessment_attempts`
--

DROP TABLE IF EXISTS `assessment_attempts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `assessment_attempts` (
  `id_assessment_attempt` int NOT NULL AUTO_INCREMENT,
  `id_assessment` int NOT NULL,
  `id_user` int NOT NULL,
  `started_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `submitted_at` datetime DEFAULT NULL,
  `score` decimal(6,2) DEFAULT NULL,
  `status` enum('in_progress','submitted','graded') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'in_progress',
  PRIMARY KEY (`id_assessment_attempt`),
  KEY `id_assessment` (`id_assessment`),
  KEY `id_user` (`id_user`),
  CONSTRAINT `assessment_attempts_ibfk_1` FOREIGN KEY (`id_assessment`) REFERENCES `assessments` (`id_assessment`),
  CONSTRAINT `assessment_attempts_ibfk_2` FOREIGN KEY (`id_user`) REFERENCES `users` (`id_user`),
  CONSTRAINT `assessment_attempts_chk_1` CHECK (((`score` is null) or (`score` >= 0)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `assessment_attempts`
--

LOCK TABLES `assessment_attempts` WRITE;
/*!40000 ALTER TABLE `assessment_attempts` DISABLE KEYS */;
/*!40000 ALTER TABLE `assessment_attempts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `assessment_exercises`
--

DROP TABLE IF EXISTS `assessment_exercises`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `assessment_exercises` (
  `id_assessment` int NOT NULL,
  `id_exercise` int NOT NULL,
  `position` int NOT NULL,
  `points` decimal(6,2) NOT NULL,
  PRIMARY KEY (`id_assessment`,`id_exercise`),
  UNIQUE KEY `id_assessment` (`id_assessment`,`position`),
  KEY `id_exercise` (`id_exercise`),
  CONSTRAINT `assessment_exercises_ibfk_1` FOREIGN KEY (`id_assessment`) REFERENCES `assessments` (`id_assessment`) ON DELETE CASCADE,
  CONSTRAINT `assessment_exercises_ibfk_2` FOREIGN KEY (`id_exercise`) REFERENCES `exercises` (`id_exercise`),
  CONSTRAINT `assessment_exercises_chk_1` CHECK ((`points` >= 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `assessment_exercises`
--

LOCK TABLES `assessment_exercises` WRITE;
/*!40000 ALTER TABLE `assessment_exercises` DISABLE KEYS */;
/*!40000 ALTER TABLE `assessment_exercises` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `assessments`
--

DROP TABLE IF EXISTS `assessments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `assessments` (
  `id_assessment` int NOT NULL AUTO_INCREMENT,
  `id_course` int NOT NULL,
  `title` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `assessment_type` enum('partial','final') COLLATE utf8mb4_unicode_ci NOT NULL,
  `weight` decimal(5,2) NOT NULL,
  `available_from` datetime DEFAULT NULL,
  `available_until` datetime DEFAULT NULL,
  PRIMARY KEY (`id_assessment`),
  KEY `id_course` (`id_course`),
  CONSTRAINT `assessments_ibfk_1` FOREIGN KEY (`id_course`) REFERENCES `courses` (`id_course`) ON DELETE CASCADE,
  CONSTRAINT `assessments_chk_1` CHECK (((`weight` >= 0) and (`weight` <= 100))),
  CONSTRAINT `assessments_chk_2` CHECK (((`available_until` is null) or (`available_from` is null) or (`available_until` > `available_from`)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `assessments`
--

LOCK TABLES `assessments` WRITE;
/*!40000 ALTER TABLE `assessments` DISABLE KEYS */;
/*!40000 ALTER TABLE `assessments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `course_teachers`
--

DROP TABLE IF EXISTS `course_teachers`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `course_teachers` (
  `id_course` int NOT NULL,
  `id_teacher` int NOT NULL,
  `assigned_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_course`,`id_teacher`),
  KEY `fk_course_teachers_user` (`id_teacher`),
  CONSTRAINT `fk_course_teachers_course` FOREIGN KEY (`id_course`) REFERENCES `courses` (`id_course`) ON DELETE CASCADE,
  CONSTRAINT `fk_course_teachers_user` FOREIGN KEY (`id_teacher`) REFERENCES `users` (`id_user`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `course_teachers`
--

LOCK TABLES `course_teachers` WRITE;
/*!40000 ALTER TABLE `course_teachers` DISABLE KEYS */;
INSERT INTO `course_teachers` VALUES (1,1,'2026-11-29 16:47:37');
/*!40000 ALTER TABLE `course_teachers` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `courses`
--

DROP TABLE IF EXISTS `courses`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `courses` (
  `id_course` int NOT NULL AUTO_INCREMENT,
  `title` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `status` enum('draft','published','archived') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'draft',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_course`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `courses`
--

LOCK TABLES `courses` WRITE;
/*!40000 ALTER TABLE `courses` DISABLE KEYS */;
INSERT INTO `courses` VALUES (1,'Fundamentos de Programación','Curso universitario orientado al aprendizaje de la lógica computacional, algoritmos, pseudocódigo, diagramas de flujo y fundamentos del lenguaje C.','published','2026-11-29 16:47:37');
/*!40000 ALTER TABLE `courses` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `enrollments`
--

DROP TABLE IF EXISTS `enrollments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `enrollments` (
  `id_enrollment` int NOT NULL AUTO_INCREMENT,
  `id_user` int NOT NULL,
  `id_course` int NOT NULL,
  `enrolled_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `status` enum('active','completed','cancelled') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'active',
  PRIMARY KEY (`id_enrollment`),
  UNIQUE KEY `id_user` (`id_user`,`id_course`),
  KEY `id_course` (`id_course`),
  CONSTRAINT `enrollments_ibfk_1` FOREIGN KEY (`id_user`) REFERENCES `users` (`id_user`),
  CONSTRAINT `enrollments_ibfk_2` FOREIGN KEY (`id_course`) REFERENCES `courses` (`id_course`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `enrollments`
--

LOCK TABLES `enrollments` WRITE;
/*!40000 ALTER TABLE `enrollments` DISABLE KEYS */;
INSERT INTO `enrollments` VALUES (1,2,1,'2026-11-29 16:47:37','active');
/*!40000 ALTER TABLE `enrollments` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `exercise_attempts`
--

DROP TABLE IF EXISTS `exercise_attempts`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `exercise_attempts` (
  `id_attempt` int NOT NULL AUTO_INCREMENT,
  `id_exercise` int NOT NULL,
  `id_user` int NOT NULL,
  `answer_text` longtext COLLATE utf8mb4_unicode_ci,
  `submitted_code` longtext COLLATE utf8mb4_unicode_ci,
  `selected_option` int DEFAULT NULL,
  `score` decimal(6,2) DEFAULT NULL,
  `submitted_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_attempt`),
  KEY `id_exercise` (`id_exercise`),
  KEY `id_user` (`id_user`),
  KEY `selected_option` (`selected_option`,`id_exercise`),
  CONSTRAINT `exercise_attempts_ibfk_1` FOREIGN KEY (`id_exercise`) REFERENCES `exercises` (`id_exercise`),
  CONSTRAINT `exercise_attempts_ibfk_2` FOREIGN KEY (`id_user`) REFERENCES `users` (`id_user`),
  CONSTRAINT `exercise_attempts_ibfk_3` FOREIGN KEY (`selected_option`, `id_exercise`) REFERENCES `exercise_options` (`id_option`, `id_exercise`),
  CONSTRAINT `exercise_attempts_chk_1` CHECK (((`score` is null) or (`score` >= 0)))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `exercise_attempts`
--

LOCK TABLES `exercise_attempts` WRITE;
/*!40000 ALTER TABLE `exercise_attempts` DISABLE KEYS */;
/*!40000 ALTER TABLE `exercise_attempts` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `exercise_options`
--

DROP TABLE IF EXISTS `exercise_options`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `exercise_options` (
  `id_option` int NOT NULL AUTO_INCREMENT,
  `id_exercise` int NOT NULL,
  `option_text` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `is_correct` tinyint(1) NOT NULL DEFAULT '0',
  PRIMARY KEY (`id_option`),
  UNIQUE KEY `id_option` (`id_option`,`id_exercise`),
  KEY `id_exercise` (`id_exercise`),
  CONSTRAINT `exercise_options_ibfk_1` FOREIGN KEY (`id_exercise`) REFERENCES `exercises` (`id_exercise`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `exercise_options`
--

LOCK TABLES `exercise_options` WRITE;
/*!40000 ALTER TABLE `exercise_options` DISABLE KEYS */;
/*!40000 ALTER TABLE `exercise_options` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `exercises`
--

DROP TABLE IF EXISTS `exercises`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `exercises` (
  `id_exercise` int NOT NULL AUTO_INCREMENT,
  `id_lesson` int NOT NULL,
  `title` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `instructions` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `exercise_type` enum('multiple_choice','open_answer','pseudocode','flowchart','programming') COLLATE utf8mb4_unicode_ci NOT NULL,
  `difficulty` enum('easy','medium','hard') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'easy',
  `points` decimal(6,2) NOT NULL DEFAULT '1.00',
  PRIMARY KEY (`id_exercise`),
  KEY `id_lesson` (`id_lesson`),
  CONSTRAINT `exercises_ibfk_1` FOREIGN KEY (`id_lesson`) REFERENCES `lessons` (`id_lesson`) ON DELETE CASCADE,
  CONSTRAINT `exercises_chk_1` CHECK ((`points` >= 0))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `exercises`
--

LOCK TABLES `exercises` WRITE;
/*!40000 ALTER TABLE `exercises` DISABLE KEYS */;
/*!40000 ALTER TABLE `exercises` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `lesson_progress`
--

DROP TABLE IF EXISTS `lesson_progress`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `lesson_progress` (
  `id_progress` int NOT NULL AUTO_INCREMENT,
  `id_user` int NOT NULL,
  `id_lesson` int NOT NULL,
  `completed` tinyint(1) NOT NULL DEFAULT '0',
  `completed_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id_progress`),
  UNIQUE KEY `id_user` (`id_user`,`id_lesson`),
  KEY `id_lesson` (`id_lesson`),
  CONSTRAINT `lesson_progress_ibfk_1` FOREIGN KEY (`id_user`) REFERENCES `users` (`id_user`) ON DELETE CASCADE,
  CONSTRAINT `lesson_progress_ibfk_2` FOREIGN KEY (`id_lesson`) REFERENCES `lessons` (`id_lesson`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `lesson_progress`
--

LOCK TABLES `lesson_progress` WRITE;
/*!40000 ALTER TABLE `lesson_progress` DISABLE KEYS */;
/*!40000 ALTER TABLE `lesson_progress` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `lessons`
--

DROP TABLE IF EXISTS `lessons`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `lessons` (
  `id_lesson` int NOT NULL AUTO_INCREMENT,
  `id_unit` int NOT NULL,
  `title` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `content` longtext COLLATE utf8mb4_unicode_ci,
  `content_json` json DEFAULT NULL,
  `position` int NOT NULL,
  `status` enum('draft','published') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'draft',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_lesson`),
  UNIQUE KEY `id_unit` (`id_unit`,`position`),
  CONSTRAINT `lessons_ibfk_1` FOREIGN KEY (`id_unit`) REFERENCES `units` (`id_unit`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `lessons`
--

LOCK TABLES `lessons` WRITE;
/*!40000 ALTER TABLE `lessons` DISABLE KEYS */;
INSERT INTO `lessons` VALUES (1,1,'¿Qué es la programación?','Introducción a los conceptos fundamentales de la programación.',NULL,1,'published','2026-11-29 16:48:27'),(2,1,'Importancia de la programación','Aplicaciones de la programación en la ciencia, la tecnología y la vida cotidiana.',NULL,2,'published','2026-11-29 16:48:27'),(3,1,'Estrategias para resolver problemas','Análisis de problemas, identificación de datos de entrada, procesamiento y resultados.',NULL,3,'published','2026-11-29 16:48:27'),(4,1,'Algoritmos','Definición, características y representación de algoritmos.',NULL,4,'published','2026-11-29 16:48:27'),(5,1,'Pseudocódigo','Representación de algoritmos mediante instrucciones escritas en lenguaje estructurado.',NULL,5,'published','2026-11-29 16:48:27'),(6,1,'Diagramas de flujo','Representación gráfica de algoritmos mediante símbolos y conexiones.',NULL,6,'published','2026-11-29 16:48:27'),(7,1,'Compilación y ejecución','Conceptos de compilación, código fuente, código ejecutable y ejecución de programas en C.',NULL,7,'published','2026-11-29 16:48:27');
/*!40000 ALTER TABLE `lessons` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `resources`
--

DROP TABLE IF EXISTS `resources`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `resources` (
  `id_resource` int NOT NULL AUTO_INCREMENT,
  `id_lesson` int NOT NULL,
  `title` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `resource_type` enum('youtube_video','document','image','external_link') COLLATE utf8mb4_unicode_ci NOT NULL,
  `url` text COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`id_resource`),
  KEY `id_lesson` (`id_lesson`),
  CONSTRAINT `resources_ibfk_1` FOREIGN KEY (`id_lesson`) REFERENCES `lessons` (`id_lesson`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `resources`
--

LOCK TABLES `resources` WRITE;
/*!40000 ALTER TABLE `resources` DISABLE KEYS */;
/*!40000 ALTER TABLE `resources` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `units`
--

DROP TABLE IF EXISTS `units`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `units` (
  `id_unit` int NOT NULL AUTO_INCREMENT,
  `id_course` int NOT NULL,
  `title` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `position` int NOT NULL,
  PRIMARY KEY (`id_unit`),
  UNIQUE KEY `id_course` (`id_course`,`position`),
  CONSTRAINT `units_ibfk_1` FOREIGN KEY (`id_course`) REFERENCES `courses` (`id_course`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `units`
--

LOCK TABLES `units` WRITE;
/*!40000 ALTER TABLE `units` DISABLE KEYS */;
INSERT INTO `units` VALUES (1,1,'Introducción a la Programación','Conceptos básicos, importancia de la programación, resolución de problemas, algoritmos, pseudocódigo, diagramas de flujo, compilación y ejecución.',1),(2,1,'Elementos de los Lenguajes de Programación','Tipos de datos, variables, constantes y operadores.',2),(3,1,'Flujos de Control','Estructuras secuenciales, selectivas e iterativas.',3),(4,1,'Arreglos y Matrices','Conceptos de arreglos y matrices, así como su aplicación mediante ejemplos prácticos.',4),(5,1,'Cadenas de Caracteres','Introducción a las cadenas de caracteres y sus principales funciones.',5),(6,1,'Funciones','Diseño descendente, funciones estándar y funciones definidas por el usuario con y sin parámetros.',6),(7,1,'Ética y Calidad en Programación','Buenas prácticas de programación y aspectos éticos del desarrollo de software.',7);
/*!40000 ALTER TABLE `units` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id_user` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password_hash` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `role` enum('student','teacher','admin') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'student',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_user`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'Profesor de prueba','profesor@plataforma.com','HASH_PENDIENTE','teacher','2026-11-29 16:47:36'),(2,'Estudiante de prueba','estudiante@plataforma.com','HASH_PENDIENTE','student','2026-11-29 16:47:36');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-11-29 14:39:55
