use medicalaccompaniment;

-- 向order表添加patient_name字段
ALTER TABLE `order` ADD COLUMN `patient_name` VARCHAR(50) NOT NULL AFTER `status`;