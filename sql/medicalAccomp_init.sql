use medicalaccompaniment;

CREATE TABLE `medicalaccompaniment`.`nurses` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(45) NOT NULL,
  `age` INT NOT NULL,
  `experience` VARCHAR(45) NOT NULL,
  `rating` DECIMAL(3,2) NOT NULL DEFAULT 0.00,
  `label` JSON NOT NULL,
  `biography` VARCHAR(200) NULL,
  PRIMARY KEY (`id`));

CREATE TABLE `medicalaccompaniment`.`user` (
    id INT PRIMARY KEY AUTO_INCREMENT COMMENT '用户ID',
    username VARCHAR(50) UNIQUE NOT NULL COMMENT '用户名',
    password VARCHAR(100) NOT NULL COMMENT '密码',
    name VARCHAR(50) NOT NULL COMMENT '姓名',
    phone VARCHAR(20) NOT NULL COMMENT '手机号',
    address VARCHAR(100) NOT NULL COMMENT '地址'
) COMMENT '用户表';


CREATE TABLE `medicalaccompaniment`.`order` (
  `order_id` INT NOT NULL AUTO_INCREMENT,
  `user_id` INT NOT NULL,
  `nurse_id` INT NOT NULL,
  `start_time` DATETIME NOT NULL,
  `end_time` DATETIME NOT NULL,
  `status` VARCHAR(20) NOT NULL DEFAULT '待确认',
  `patient_name` VARCHAR(50) NOT NULL,
  `patient_age` INT NOT NULL,
  `patient_condition` TEXT(100) NULL,
  `address` VARCHAR(100) NOT NULL,
  PRIMARY KEY (`order_id`));

CREATE TABLE `medicalaccompaniment`.`admin` (
  `id` INT NOT NULL,
  `name` VARCHAR(45) NOT NULL,
  `password` VARCHAR(45) NOT NULL,
  PRIMARY KEY (`id`));