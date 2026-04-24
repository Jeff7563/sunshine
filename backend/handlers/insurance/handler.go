package insurance

import (
	"errors"
	"strconv"
	insuranceentities "sunshine/entities/insurance"
	insurancerepo "sunshine/repositories/insurance"
	"sunshine/shared"

	"github.com/gin-gonic/gin"
)

type Handler struct {
	repo *insurancerepo.InsuranceRepository
}

func NewHandler() *Handler {
	return &Handler{repo: insurancerepo.NewInsuranceRepository()}
}

func (h *Handler) GetAllInsurances(c *gin.Context) {
	items, err := h.repo.GetAllInsurances()
	if err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondOK(c, items)
}

func (h *Handler) GetInsuranceByID(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		shared.RespondBadRequest(c, errors.New("invalid id format"))
		return
	}
	item, err := h.repo.GetInsuranceByID(id)
	if err != nil {
		shared.RespondNotFound(c, "Insurance not found")
		return
	}
	shared.RespondOK(c, item)
}

func (h *Handler) CreateInsurance(c *gin.Context) {
	var item insuranceentities.Insurances
	if err := c.ShouldBindJSON(&item); err != nil {
		shared.RespondBadRequest(c, err)
		return
	}
	if err := h.repo.CreateInsurance(&item); err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondCreated(c, item)
}

func (h *Handler) UpdateInsurance(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		shared.RespondBadRequest(c, errors.New("invalid id format"))
		return
	}
	var item insuranceentities.Insurances
	if err := c.ShouldBindJSON(&item); err != nil {
		shared.RespondBadRequest(c, err)
		return
	}
	item.InsuranceID = id
	if err := h.repo.UpdateInsurance(&item); err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondOK(c, item)
}

func (h *Handler) DeleteInsurance(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		shared.RespondBadRequest(c, errors.New("invalid id format"))
		return
	}
	if err := h.repo.DeleteInsurance(id); err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondSuccess(c, "Insurance deleted successfully")
}

func (h *Handler) GetAllCompanies(c *gin.Context) {
	items, err := h.repo.GetAllCompanies()
	if err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondOK(c, items)
}

func (h *Handler) GetCompanyByID(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		shared.RespondBadRequest(c, errors.New("invalid id format"))
		return
	}
	item, err := h.repo.GetCompanyByID(id)
	if err != nil {
		shared.RespondNotFound(c, "Insurance company not found")
		return
	}
	shared.RespondOK(c, item)
}

func (h *Handler) CreateCompany(c *gin.Context) {
	var item insuranceentities.InsuranceCompanys
	if err := c.ShouldBindJSON(&item); err != nil {
		shared.RespondBadRequest(c, err)
		return
	}
	if err := h.repo.CreateCompany(&item); err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondCreated(c, item)
}

func (h *Handler) UpdateCompany(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		shared.RespondBadRequest(c, errors.New("invalid id format"))
		return
	}
	var item insuranceentities.InsuranceCompanys
	if err := c.ShouldBindJSON(&item); err != nil {
		shared.RespondBadRequest(c, err)
		return
	}
	item.CompanyID = id
	if err := h.repo.UpdateCompany(&item); err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondOK(c, item)
}

func (h *Handler) DeleteCompany(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		shared.RespondBadRequest(c, errors.New("invalid id format"))
		return
	}
	if err := h.repo.DeleteCompany(id); err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondSuccess(c, "Insurance company deleted successfully")
}

func (h *Handler) GetAllTypes(c *gin.Context) {
	items, err := h.repo.GetAllTypes()
	if err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondOK(c, items)
}

func (h *Handler) GetTypeByID(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		shared.RespondBadRequest(c, errors.New("invalid id format"))
		return
	}
	item, err := h.repo.GetTypeByID(id)
	if err != nil {
		shared.RespondNotFound(c, "Insurance type not found")
		return
	}
	shared.RespondOK(c, item)
}

func (h *Handler) CreateType(c *gin.Context) {
	var item insuranceentities.InsuranceTypes
	if err := c.ShouldBindJSON(&item); err != nil {
		shared.RespondBadRequest(c, err)
		return
	}
	if err := h.repo.CreateType(&item); err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondCreated(c, item)
}

func (h *Handler) UpdateType(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		shared.RespondBadRequest(c, errors.New("invalid id format"))
		return
	}
	var item insuranceentities.InsuranceTypes
	if err := c.ShouldBindJSON(&item); err != nil {
		shared.RespondBadRequest(c, err)
		return
	}
	item.TypeID = id
	if err := h.repo.UpdateType(&item); err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondOK(c, item)
}

func (h *Handler) DeleteType(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		shared.RespondBadRequest(c, errors.New("invalid id format"))
		return
	}
	if err := h.repo.DeleteType(id); err != nil {
		shared.RespondInternalError(c, err)
		return
	}
	shared.RespondSuccess(c, "Insurance type deleted successfully")
}
