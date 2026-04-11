-- Grant all privileges to user 'sun'
GRANT ALL PRIVILEGES ON *.* TO 'sun'@'%' WITH GRANT OPTION;
FLUSH PRIVILEGES;

-- Ensure intranet database exists
CREATE DATABASE IF NOT EXISTS intranet;
GRANT ALL PRIVILEGES ON intranet.* TO 'sun'@'%';
FLUSH PRIVILEGES;
