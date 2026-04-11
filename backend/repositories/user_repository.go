package repositories

import (
	"database/sql"
	"errors"
	"sunshine/database"
	"sunshine/entities"

	"golang.org/x/crypto/bcrypt"
)

// UserRepository handles database operations for users
type UserRepository struct{}

// NewUserRepository creates a new user repository
func NewUserRepository() *UserRepository {
	return &UserRepository{}
}

// HashPassword hashes a plain text password
func (r *UserRepository) HashPassword(password string) (string, error) {
	bytes, err := bcrypt.GenerateFromPassword([]byte(password), 14)
	return string(bytes), err
}

// CheckPassword compares a plain text password with a hashed password
func (r *UserRepository) CheckPassword(password, hash string) bool {
	err := bcrypt.CompareHashAndPassword([]byte(hash), []byte(password))
	return err == nil
}

// Create creates a new user in the database
func (r *UserRepository) Create(email, password string) (*entities.User, error) {
	hash, err := r.HashPassword(password)
	if err != nil {
		return nil, err
	}

	var user entities.User
	query := `INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING id, email, created_at`
	err = database.DB.QueryRow(query, email, hash).Scan(&user.ID, &user.Email, &user.CreatedAt)
	if err != nil {
		return nil, err
	}

	user.PasswordHash = hash
	return &user, nil
}

// FindByEmail retrieves a user by email
func (r *UserRepository) FindByEmail(email string) (*entities.User, error) {
	var user entities.User
	query := `SELECT id, email, password_hash, created_at FROM users WHERE email = $1`
	err := database.DB.QueryRow(query, email).Scan(&user.ID, &user.Email, &user.PasswordHash, &user.CreatedAt)
	if err == sql.ErrNoRows {
		return nil, errors.New("user not found")
	}
	if err != nil {
		return nil, err
	}

	return &user, nil
}

// FindByID retrieves a user by ID
func (r *UserRepository) FindByID(id int) (*entities.User, error) {
	var user entities.User
	query := `SELECT id, email, password_hash, created_at FROM users WHERE id = $1`
	err := database.DB.QueryRow(query, id).Scan(&user.ID, &user.Email, &user.PasswordHash, &user.CreatedAt)
	if err == sql.ErrNoRows {
		return nil, errors.New("user not found")
	}
	if err != nil {
		return nil, err
	}

	return &user, nil
}
