package genericcrud

import (
	"errors"
	"fmt"
	"reflect"
	"strconv"

	"sunshine/middleware"
	"sunshine/shared"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
)

type Config struct {
	ResourceName       string
	Model              interface{}
	DB                 func() *gorm.DB
	PrimaryField       string
	PrimaryColumn      string
	OrderBy            string
	Preloads           []string
	DeleteSuccessLabel string
}

type Handler struct {
	config    Config
	modelType reflect.Type
	pkField   reflect.StructField
}

func NewHandler(config Config) *Handler {
	modelType := reflect.TypeOf(config.Model)
	if modelType == nil || modelType.Kind() != reflect.Ptr || modelType.Elem().Kind() != reflect.Struct {
		panic("genericcrud: Model must be a pointer to struct")
	}

	pkField, ok := modelType.Elem().FieldByName(config.PrimaryField)
	if !ok {
		panic("genericcrud: primary field not found on model")
	}

	if config.OrderBy == "" {
		config.OrderBy = config.PrimaryColumn + " ASC"
	}
	if config.DeleteSuccessLabel == "" {
		config.DeleteSuccessLabel = config.ResourceName + " deleted successfully"
	}

	return &Handler{config: config, modelType: modelType, pkField: pkField}
}

func RegisterRoutes(group *gin.RouterGroup, basePath, menuCode string, handler *Handler) {
	group.GET(basePath, middleware.RequirePermission(menuCode, "view"), handler.GetAll)
	group.GET(basePath+"/:id", middleware.RequirePermission(menuCode, "view"), handler.GetByID)
	group.POST(basePath, middleware.RequirePermission(menuCode, "create"), handler.Create)
	group.PUT(basePath+"/:id", middleware.RequirePermission(menuCode, "update"), handler.Update)
	group.DELETE(basePath+"/:id", middleware.RequirePermission(menuCode, "delete"), handler.Delete)
}

func (h *Handler) GetAll(c *gin.Context) {
	db, err := h.db()
	if err != nil {
		shared.RespondInternalError(c, err)
		return
	}

	items := h.newSlicePtr()
	query := h.withPreloads(db)
	if err := query.Order(h.config.OrderBy).Find(items.Interface()).Error; err != nil {
		shared.RespondInternalError(c, err)
		return
	}

	shared.RespondOK(c, items.Elem().Interface())
}

func (h *Handler) GetByID(c *gin.Context) {
	id, err := h.parseID(c.Param("id"))
	if err != nil {
		shared.RespondBadRequest(c, err)
		return
	}

	db, err := h.db()
	if err != nil {
		shared.RespondInternalError(c, err)
		return
	}

	item := h.newItem()
	query := h.withPreloads(db)
	if err := query.Where(h.config.PrimaryColumn+" = ?", id).First(item.Interface()).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			shared.RespondNotFound(c, h.config.ResourceName+" not found")
			return
		}
		shared.RespondInternalError(c, err)
		return
	}

	shared.RespondOK(c, item.Interface())
}

func (h *Handler) Create(c *gin.Context) {
	db, err := h.db()
	if err != nil {
		shared.RespondInternalError(c, err)
		return
	}

	item := h.newItem()
	if err := c.ShouldBindJSON(item.Interface()); err != nil {
		shared.RespondBadRequest(c, err)
		return
	}

	if err := db.Create(item.Interface()).Error; err != nil {
		shared.RespondInternalError(c, err)
		return
	}

	shared.RespondCreated(c, item.Interface())
}

func (h *Handler) Update(c *gin.Context) {
	id, err := h.parseID(c.Param("id"))
	if err != nil {
		shared.RespondBadRequest(c, err)
		return
	}

	db, err := h.db()
	if err != nil {
		shared.RespondInternalError(c, err)
		return
	}

	item := h.newItem()
	if err := c.ShouldBindJSON(item.Interface()); err != nil {
		shared.RespondBadRequest(c, err)
		return
	}

	if err := h.setPrimaryField(item, id); err != nil {
		shared.RespondBadRequest(c, err)
		return
	}

	if err := db.Save(item.Interface()).Error; err != nil {
		shared.RespondInternalError(c, err)
		return
	}

	shared.RespondOK(c, item.Interface())
}

func (h *Handler) Delete(c *gin.Context) {
	id, err := h.parseID(c.Param("id"))
	if err != nil {
		shared.RespondBadRequest(c, err)
		return
	}

	db, err := h.db()
	if err != nil {
		shared.RespondInternalError(c, err)
		return
	}

	item := reflect.New(h.modelType.Elem()).Interface()
	result := db.Where(h.config.PrimaryColumn+" = ?", id).Delete(item)
	if result.Error != nil {
		shared.RespondInternalError(c, result.Error)
		return
	}
	if result.RowsAffected == 0 {
		shared.RespondNotFound(c, h.config.ResourceName+" not found")
		return
	}

	shared.RespondSuccess(c, h.config.DeleteSuccessLabel)
}

func (h *Handler) db() (*gorm.DB, error) {
	if h.config.DB == nil {
		return nil, errors.New("database provider is not configured")
	}

	db := h.config.DB()
	if db == nil {
		return nil, errors.New("database connection is not available")
	}

	return db, nil
}

func (h *Handler) withPreloads(db *gorm.DB) *gorm.DB {
	query := db
	for _, preload := range h.config.Preloads {
		query = query.Preload(preload)
	}
	return query
}

func (h *Handler) newItem() reflect.Value {
	return reflect.New(h.modelType.Elem())
}

func (h *Handler) newSlicePtr() reflect.Value {
	sliceType := reflect.SliceOf(h.modelType.Elem())
	return reflect.New(sliceType)
}

func (h *Handler) parseID(raw string) (interface{}, error) {
	if raw == "" {
		return nil, errors.New("invalid id format")
	}

	switch h.pkField.Type.Kind() {
	case reflect.String:
		return raw, nil
	case reflect.Int, reflect.Int8, reflect.Int16, reflect.Int32, reflect.Int64:
		value, err := strconv.ParseInt(raw, 10, 64)
		if err != nil {
			return nil, errors.New("invalid id format")
		}
		return value, nil
	case reflect.Uint, reflect.Uint8, reflect.Uint16, reflect.Uint32, reflect.Uint64:
		value, err := strconv.ParseUint(raw, 10, 64)
		if err != nil {
			return nil, errors.New("invalid id format")
		}
		return value, nil
	default:
		return nil, fmt.Errorf("unsupported primary key type: %s", h.pkField.Type.Kind())
	}
}

func (h *Handler) setPrimaryField(item reflect.Value, id interface{}) error {
	field := item.Elem().FieldByName(h.config.PrimaryField)
	if !field.IsValid() || !field.CanSet() {
		return errors.New("unable to assign primary key")
	}

	switch field.Kind() {
	case reflect.String:
		value, ok := id.(string)
		if !ok {
			return errors.New("invalid id format")
		}
		field.SetString(value)
	case reflect.Int, reflect.Int8, reflect.Int16, reflect.Int32, reflect.Int64:
		value, ok := id.(int64)
		if !ok {
			return errors.New("invalid id format")
		}
		field.SetInt(value)
	case reflect.Uint, reflect.Uint8, reflect.Uint16, reflect.Uint32, reflect.Uint64:
		value, ok := id.(uint64)
		if !ok {
			return errors.New("invalid id format")
		}
		field.SetUint(value)
	default:
		return fmt.Errorf("unsupported primary key type: %s", field.Kind())
	}

	return nil
}
