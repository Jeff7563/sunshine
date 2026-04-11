package handlers

import (
	"net/http"
	"sunshine/repositories"
	"sunshine/services"
	"sunshine/types"

	"github.com/gin-gonic/gin"
)

type AuthHandler struct {
	userRepo   *repositories.UserRepository
	jwtService *services.JWTService
}

func NewAuthHandler(jwtService *services.JWTService) *AuthHandler {
	return &AuthHandler{
		userRepo:   repositories.NewUserRepository(),
		jwtService: jwtService,
	}
}

func (h *AuthHandler) Register(c *gin.Context) {
	var req types.RegisterRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, types.ErrorResponse{Error: err.Error()})
		return
	}

	user, err := h.userRepo.Create(req.Email, req.Password)
	if err != nil {
		c.JSON(http.StatusBadRequest, types.ErrorResponse{Error: "email already exists or database error"})
		return
	}

	token, err := h.jwtService.GenerateToken(user.ID, user.Email)
	if err != nil {
		c.JSON(http.StatusInternalServerError, types.ErrorResponse{Error: "failed to generate token"})
		return
	}

	c.JSON(http.StatusCreated, types.AuthResponse{
		Token: token,
		User: types.UserResponse{
			ID:    user.ID,
			Email: user.Email,
		},
	})
}

func (h *AuthHandler) Login(c *gin.Context) {
	var req types.LoginRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, types.ErrorResponse{Error: err.Error()})
		return
	}

	user, err := h.userRepo.FindByEmail(req.Email)
	if err != nil || !h.userRepo.CheckPassword(req.Password, user.PasswordHash) {
		c.JSON(http.StatusUnauthorized, types.ErrorResponse{Error: "invalid email or password"})
		return
	}

	token, err := h.jwtService.GenerateToken(user.ID, user.Email)
	if err != nil {
		c.JSON(http.StatusInternalServerError, types.ErrorResponse{Error: "failed to generate token"})
		return
	}

	c.JSON(http.StatusOK, types.AuthResponse{
		Token: token,
		User: types.UserResponse{
			ID:    user.ID,
			Email: user.Email,
		},
	})
}

func (h *AuthHandler) Me(c *gin.Context) {
	userID, exists := c.Get("user_id")
	if !exists {
		c.JSON(http.StatusUnauthorized, types.ErrorResponse{Error: "unauthorized"})
		return
	}

	user, err := h.userRepo.FindByID(userID.(int))
	if err != nil {
		c.JSON(http.StatusNotFound, types.ErrorResponse{Error: "user not found"})
		return
	}

	c.JSON(http.StatusOK, types.UserResponse{
		ID:    user.ID,
		Email: user.Email,
	})
}
