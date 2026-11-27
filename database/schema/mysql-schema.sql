/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;
DROP TABLE IF EXISTS `admin_extension_histories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `admin_extension_histories` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `type` tinyint NOT NULL DEFAULT '1',
  `version` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '0',
  `detail` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `admin_extension_histories_name_index` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `admin_extensions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `admin_extensions` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `version` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '',
  `is_enabled` tinyint NOT NULL DEFAULT '0',
  `options` text COLLATE utf8mb4_unicode_ci,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `admin_extensions_name_unique` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `admin_menu`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `admin_menu` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `parent_id` bigint NOT NULL DEFAULT '0',
  `order` int NOT NULL DEFAULT '0',
  `title` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `icon` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `uri` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `extension` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '',
  `show` tinyint NOT NULL DEFAULT '1',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `admin_permission_menu`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `admin_permission_menu` (
  `permission_id` bigint NOT NULL,
  `menu_id` bigint NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  UNIQUE KEY `admin_permission_menu_permission_id_menu_id_unique` (`permission_id`,`menu_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `admin_permissions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `admin_permissions` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `slug` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `http_method` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `http_path` text COLLATE utf8mb4_unicode_ci,
  `order` int NOT NULL DEFAULT '0',
  `parent_id` bigint NOT NULL DEFAULT '0',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `admin_permissions_slug_unique` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `admin_role_menu`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `admin_role_menu` (
  `role_id` bigint NOT NULL,
  `menu_id` bigint NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  UNIQUE KEY `admin_role_menu_role_id_menu_id_unique` (`role_id`,`menu_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `admin_role_permissions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `admin_role_permissions` (
  `role_id` bigint NOT NULL,
  `permission_id` bigint NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  UNIQUE KEY `admin_role_permissions_role_id_permission_id_unique` (`role_id`,`permission_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `admin_role_users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `admin_role_users` (
  `role_id` bigint NOT NULL,
  `user_id` bigint NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  UNIQUE KEY `admin_role_users_role_id_user_id_unique` (`role_id`,`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `admin_roles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `admin_roles` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `slug` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `admin_roles_slug_unique` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `admin_settings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `admin_settings` (
  `slug` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `value` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `admin_users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `admin_users` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `username` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `avatar` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `remember_token` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `admin_users_username_unique` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `cache`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cache` (
  `key` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `value` mediumtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `expiration` bigint NOT NULL,
  PRIMARY KEY (`key`),
  KEY `cache_expiration_index` (`expiration`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `cache_locks`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cache_locks` (
  `key` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `owner` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `expiration` bigint NOT NULL,
  PRIMARY KEY (`key`),
  KEY `cache_locks_expiration_index` (`expiration`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `failed_jobs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `failed_jobs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `uuid` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `connection` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `queue` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `payload` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `exception` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `failed_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `failed_jobs_uuid_unique` (`uuid`),
  KEY `failed_jobs_connection_queue_failed_at_index` (`connection`,`queue`,`failed_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `job_batches`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `job_batches` (
  `id` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `name` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `total_jobs` int NOT NULL,
  `pending_jobs` int NOT NULL,
  `failed_jobs` int NOT NULL,
  `failed_job_ids` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `options` mediumtext COLLATE utf8mb4_unicode_ci,
  `cancelled_at` int DEFAULT NULL,
  `created_at` int NOT NULL,
  `finished_at` int DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `jobs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `jobs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `queue` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `payload` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `attempts` smallint unsigned NOT NULL,
  `reserved_at` int unsigned DEFAULT NULL,
  `available_at` int unsigned NOT NULL,
  `created_at` int unsigned NOT NULL,
  PRIMARY KEY (`id`),
  KEY `jobs_queue_index` (`queue`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `media_deleted_files`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `media_deleted_files` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `path` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '被软删除的文件相对路径',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `media_deleted_files_path_unique` (`path`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `migrations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `migrations` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `migration` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `batch` int NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `password_reset_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `password_reset_tokens` (
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `token` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `personal_access_tokens`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `personal_access_tokens` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `tokenable_type` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `tokenable_id` bigint unsigned NOT NULL,
  `name` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `token` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL,
  `abilities` text COLLATE utf8mb4_unicode_ci,
  `last_used_at` timestamp NULL DEFAULT NULL,
  `expires_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `personal_access_tokens_token_unique` (`token`),
  KEY `personal_access_tokens_tokenable_type_tokenable_id_index` (`tokenable_type`,`tokenable_id`),
  KEY `personal_access_tokens_expires_at_index` (`expires_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `sessions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sessions` (
  `id` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` bigint unsigned DEFAULT NULL,
  `ip_address` varchar(45) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `user_agent` text COLLATE utf8mb4_unicode_ci,
  `payload` longtext COLLATE utf8mb4_unicode_ci NOT NULL,
  `last_activity` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `sessions_user_id_index` (`user_id`),
  KEY `sessions_last_activity_index` (`last_activity`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `sys_agreements`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sys_agreements` (
  `id` int NOT NULL AUTO_INCREMENT COMMENT 'ID',
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '' COMMENT '标题',
  `content` longtext COLLATE utf8mb4_unicode_ci COMMENT '内容',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='协议配置管理';
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `sys_app_versions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sys_app_versions` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT 'ID',
  `app_key` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '端：android/ios/harmony（对应 config/business.php 的 app_version.platforms key）',
  `version` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '' COMMENT '版本号（文本），如 1.2.3',
  `version_code` int unsigned NOT NULL COMMENT '版本号（纯数字），用于版本比较，同端唯一',
  `description` longtext COLLATE utf8mb4_unicode_ci COMMENT '版本说明（富文本内容）',
  `wgt` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'wgt 热更新包路径（不区分端）',
  `apk` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT 'Android 安装包路径',
  `ios_store_url` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '应用商店链接（iOS=App Store，harmony=华为应用市场）',
  `harmony_store_url` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `force_update` tinyint(1) NOT NULL DEFAULT '0' COMMENT '是否强制更新：1是 0否',
  `is_show` tinyint(1) NOT NULL DEFAULT '1' COMMENT '是否发布（API端是否展示）：1显示 0隐藏',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `sys_app_versions_app_key_version_code_unique` (`app_key`,`version_code`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='App 版本管理表';
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `sys_article_categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sys_article_categories` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT 'ID',
  `name` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '' COMMENT '分类名称',
  `image` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '分类图片',
  `sort` int NOT NULL DEFAULT '0' COMMENT '排序值，数值越小越靠前',
  `is_show` tinyint(1) NOT NULL DEFAULT '1' COMMENT '是否显示（API端是否展示）：1显示 0隐藏',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL COMMENT '删除时间',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='文章分类表';
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `sys_articles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sys_articles` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT 'ID',
  `category_id` int unsigned NOT NULL COMMENT '分类ID',
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '' COMMENT '标题',
  `author` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '' COMMENT '作者',
  `image` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '封面图片',
  `summary` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '简介',
  `keywords` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '关键词',
  `content` longtext COLLATE utf8mb4_unicode_ci COMMENT '正文（富文本内容）',
  `status` tinyint NOT NULL DEFAULT '0' COMMENT '状态：0草稿 1发布',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL COMMENT '删除时间',
  PRIMARY KEY (`id`),
  KEY `sys_articles_category_id_index` (`category_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='文章表';
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `sys_banners`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sys_banners` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT 'ID',
  `position` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'home' COMMENT '位置标识（对应 config/business.php 的 banner.positions key）',
  `image` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '图片',
  `link_type` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'none' COMMENT '关联类型（对应 config/business.php 的 banner.link_types key：none-无关联 link-外链 internal-内链 article-文章）',
  `link_value` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '关联数据（外链=URL，内链=内链标识，文章=文章ID）',
  `sort` int NOT NULL DEFAULT '0' COMMENT '排序值，数值越小越靠前',
  `is_show` tinyint(1) NOT NULL DEFAULT '1' COMMENT '是否显示：1显示 0隐藏',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL COMMENT '删除时间',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='轮播图表';
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `sys_config_categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sys_config_categories` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT 'ID',
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '' COMMENT '分类名称',
  `sort` int NOT NULL DEFAULT '0' COMMENT '排序值，数值越小越靠前',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='配置分类表';
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `sys_configs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sys_configs` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT 'ID',
  `category_id` int unsigned NOT NULL COMMENT '分类ID',
  `key` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '配置键名（英文唯一标识，如 alipay_app_key）',
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '' COMMENT '配置项显示名称（如 支付宝AppKey）',
  `type` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'text' COMMENT '表单类型（对应 ConfigType enum）',
  `options` json DEFAULT NULL COMMENT '选项数据（仅 radio/checkbox/select 用），格式 [{"key":"1","value":"选项1"}]',
  `allowed_extensions` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '允许的文件扩展名（仅 file 类型用），逗号分隔如 jpg,png,pdf',
  `value` longtext COLLATE utf8mb4_unicode_ci COMMENT '配置值（多选类型存JSON数组，其他存字符串）',
  `is_editable` tinyint NOT NULL DEFAULT '1' COMMENT '是否在公开编辑页展示：0否 1是',
  `description` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '配置项说明（编辑页字段下方灰色提示文字）',
  `sort` int NOT NULL DEFAULT '0' COMMENT '排序值，数值越小越靠前',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `sys_configs_key_unique` (`key`),
  KEY `sys_configs_category_id_index` (`category_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='系统配置项表';
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `sys_faq_categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sys_faq_categories` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT 'ID',
  `name` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '' COMMENT '分类名称',
  `sort` int NOT NULL DEFAULT '0' COMMENT '排序值，数值越小越靠前',
  `is_show` tinyint(1) NOT NULL DEFAULT '1' COMMENT '是否显示（API端是否展示）：1显示 0隐藏',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL COMMENT '删除时间',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='常见问题分类表';
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `sys_faq_questions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sys_faq_questions` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT 'ID',
  `category_id` int unsigned NOT NULL COMMENT '分类ID',
  `question` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '' COMMENT '问题',
  `answer` longtext COLLATE utf8mb4_unicode_ci COMMENT '答案（富文本内容，UEditor 存储）',
  `sort` int NOT NULL DEFAULT '0' COMMENT '排序值，数值越小越靠前',
  `is_show` tinyint(1) NOT NULL DEFAULT '1' COMMENT '是否显示（API端是否展示）：1显示 0隐藏',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL COMMENT '删除时间',
  PRIMARY KEY (`id`),
  KEY `sys_faq_questions_category_id_index` (`category_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='常见问题表';
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `sys_notice_reads`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sys_notice_reads` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT 'ID',
  `notice_id` int unsigned NOT NULL COMMENT '公告ID',
  `user_id` bigint unsigned NOT NULL COMMENT '用户ID',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `sys_notice_reads_notice_id_user_id_unique` (`notice_id`,`user_id`),
  KEY `sys_notice_reads_notice_id_index` (`notice_id`),
  KEY `sys_notice_reads_user_id_index` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='公告已读记录表';
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `sys_notices`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sys_notices` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT 'ID',
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '' COMMENT '标题',
  `image` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '封面图',
  `content` longtext COLLATE utf8mb4_unicode_ci COMMENT '内容（富文本）',
  `status` tinyint NOT NULL DEFAULT '0' COMMENT '状态：0草稿 1发布',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='公告表';
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `user_feedbacks`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_feedbacks` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT 'ID',
  `user_id` bigint unsigned NOT NULL COMMENT '提交用户ID（关联 users.id）',
  `title` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '' COMMENT '标题',
  `content` text COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '反馈内容',
  `images` json DEFAULT NULL COMMENT '图片URL数组（最多9张，格式 ["url1","url2"]）',
  `contact_name` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '' COMMENT '联系人姓名',
  `contact_phone` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '' COMMENT '联系电话',
  `status` tinyint NOT NULL DEFAULT '0' COMMENT '状态：0待处理 1处理中 2处理完成 3搁置',
  `handler_id` bigint unsigned DEFAULT NULL COMMENT '处理人ID（关联 admin_users.id）',
  `handled_at` timestamp NULL DEFAULT NULL COMMENT '处理时间（结案时间）',
  `reply` text COLLATE utf8mb4_unicode_ci COMMENT '对用户回复',
  `replied_at` timestamp NULL DEFAULT NULL COMMENT '回复时间',
  `admin_remark` text COLLATE utf8mb4_unicode_ci COMMENT '对内备注',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  `deleted_at` timestamp NULL DEFAULT NULL COMMENT '删除时间',
  PRIMARY KEY (`id`),
  KEY `user_feedbacks_user_id_index` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='意见反馈表';
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `user_message_reads`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_message_reads` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT 'ID',
  `message_id` bigint unsigned NOT NULL COMMENT '消息ID（关联 user_messages.id）',
  `user_id` bigint unsigned NOT NULL COMMENT '用户ID（关联 users.id）',
  `is_read` tinyint NOT NULL DEFAULT '0' COMMENT '是否已读：0未读 1已读',
  `read_at` timestamp NULL DEFAULT NULL COMMENT '阅读时间',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_message_reads_message_id_user_id_unique` (`message_id`,`user_id`),
  KEY `user_message_reads_message_id_index` (`message_id`),
  KEY `user_message_reads_user_id_index` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='消息已读关联表';
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `user_messages`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_messages` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT COMMENT 'ID',
  `type` tinyint NOT NULL COMMENT '消息类型：1系统 2订单',
  `title` varchar(200) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '消息标题',
  `image` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '消息图片（单张）',
  `content` text COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '消息内容',
  `target_type` tinyint NOT NULL COMMENT '目标用户类型：0自定义选择 1全部用户',
  `status` tinyint NOT NULL DEFAULT '0' COMMENT '状态：0草稿 1已发送 2已撤回',
  `is_system_generated` tinyint NOT NULL DEFAULT '0' COMMENT '是否系统自动生成：0否 1是',
  `relation_type` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '关联类型（如 order、feedback）',
  `relation_id` bigint unsigned DEFAULT NULL COMMENT '关联ID',
  `relation_user_id` bigint unsigned DEFAULT NULL COMMENT '关联信息所属用户ID',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `user_messages_status_index` (`status`),
  KEY `user_messages_target_type_index` (`target_type`),
  KEY `user_messages_type_index` (`type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='系统消息表';
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `user_oauths`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_oauths` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT 'ID',
  `user_id` bigint unsigned NOT NULL COMMENT '用户ID',
  `type` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '三方类型：wechat_mini-微信小程序 wechat_mp-微信公众号 wechat_app-微信APP apple-苹果 other-其他',
  `openid` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '三方openid',
  `session_key` varchar(64) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '小程序session_key（用于手机号解密）',
  `unionid` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '三方unionid',
  `nickname` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '三方昵称',
  `avatar` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '三方头像',
  `raw` json DEFAULT NULL COMMENT '三方原始资料',
  `created_at` timestamp NULL DEFAULT NULL COMMENT '创建时间',
  `updated_at` timestamp NULL DEFAULT NULL COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_oauths_type_openid_unique` (`type`,`openid`),
  KEY `user_oauths_user_id_index` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户三方登录资料表';
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `user_wallet_records`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_wallet_records` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT 'ID',
  `user_id` bigint unsigned NOT NULL COMMENT '用户ID',
  `currency` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '币种标识',
  `amount` decimal(18,2) NOT NULL COMMENT '流水金额（正数=入账，负数=出账）',
  `before_balance` decimal(18,2) NOT NULL COMMENT '记录前余额',
  `after_balance` decimal(18,2) NOT NULL COMMENT '记录后余额',
  `type` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '流水类型（业务key，如 recharge/consume/refund）',
  `remark` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '说明',
  `ref1` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '关联数据1（如订单号）',
  `ref2` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '关联数据2',
  `created_at` timestamp NULL DEFAULT NULL COMMENT '流水时间',
  PRIMARY KEY (`id`),
  KEY `user_wallet_records_user_id_index` (`user_id`),
  KEY `user_wallet_records_currency_index` (`currency`),
  KEY `user_wallet_records_type_index` (`type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户钱包流水记录表';
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `user_wallets`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_wallets` (
  `id` int unsigned NOT NULL AUTO_INCREMENT COMMENT 'ID',
  `user_id` bigint unsigned NOT NULL COMMENT '用户ID',
  `currency` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '币种标识（对应 config/wallet.php 的 key）',
  `balance` decimal(18,2) NOT NULL DEFAULT '0.00' COMMENT '当前余额',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_wallets_user_id_currency_unique` (`user_id`,`currency`),
  KEY `user_wallets_user_id_index` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户钱包余额表';
/*!40101 SET character_set_client = @saved_cs_client */;
DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` bigint unsigned NOT NULL COMMENT 'ID',
  `account` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '登录账号',
  `phone` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '手机号',
  `email` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '邮箱',
  `password` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '密码',
  `nickname` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '昵称',
  `avatar` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '头像',
  `signature` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '个性签名',
  `gender` tinyint NOT NULL DEFAULT '0' COMMENT '性别：0未知 1男 2女',
  `birthday` date DEFAULT NULL COMMENT '生日',
  `status` tinyint NOT NULL DEFAULT '1' COMMENT '状态：1正常 0禁用',
  `phone_verified_at` timestamp NULL DEFAULT NULL COMMENT '手机号验证时间',
  `email_verified_at` timestamp NULL DEFAULT NULL COMMENT '邮箱验证时间',
  `remember_token` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL COMMENT '记住登录令牌',
  `created_at` timestamp NULL DEFAULT NULL COMMENT '创建时间',
  `updated_at` timestamp NULL DEFAULT NULL COMMENT '更新时间',
  `deleted_at` timestamp NULL DEFAULT NULL COMMENT '删除时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `users_account_unique` (`account`),
  UNIQUE KEY `users_phone_unique` (`phone`),
  UNIQUE KEY `users_email_unique` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;


-- 基础数据基线结束
INSERT INTO `admin_extensions` (`id`, `name`, `version`, `is_enabled`, `options`, `created_at`, `updated_at`) VALUES (1,'jatdung.media-manager','3.0.3',1,'[]',NULL,'2026-08-11 17:50:13');
INSERT INTO `admin_extensions` (`id`, `name`, `version`, `is_enabled`, `options`, `created_at`, `updated_at`) VALUES (2,'weiaibaicai.ueditor','1.0.2',1,'[]',NULL,'2026-08-11 18:20:27');
INSERT INTO `admin_extensions` (`id`, `name`, `version`, `is_enabled`, `options`, `created_at`, `updated_at`) VALUES (3,'pstldz.dcat-admin-grid-sotrable','1.0.0',1,'[]',NULL,'2026-08-11 19:09:44');
INSERT INTO `admin_extension_histories` (`id`, `name`, `type`, `version`, `detail`, `created_at`, `updated_at`) VALUES (1,'jatdung.media-manager',1,'3.0.1','修复 bug','2026-08-11 17:50:13','2026-08-11 17:50:13');
INSERT INTO `admin_extension_histories` (`id`, `name`, `type`, `version`, `detail`, `created_at`, `updated_at`) VALUES (2,'jatdung.media-manager',1,'3.0.2','修复 bug','2026-08-11 17:50:13','2026-08-11 17:50:13');
INSERT INTO `admin_extension_histories` (`id`, `name`, `type`, `version`, `detail`, `created_at`, `updated_at`) VALUES (3,'jatdung.media-manager',1,'3.0.3','修复复制按钮的 toast bug','2026-08-11 17:50:13','2026-08-11 17:50:13');
INSERT INTO `admin_menu` (`id`, `parent_id`, `order`, `title`, `icon`, `uri`, `extension`, `show`, `created_at`, `updated_at`) VALUES (1,0,1,'Index','feather icon-bar-chart-2','/','',1,'2026-07-15 22:24:51',NULL);
INSERT INTO `admin_menu` (`id`, `parent_id`, `order`, `title`, `icon`, `uri`, `extension`, `show`, `created_at`, `updated_at`) VALUES (2,0,2,'Admin','feather icon-settings','','',1,'2026-07-15 22:24:51',NULL);
INSERT INTO `admin_menu` (`id`, `parent_id`, `order`, `title`, `icon`, `uri`, `extension`, `show`, `created_at`, `updated_at`) VALUES (3,2,3,'Admin Users',NULL,'auth/users','',1,'2026-07-15 22:24:51','2026-08-11 22:14:51');
INSERT INTO `admin_menu` (`id`, `parent_id`, `order`, `title`, `icon`, `uri`, `extension`, `show`, `created_at`, `updated_at`) VALUES (4,2,4,'Roles','','auth/roles','',1,'2026-07-15 22:24:51',NULL);
INSERT INTO `admin_menu` (`id`, `parent_id`, `order`, `title`, `icon`, `uri`, `extension`, `show`, `created_at`, `updated_at`) VALUES (5,2,5,'Permission','','auth/permissions','',1,'2026-07-15 22:24:51',NULL);
INSERT INTO `admin_menu` (`id`, `parent_id`, `order`, `title`, `icon`, `uri`, `extension`, `show`, `created_at`, `updated_at`) VALUES (6,2,6,'Menu','','auth/menu','',1,'2026-07-15 22:24:51',NULL);
INSERT INTO `admin_menu` (`id`, `parent_id`, `order`, `title`, `icon`, `uri`, `extension`, `show`, `created_at`, `updated_at`) VALUES (8,14,9,'Agreements',NULL,'sys/agreements','',1,'2026-07-15 23:50:36','2026-09-08 00:02:20');
INSERT INTO `admin_menu` (`id`, `parent_id`, `order`, `title`, `icon`, `uri`, `extension`, `show`, `created_at`, `updated_at`) VALUES (9,0,15,'Users','fa-users',NULL,'',1,'2026-08-11 17:10:59','2026-09-08 00:02:20');
INSERT INTO `admin_menu` (`id`, `parent_id`, `order`, `title`, `icon`, `uri`, `extension`, `show`, `created_at`, `updated_at`) VALUES (10,9,16,'Users','fa-address-book','user/users','',1,'2026-08-11 17:11:37','2026-09-08 00:02:20');
INSERT INTO `admin_menu` (`id`, `parent_id`, `order`, `title`, `icon`, `uri`, `extension`, `show`, `created_at`, `updated_at`) VALUES (11,0,20,'Media Manager','fa-folder-open','media','jatdung.media-manager',0,'2026-08-11 17:50:13','2026-09-08 02:00:53');
INSERT INTO `admin_menu` (`id`, `parent_id`, `order`, `title`, `icon`, `uri`, `extension`, `show`, `created_at`, `updated_at`) VALUES (12,14,10,'FAQ',NULL,'sys/faq-questions','',1,'2026-08-11 18:58:00','2026-09-08 00:02:20');
INSERT INTO `admin_menu` (`id`, `parent_id`, `order`, `title`, `icon`, `uri`, `extension`, `show`, `created_at`, `updated_at`) VALUES (14,0,7,'systems',NULL,NULL,'',1,'2026-08-11 22:26:55','2026-08-11 22:27:50');
INSERT INTO `admin_menu` (`id`, `parent_id`, `order`, `title`, `icon`, `uri`, `extension`, `show`, `created_at`, `updated_at`) VALUES (15,14,11,'articles',NULL,'sys/articles','',1,'2026-08-12 00:09:39','2026-09-08 00:02:20');
INSERT INTO `admin_menu` (`id`, `parent_id`, `order`, `title`, `icon`, `uri`, `extension`, `show`, `created_at`, `updated_at`) VALUES (16,14,12,'notices',NULL,'sys/notices','',1,'2026-08-12 18:10:39','2026-09-08 00:02:20');
INSERT INTO `admin_menu` (`id`, `parent_id`, `order`, `title`, `icon`, `uri`, `extension`, `show`, `created_at`, `updated_at`) VALUES (17,9,18,'user-wallet-records',NULL,'user/user-wallet-records','',1,'2026-08-12 23:01:44','2026-09-08 02:00:53');
INSERT INTO `admin_menu` (`id`, `parent_id`, `order`, `title`, `icon`, `uri`, `extension`, `show`, `created_at`, `updated_at`) VALUES (18,14,13,'banners',NULL,'sys/banners','',1,'2026-08-13 01:45:24','2026-09-08 00:02:20');
INSERT INTO `admin_menu` (`id`, `parent_id`, `order`, `title`, `icon`, `uri`, `extension`, `show`, `created_at`, `updated_at`) VALUES (19,14,14,'app-versions',NULL,'sys/app-versions','',1,'2026-08-25 03:36:59','2026-09-08 00:02:20');
INSERT INTO `admin_menu` (`id`, `parent_id`, `order`, `title`, `icon`, `uri`, `extension`, `show`, `created_at`, `updated_at`) VALUES (20,14,8,'配置管理','feather icon-settings','sys/config-editor','',1,'2026-09-07 22:50:24','2026-09-08 00:02:20');
INSERT INTO `admin_menu` (`id`, `parent_id`, `order`, `title`, `icon`, `uri`, `extension`, `show`, `created_at`, `updated_at`) VALUES (22,0,19,'意见反馈','feather icon-message-square','feedback','',1,'2026-09-08 00:01:54','2026-09-08 02:00:53');
INSERT INTO `admin_menu` (`id`, `parent_id`, `order`, `title`, `icon`, `uri`, `extension`, `show`, `created_at`, `updated_at`) VALUES (23,9,17,'消息管理','feather icon-message-circle','messages','',1,'2026-09-08 01:41:24','2026-09-08 02:00:53');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (1,'Auth management','auth-management','','',1,0,'2026-07-15 22:24:51',NULL);
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (2,'Admin Users','users','','/auth/users*',2,1,'2026-07-15 22:24:51','2026-08-11 23:06:28');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (3,'Roles','roles','','/auth/roles*',3,1,'2026-07-15 22:24:51',NULL);
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (4,'Permissions','permissions','','/auth/permissions*',4,1,'2026-07-15 22:24:51',NULL);
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (5,'Menu','menu','','/auth/menu*',5,1,'2026-07-15 22:24:51',NULL);
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (6,'Extension','extension','','/auth/extensions*',6,1,'2026-07-15 22:24:51',NULL);
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (7,'协议配置管理','sys-agreements','','',319,31,'2026-08-11 23:26:26','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (8,'列表','sys-agreements.list','GET','/sys/agreements',320,7,'2026-08-11 23:27:38','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (9,'查看','sys-agreements.view','GET','/sys/agreements/*',321,7,'2026-08-11 23:28:30','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (10,'新增','sys-agreements.create','GET,POST','/sys/agreements,/sys/agreements/create',322,7,'2026-08-11 23:31:01','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (11,'编辑','sys-agreements.edit','GET,PUT,PATCH','/sys/agreements/*,/sys/agreements/*/edit',323,7,'2026-08-11 23:32:22','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (12,'删除','sys-agreements.delete','DELETE','/sys/agreements/*',324,7,'2026-08-11 23:33:20','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (13,'用户管理','user-users','','',378,0,'2026-08-11 23:47:37','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (14,'列表','user-users.list','GET','/user/users',379,13,'2026-08-11 23:47:37','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (15,'查看','user-users.view','GET','/user/users/*',380,13,'2026-08-11 23:47:37','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (16,'新增','user-users.create','GET,POST','/user/users,/user/users/create',381,13,'2026-08-11 23:47:37','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (17,'编辑','user-users.edit','GET,PUT,PATCH','/user/users/*,/user/users/*/edit',382,13,'2026-08-11 23:47:37','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (18,'删除','user-users.delete','DELETE','/user/users/*',383,13,'2026-08-11 23:47:37','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (19,'常见问题管理','sys-faq-questions','','',325,31,'2026-08-11 23:47:37','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (20,'列表','sys-faq-questions.list','GET','/sys/faq-questions',326,19,'2026-08-11 23:47:37','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (21,'查看','sys-faq-questions.view','GET','/sys/faq-questions/*',327,19,'2026-08-11 23:47:37','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (22,'新增','sys-faq-questions.create','GET,POST','/sys/faq-questions,/sys/faq-questions/create',328,19,'2026-08-11 23:47:37','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (23,'编辑','sys-faq-questions.edit','GET,PUT,PATCH','/sys/faq-questions/*,/sys/faq-questions/*/edit',329,19,'2026-08-11 23:47:37','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (24,'删除','sys-faq-questions.delete','DELETE','/sys/faq-questions/*',330,19,'2026-08-11 23:47:37','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (25,'常见问题分类管理','sys-faq-categories','','',331,19,'2026-08-11 23:47:37','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (26,'列表','sys-faq-categories.list','GET','/sys/faq-categories',332,25,'2026-08-11 23:47:37','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (27,'查看','sys-faq-categories.view','GET','/sys/faq-categories/*',333,25,'2026-08-11 23:47:37','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (28,'新增','sys-faq-categories.create','GET,POST','/sys/faq-categories,/sys/faq-categories/create',334,25,'2026-08-11 23:47:37','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (29,'编辑','sys-faq-categories.edit','GET,PUT,PATCH','/sys/faq-categories/*,/sys/faq-categories/*/edit',335,25,'2026-08-11 23:47:37','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (30,'删除','sys-faq-categories.delete','DELETE','/sys/faq-categories/*',336,25,'2026-08-11 23:47:37','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (31,'系统管理','sys','','',7,0,'2026-08-11 23:49:31','2026-08-25 02:30:25');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (32,'轮播图管理','sys-banners','','',313,31,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (33,'列表','sys-banners.list','GET','/sys/banners',314,32,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (34,'查看','sys-banners.view','GET','/sys/banners/*',315,32,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (35,'新增','sys-banners.create','GET,POST','/sys/banners,/sys/banners/create',316,32,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (36,'编辑','sys-banners.edit','GET,PUT,PATCH','/sys/banners/*,/sys/banners/*/edit',317,32,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (37,'删除','sys-banners.delete','DELETE','/sys/banners/*',318,32,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (38,'文章管理','sys-articles','','',337,31,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (39,'列表','sys-articles.list','GET','/sys/articles',338,38,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (40,'查看','sys-articles.view','GET','/sys/articles/*',339,38,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (41,'新增','sys-articles.create','GET,POST','/sys/articles,/sys/articles/create',340,38,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (42,'编辑','sys-articles.edit','GET,PUT,PATCH','/sys/articles/*,/sys/articles/*/edit',341,38,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (43,'删除','sys-articles.delete','DELETE','/sys/articles/*',342,38,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (44,'文章分类管理','sys-article-categories','','',343,38,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (45,'列表','sys-article-categories.list','GET','/sys/article-categories',344,44,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (46,'查看','sys-article-categories.view','GET','/sys/article-categories/*',345,44,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (47,'新增','sys-article-categories.create','GET,POST','/sys/article-categories,/sys/article-categories/create',346,44,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (48,'编辑','sys-article-categories.edit','GET,PUT,PATCH','/sys/article-categories/*,/sys/article-categories/*/edit',347,44,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (49,'删除','sys-article-categories.delete','DELETE','/sys/article-categories/*',348,44,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (50,'公告管理','sys-notices','','',349,31,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (51,'列表','sys-notices.list','GET','/sys/notices',350,50,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (52,'查看','sys-notices.view','GET','/sys/notices/*',351,50,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (53,'新增','sys-notices.create','GET,POST','/sys/notices,/sys/notices/create',352,50,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (54,'编辑','sys-notices.edit','GET,PUT,PATCH','/sys/notices/*,/sys/notices/*/edit',353,50,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (55,'删除','sys-notices.delete','DELETE','/sys/notices/*',354,50,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (56,'公告阅读记录','sys-notice-reads','','',355,50,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (57,'列表','sys-notice-reads.list','GET','/sys/notice-reads',356,56,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (58,'APP 版本管理','sys-app-versions','','',357,31,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (59,'列表','sys-app-versions.list','GET','/sys/app-versions',358,58,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (60,'查看','sys-app-versions.view','GET','/sys/app-versions/*',359,58,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (61,'新增','sys-app-versions.create','GET,POST','/sys/app-versions,/sys/app-versions/create',360,58,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (62,'编辑','sys-app-versions.edit','GET,PUT,PATCH','/sys/app-versions/*,/sys/app-versions/*/edit',361,58,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (63,'删除','sys-app-versions.delete','DELETE','/sys/app-versions/*',362,58,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (64,'配置管理器','sys-config-editor','','',363,31,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (65,'列表','sys-config-editor.list','GET','/sys/config-editor',364,64,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (66,'保存','sys-config-editor.save','POST','/sys/config-editor',365,64,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (67,'配置项管理','sys-configs','','',366,64,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (68,'列表','sys-configs.list','GET','/sys/configs',367,67,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (69,'查看','sys-configs.view','GET','/sys/configs/*',368,67,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (70,'新增','sys-configs.create','GET,POST','/sys/configs,/sys/configs/create',369,67,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (71,'编辑','sys-configs.edit','GET,PUT,PATCH','/sys/configs/*,/sys/configs/*/edit',370,67,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (72,'删除','sys-configs.delete','DELETE','/sys/configs/*',371,67,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (73,'配置分类管理','sys-config-categories','','',372,64,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (74,'列表','sys-config-categories.list','GET','/sys/config-categories',373,73,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (75,'查看','sys-config-categories.view','GET','/sys/config-categories/*',374,73,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (76,'新增','sys-config-categories.create','GET,POST','/sys/config-categories,/sys/config-categories/create',375,73,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (77,'编辑','sys-config-categories.edit','GET,PUT,PATCH','/sys/config-categories/*,/sys/config-categories/*/edit',376,73,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (78,'删除','sys-config-categories.delete','DELETE','/sys/config-categories/*',377,73,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (79,'钱包流水','user-wallet-records','','',384,13,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (80,'列表','user-wallet-records.list','GET','/user/user-wallet-records',385,79,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (81,'消息管理','messages','','',386,0,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (82,'列表','messages.list','GET','/messages',387,81,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (83,'查看','messages.view','GET','/messages/*',388,81,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (84,'新增','messages.create','GET,POST','/messages,/messages/create',389,81,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (85,'编辑','messages.edit','GET,PUT,PATCH','/messages/*,/messages/*/edit',390,81,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (86,'删除','messages.delete','DELETE','/messages/*',391,81,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (87,'意见反馈管理','feedback','','',392,0,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (88,'列表','feedback.list','GET','/feedback',393,87,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (89,'查看','feedback.view','GET','/feedback/*',394,87,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (91,'编辑','feedback.edit','GET,PUT,PATCH','/feedback/*,/feedback/*/edit',396,87,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (92,'删除','feedback.delete','DELETE','/feedback/*',397,87,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (93,'公共工具','common-tools','','',398,0,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (94,'媒体库选择器','tool-media-selector','','',399,93,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (95,'列表','tool-media-selector.list','GET','/media-selector/list',400,94,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (96,'上传','tool-media-selector.upload','POST','/media-selector/upload',401,94,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (97,'删除','tool-media-selector.delete','POST','/media-selector/delete',402,94,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (98,'富文本上传','tool-rich-editor','','',403,93,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (99,'上传','tool-rich-editor.upload','POST','/rich-editor/upload',404,98,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (100,'回收站操作','tool-recycled','','',405,93,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (101,'恢复/销毁','tool-recycled.handle','POST','/recycled/*',406,100,'2026-11-27 00:30:41','2026-11-27 00:32:06');
INSERT INTO `admin_permissions` (`id`, `name`, `slug`, `http_method`, `http_path`, `order`, `parent_id`, `created_at`, `updated_at`) VALUES (102,'新增','feedback.create','GET,POST','/feedback,/feedback/create',395,87,'2026-11-27 00:31:50','2026-11-27 00:32:06');
INSERT INTO `admin_permission_menu` (`permission_id`, `menu_id`, `created_at`, `updated_at`) VALUES (2,3,'2026-11-27 00:32:06','2026-11-27 00:32:06');
INSERT INTO `admin_permission_menu` (`permission_id`, `menu_id`, `created_at`, `updated_at`) VALUES (3,4,'2026-11-27 00:32:06','2026-11-27 00:32:06');
INSERT INTO `admin_permission_menu` (`permission_id`, `menu_id`, `created_at`, `updated_at`) VALUES (4,5,'2026-11-27 00:32:06','2026-11-27 00:32:06');
INSERT INTO `admin_permission_menu` (`permission_id`, `menu_id`, `created_at`, `updated_at`) VALUES (5,6,'2026-11-27 00:32:06','2026-11-27 00:32:06');
INSERT INTO `admin_permission_menu` (`permission_id`, `menu_id`, `created_at`, `updated_at`) VALUES (7,8,'2026-11-27 00:32:06','2026-11-27 00:32:06');
INSERT INTO `admin_permission_menu` (`permission_id`, `menu_id`, `created_at`, `updated_at`) VALUES (8,8,'2026-11-27 00:32:06','2026-11-27 00:32:06');
INSERT INTO `admin_permission_menu` (`permission_id`, `menu_id`, `created_at`, `updated_at`) VALUES (9,8,'2026-11-27 00:32:06','2026-11-27 00:32:06');
INSERT INTO `admin_permission_menu` (`permission_id`, `menu_id`, `created_at`, `updated_at`) VALUES (10,8,'2026-11-27 00:32:06','2026-11-27 00:32:06');
INSERT INTO `admin_permission_menu` (`permission_id`, `menu_id`, `created_at`, `updated_at`) VALUES (11,8,'2026-11-27 00:32:06','2026-11-27 00:32:06');
INSERT INTO `admin_permission_menu` (`permission_id`, `menu_id`, `created_at`, `updated_at`) VALUES (12,8,'2026-11-27 00:32:06','2026-11-27 00:32:06');
INSERT INTO `admin_permission_menu` (`permission_id`, `menu_id`, `created_at`, `updated_at`) VALUES (13,10,'2026-11-27 00:32:06','2026-11-27 00:32:06');
INSERT INTO `admin_permission_menu` (`permission_id`, `menu_id`, `created_at`, `updated_at`) VALUES (14,10,'2026-11-27 00:32:06','2026-11-27 00:32:06');
INSERT INTO `admin_permission_menu` (`permission_id`, `menu_id`, `created_at`, `updated_at`) VALUES (15,10,'2026-11-27 00:32:06','2026-11-27 00:32:06');
INSERT INTO `admin_permission_menu` (`permission_id`, `menu_id`, `created_at`, `updated_at`) VALUES (16,10,'2026-11-27 00:32:06','2026-11-27 00:32:06');
INSERT INTO `admin_permission_menu` (`permission_id`, `menu_id`, `created_at`, `updated_at`) VALUES (17,10,'2026-11-27 00:32:06','2026-11-27 00:32:06');
INSERT INTO `admin_permission_menu` (`permission_id`, `menu_id`, `created_at`, `updated_at`) VALUES (18,10,'2026-11-27 00:32:06','2026-11-27 00:32:06');
INSERT INTO `admin_permission_menu` (`permission_id`, `menu_id`, `created_at`, `updated_at`) VALUES (19,12,'2026-11-27 00:32:06','2026-11-27 00:32:06');
INSERT INTO `admin_permission_menu` (`permission_id`, `menu_id`, `created_at`, `updated_at`) VALUES (20,12,'2026-11-27 00:32:06','2026-11-27 00:32:06');
INSERT INTO `admin_permission_menu` (`permission_id`, `menu_id`, `created_at`, `updated_at`) VALUES (21,12,'2026-11-27 00:32:06','2026-11-27 00:32:06');
INSERT INTO `admin_permission_menu` (`permission_id`, `menu_id`, `created_at`, `updated_at`) VALUES (22,12,'2026-11-27 00:32:06','2026-11-27 00:32:06');
INSERT INTO `admin_permission_menu` (`permission_id`, `menu_id`, `created_at`, `updated_at`) VALUES (23,12,'2026-11-27 00:32:06','2026-11-27 00:32:06');
INSERT INTO `admin_permission_menu` (`permission_id`, `menu_id`, `created_at`, `updated_at`) VALUES (24,12,'2026-11-27 00:32:06','2026-11-27 00:32:06');
INSERT INTO `admin_permission_menu` (`permission_id`, `menu_id`, `created_at`, `updated_at`) VALUES (32,18,'2026-11-27 00:32:06','2026-11-27 00:32:06');
INSERT INTO `admin_permission_menu` (`permission_id`, `menu_id`, `created_at`, `updated_at`) VALUES (33,18,'2026-11-27 00:32:06','2026-11-27 00:32:06');
INSERT INTO `admin_permission_menu` (`permission_id`, `menu_id`, `created_at`, `updated_at`) VALUES (34,18,'2026-11-27 00:32:06','2026-11-27 00:32:06');
INSERT INTO `admin_permission_menu` (`permission_id`, `menu_id`, `created_at`, `updated_at`) VALUES (35,18,'2026-11-27 00:32:06','2026-11-27 00:32:06');
INSERT INTO `admin_permission_menu` (`permission_id`, `menu_id`, `created_at`, `updated_at`) VALUES (36,18,'2026-11-27 00:32:06','2026-11-27 00:32:06');
INSERT INTO `admin_permission_menu` (`permission_id`, `menu_id`, `created_at`, `updated_at`) VALUES (37,18,'2026-11-27 00:32:06','2026-11-27 00:32:06');
INSERT INTO `admin_permission_menu` (`permission_id`, `menu_id`, `created_at`, `updated_at`) VALUES (38,15,'2026-11-27 00:32:06','2026-11-27 00:32:06');
INSERT INTO `admin_permission_menu` (`permission_id`, `menu_id`, `created_at`, `updated_at`) VALUES (39,15,'2026-11-27 00:32:06','2026-11-27 00:32:06');
INSERT INTO `admin_permission_menu` (`permission_id`, `menu_id`, `created_at`, `updated_at`) VALUES (40,15,'2026-11-27 00:32:06','2026-11-27 00:32:06');
INSERT INTO `admin_permission_menu` (`permission_id`, `menu_id`, `created_at`, `updated_at`) VALUES (41,15,'2026-11-27 00:32:06','2026-11-27 00:32:06');
INSERT INTO `admin_permission_menu` (`permission_id`, `menu_id`, `created_at`, `updated_at`) VALUES (42,15,'2026-11-27 00:32:06','2026-11-27 00:32:06');
INSERT INTO `admin_permission_menu` (`permission_id`, `menu_id`, `created_at`, `updated_at`) VALUES (43,15,'2026-11-27 00:32:06','2026-11-27 00:32:06');
INSERT INTO `admin_permission_menu` (`permission_id`, `menu_id`, `created_at`, `updated_at`) VALUES (50,16,'2026-11-27 00:32:06','2026-11-27 00:32:06');
INSERT INTO `admin_permission_menu` (`permission_id`, `menu_id`, `created_at`, `updated_at`) VALUES (51,16,'2026-11-27 00:32:06','2026-11-27 00:32:06');
INSERT INTO `admin_permission_menu` (`permission_id`, `menu_id`, `created_at`, `updated_at`) VALUES (52,16,'2026-11-27 00:32:06','2026-11-27 00:32:06');
INSERT INTO `admin_permission_menu` (`permission_id`, `menu_id`, `created_at`, `updated_at`) VALUES (53,16,'2026-11-27 00:32:06','2026-11-27 00:32:06');
INSERT INTO `admin_permission_menu` (`permission_id`, `menu_id`, `created_at`, `updated_at`) VALUES (54,16,'2026-11-27 00:32:06','2026-11-27 00:32:06');
INSERT INTO `admin_permission_menu` (`permission_id`, `menu_id`, `created_at`, `updated_at`) VALUES (55,16,'2026-11-27 00:32:06','2026-11-27 00:32:06');
INSERT INTO `admin_permission_menu` (`permission_id`, `menu_id`, `created_at`, `updated_at`) VALUES (58,19,'2026-11-27 00:32:06','2026-11-27 00:32:06');
INSERT INTO `admin_permission_menu` (`permission_id`, `menu_id`, `created_at`, `updated_at`) VALUES (59,19,'2026-11-27 00:32:06','2026-11-27 00:32:06');
INSERT INTO `admin_permission_menu` (`permission_id`, `menu_id`, `created_at`, `updated_at`) VALUES (60,19,'2026-11-27 00:32:06','2026-11-27 00:32:06');
INSERT INTO `admin_permission_menu` (`permission_id`, `menu_id`, `created_at`, `updated_at`) VALUES (61,19,'2026-11-27 00:32:06','2026-11-27 00:32:06');
INSERT INTO `admin_permission_menu` (`permission_id`, `menu_id`, `created_at`, `updated_at`) VALUES (62,19,'2026-11-27 00:32:06','2026-11-27 00:32:06');
INSERT INTO `admin_permission_menu` (`permission_id`, `menu_id`, `created_at`, `updated_at`) VALUES (63,19,'2026-11-27 00:32:06','2026-11-27 00:32:06');
INSERT INTO `admin_permission_menu` (`permission_id`, `menu_id`, `created_at`, `updated_at`) VALUES (64,20,'2026-11-27 00:32:06','2026-11-27 00:32:06');
INSERT INTO `admin_permission_menu` (`permission_id`, `menu_id`, `created_at`, `updated_at`) VALUES (65,20,'2026-11-27 00:32:06','2026-11-27 00:32:06');
INSERT INTO `admin_permission_menu` (`permission_id`, `menu_id`, `created_at`, `updated_at`) VALUES (66,20,'2026-11-27 00:32:06','2026-11-27 00:32:06');
INSERT INTO `admin_permission_menu` (`permission_id`, `menu_id`, `created_at`, `updated_at`) VALUES (79,17,'2026-11-27 00:32:06','2026-11-27 00:32:06');
INSERT INTO `admin_permission_menu` (`permission_id`, `menu_id`, `created_at`, `updated_at`) VALUES (80,17,'2026-11-27 00:32:06','2026-11-27 00:32:06');
INSERT INTO `admin_permission_menu` (`permission_id`, `menu_id`, `created_at`, `updated_at`) VALUES (81,23,'2026-11-27 00:32:06','2026-11-27 00:32:06');
INSERT INTO `admin_permission_menu` (`permission_id`, `menu_id`, `created_at`, `updated_at`) VALUES (82,23,'2026-11-27 00:32:06','2026-11-27 00:32:06');
INSERT INTO `admin_permission_menu` (`permission_id`, `menu_id`, `created_at`, `updated_at`) VALUES (83,23,'2026-11-27 00:32:06','2026-11-27 00:32:06');
INSERT INTO `admin_permission_menu` (`permission_id`, `menu_id`, `created_at`, `updated_at`) VALUES (84,23,'2026-11-27 00:32:06','2026-11-27 00:32:06');
INSERT INTO `admin_permission_menu` (`permission_id`, `menu_id`, `created_at`, `updated_at`) VALUES (85,23,'2026-11-27 00:32:06','2026-11-27 00:32:06');
INSERT INTO `admin_permission_menu` (`permission_id`, `menu_id`, `created_at`, `updated_at`) VALUES (86,23,'2026-11-27 00:32:06','2026-11-27 00:32:06');
INSERT INTO `admin_permission_menu` (`permission_id`, `menu_id`, `created_at`, `updated_at`) VALUES (87,22,'2026-11-27 00:32:06','2026-11-27 00:32:06');
INSERT INTO `admin_permission_menu` (`permission_id`, `menu_id`, `created_at`, `updated_at`) VALUES (88,22,'2026-11-27 00:32:06','2026-11-27 00:32:06');
INSERT INTO `admin_permission_menu` (`permission_id`, `menu_id`, `created_at`, `updated_at`) VALUES (89,22,'2026-11-27 00:32:06','2026-11-27 00:32:06');
INSERT INTO `admin_permission_menu` (`permission_id`, `menu_id`, `created_at`, `updated_at`) VALUES (91,22,'2026-11-27 00:32:06','2026-11-27 00:32:06');
INSERT INTO `admin_permission_menu` (`permission_id`, `menu_id`, `created_at`, `updated_at`) VALUES (92,22,'2026-11-27 00:32:06','2026-11-27 00:32:06');
INSERT INTO `admin_permission_menu` (`permission_id`, `menu_id`, `created_at`, `updated_at`) VALUES (102,22,'2026-11-27 00:32:06','2026-11-27 00:32:06');
INSERT INTO `admin_role_menu` (`role_id`, `menu_id`, `created_at`, `updated_at`) VALUES (1,1,'2026-08-11 23:05:16','2026-08-11 23:05:16');
INSERT INTO `admin_role_menu` (`role_id`, `menu_id`, `created_at`, `updated_at`) VALUES (1,2,'2026-08-11 23:05:16','2026-08-11 23:05:16');
INSERT INTO `admin_role_menu` (`role_id`, `menu_id`, `created_at`, `updated_at`) VALUES (1,3,'2026-08-11 23:05:16','2026-08-11 23:05:16');
INSERT INTO `admin_role_menu` (`role_id`, `menu_id`, `created_at`, `updated_at`) VALUES (1,4,'2026-08-11 23:05:16','2026-08-11 23:05:16');
INSERT INTO `admin_role_menu` (`role_id`, `menu_id`, `created_at`, `updated_at`) VALUES (1,5,'2026-08-11 23:05:16','2026-08-11 23:05:16');
INSERT INTO `admin_role_menu` (`role_id`, `menu_id`, `created_at`, `updated_at`) VALUES (1,6,'2026-08-11 23:05:16','2026-08-11 23:05:16');
INSERT INTO `admin_role_menu` (`role_id`, `menu_id`, `created_at`, `updated_at`) VALUES (1,8,'2026-07-15 23:50:36','2026-07-15 23:50:36');
INSERT INTO `admin_role_menu` (`role_id`, `menu_id`, `created_at`, `updated_at`) VALUES (1,9,'2026-08-11 17:10:59','2026-08-11 17:10:59');
INSERT INTO `admin_role_menu` (`role_id`, `menu_id`, `created_at`, `updated_at`) VALUES (1,10,'2026-08-11 17:11:37','2026-08-11 17:11:37');
INSERT INTO `admin_role_menu` (`role_id`, `menu_id`, `created_at`, `updated_at`) VALUES (1,11,'2026-08-11 23:05:16','2026-08-11 23:05:16');
INSERT INTO `admin_role_menu` (`role_id`, `menu_id`, `created_at`, `updated_at`) VALUES (1,12,'2026-08-11 19:00:00','2026-08-11 19:00:00');
INSERT INTO `admin_role_menu` (`role_id`, `menu_id`, `created_at`, `updated_at`) VALUES (1,14,'2026-08-11 22:26:55','2026-08-11 22:26:55');
INSERT INTO `admin_role_menu` (`role_id`, `menu_id`, `created_at`, `updated_at`) VALUES (1,15,'2026-08-12 00:09:39','2026-08-12 00:09:39');
INSERT INTO `admin_role_menu` (`role_id`, `menu_id`, `created_at`, `updated_at`) VALUES (1,16,'2026-08-12 18:10:39','2026-08-12 18:10:39');
INSERT INTO `admin_role_menu` (`role_id`, `menu_id`, `created_at`, `updated_at`) VALUES (1,17,'2026-08-12 23:01:44','2026-08-12 23:01:44');
INSERT INTO `admin_role_menu` (`role_id`, `menu_id`, `created_at`, `updated_at`) VALUES (1,18,'2026-08-13 01:45:24','2026-08-13 01:45:24');
INSERT INTO `admin_role_menu` (`role_id`, `menu_id`, `created_at`, `updated_at`) VALUES (2,1,'2026-08-11 23:33:46','2026-08-11 23:33:46');
INSERT INTO `admin_role_menu` (`role_id`, `menu_id`, `created_at`, `updated_at`) VALUES (2,2,'2026-08-11 23:33:46','2026-08-11 23:33:46');
INSERT INTO `admin_role_menu` (`role_id`, `menu_id`, `created_at`, `updated_at`) VALUES (2,3,'2026-08-11 23:33:46','2026-08-11 23:33:46');
INSERT INTO `admin_role_menu` (`role_id`, `menu_id`, `created_at`, `updated_at`) VALUES (2,4,'2026-08-11 23:33:46','2026-08-11 23:33:46');
INSERT INTO `admin_role_menu` (`role_id`, `menu_id`, `created_at`, `updated_at`) VALUES (2,5,'2026-08-11 23:33:46','2026-08-11 23:33:46');
INSERT INTO `admin_role_menu` (`role_id`, `menu_id`, `created_at`, `updated_at`) VALUES (2,6,'2026-08-11 23:33:46','2026-08-11 23:33:46');
INSERT INTO `admin_role_menu` (`role_id`, `menu_id`, `created_at`, `updated_at`) VALUES (2,8,'2026-08-11 23:33:46','2026-08-11 23:33:46');
INSERT INTO `admin_role_menu` (`role_id`, `menu_id`, `created_at`, `updated_at`) VALUES (2,9,'2026-08-11 23:33:46','2026-08-11 23:33:46');
INSERT INTO `admin_role_menu` (`role_id`, `menu_id`, `created_at`, `updated_at`) VALUES (2,10,'2026-08-11 23:33:46','2026-08-11 23:33:46');
INSERT INTO `admin_role_menu` (`role_id`, `menu_id`, `created_at`, `updated_at`) VALUES (2,11,'2026-08-11 23:33:46','2026-08-11 23:33:46');
INSERT INTO `admin_role_menu` (`role_id`, `menu_id`, `created_at`, `updated_at`) VALUES (2,12,'2026-08-11 23:33:46','2026-08-11 23:33:46');
INSERT INTO `admin_role_menu` (`role_id`, `menu_id`, `created_at`, `updated_at`) VALUES (2,14,'2026-08-11 23:33:46','2026-08-11 23:33:46');
INSERT INTO `admin_role_permissions` (`role_id`, `permission_id`, `created_at`, `updated_at`) VALUES (1,2,'2026-08-11 23:05:16','2026-08-11 23:05:16');
INSERT INTO `admin_role_permissions` (`role_id`, `permission_id`, `created_at`, `updated_at`) VALUES (1,3,'2026-08-11 23:05:16','2026-08-11 23:05:16');
INSERT INTO `admin_role_permissions` (`role_id`, `permission_id`, `created_at`, `updated_at`) VALUES (1,4,'2026-08-11 23:05:16','2026-08-11 23:05:16');
INSERT INTO `admin_role_permissions` (`role_id`, `permission_id`, `created_at`, `updated_at`) VALUES (1,5,'2026-08-11 23:05:16','2026-08-11 23:05:16');
INSERT INTO `admin_role_permissions` (`role_id`, `permission_id`, `created_at`, `updated_at`) VALUES (1,6,'2026-08-11 23:05:16','2026-08-11 23:05:16');
INSERT INTO `admin_role_permissions` (`role_id`, `permission_id`, `created_at`, `updated_at`) VALUES (2,2,'2026-08-11 23:33:46','2026-08-11 23:33:46');
INSERT INTO `admin_role_permissions` (`role_id`, `permission_id`, `created_at`, `updated_at`) VALUES (2,3,'2026-08-11 23:33:46','2026-08-11 23:33:46');
INSERT INTO `admin_role_permissions` (`role_id`, `permission_id`, `created_at`, `updated_at`) VALUES (2,4,'2026-08-11 23:33:46','2026-08-11 23:33:46');
INSERT INTO `admin_role_permissions` (`role_id`, `permission_id`, `created_at`, `updated_at`) VALUES (2,5,'2026-08-11 23:33:46','2026-08-11 23:33:46');
INSERT INTO `admin_role_permissions` (`role_id`, `permission_id`, `created_at`, `updated_at`) VALUES (2,6,'2026-08-11 23:33:46','2026-08-11 23:33:46');
INSERT INTO `admin_role_permissions` (`role_id`, `permission_id`, `created_at`, `updated_at`) VALUES (2,8,'2026-08-11 23:44:49','2026-08-11 23:44:49');
INSERT INTO `admin_role_permissions` (`role_id`, `permission_id`, `created_at`, `updated_at`) VALUES (2,11,'2026-08-11 23:44:49','2026-08-11 23:44:49');
INSERT INTO `admin_role_users` (`role_id`, `user_id`, `created_at`, `updated_at`) VALUES (1,1,'2026-07-15 22:24:51','2026-07-15 22:24:51');
INSERT INTO `admin_role_users` (`role_id`, `user_id`, `created_at`, `updated_at`) VALUES (2,2,'2026-08-11 23:34:03','2026-08-11 23:34:03');
INSERT INTO `admin_roles` (`id`, `name`, `slug`, `created_at`, `updated_at`) VALUES (1,'Administrator','administrator','2026-07-15 22:24:51','2026-08-11 23:05:16');
INSERT INTO `admin_roles` (`id`, `name`, `slug`, `created_at`, `updated_at`) VALUES (2,'测试','test','2026-08-11 23:33:46','2026-08-11 23:33:46');
INSERT INTO `admin_users` (`id`, `username`, `password`, `name`, `avatar`, `remember_token`, `created_at`, `updated_at`) VALUES (1,'admin','$2y$12$uOz1yikrZUuKB8TlAQbLIOnM2UzQZbSm93BsI.2Lt.xFgioeLk//S','Administrator',NULL,NULL,'2026-07-15 22:24:51','2026-07-15 22:24:51');
INSERT INTO `admin_users` (`id`, `username`, `password`, `name`, `avatar`, `remember_token`, `created_at`, `updated_at`) VALUES (2,'test1','$2y$12$1qW3Kp1DbkWF0chlErrLx.eP9iQt7jhbxPpTKBcytljb0yq5V1cPG','测试1',NULL,NULL,'2026-08-11 23:34:03','2026-08-11 23:34:03');
INSERT INTO `migrations` (`migration`, `batch`) VALUES ('2026_11_27_000000_schema_baseline', 1);
