package config

import (
	"fmt"
	"log"
	"os"

	"gorm.io/driver/mysql"
	"gorm.io/gorm"
)

var DB *gorm.DB

func ConnectDatabase() {
	dbHost := "127.0.0.1"
	dbPort := "3306"
	dbUser := "golang"
	dbPass := "123123"
	dbName := "vnecommerce"
	
	if h := os.Getenv("DB_HOST"); h != "" {
		dbHost = h
	}
	if p := os.Getenv("DB_PORT"); p != "" {
		dbPort = p
	}
	if u := os.Getenv("DB_USER"); u != "" {
		dbUser = u
	}
	if pass := os.Getenv("DB_PASS"); pass != "" {
		dbPass = pass
	}
	if n := os.Getenv("DB_NAME"); n != "" {
		dbName = n
	}
	
	dsn := fmt.Sprintf("%s:%s@tcp(%s:%s)/%s?charset=utf8mb4&parseTime=True&loc=Local",
		dbUser, dbPass, dbHost, dbPort, dbName)
		
	var err error
	DB, err = gorm.Open(mysql.Open(dsn), &gorm.Config{})
	if err != nil {
		log.Fatalf("Could not connect to MySQL: %v", err)
	}
}