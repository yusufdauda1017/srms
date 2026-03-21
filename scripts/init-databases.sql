-- Initialize test tenant databases
-- This script is run by PostgreSQL on first startup

-- Create tenant database for GSU
CREATE DATABASE gsu_db
  ENCODING 'UTF8'
  LOCALE 'en_US.UTF-8';

-- Create tenant database for FUK
CREATE DATABASE fuk_db
  ENCODING 'UTF8'
  LOCALE 'en_US.UTF-8';

-- Create tenant database for ATBU
CREATE DATABASE atbu_db
  ENCODING 'UTF8'
  LOCALE 'en_US.UTF-8';
