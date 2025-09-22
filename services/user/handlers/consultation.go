package handlers

import (
	"github.com/gin-gonic/gin"
	"github.com/vnghi61/ecommerce/config"
	"github.com/vnghi61/ecommerce/models"
	"github.com/vnghi61/ecommerce/services"
)

func GetConsultation(c *gin.Context) {
	var consultation []models.Consultation
	var total int64

	params := services.GetPaginationParams(c)

	// Query cho count
	countQuery := config.DB.Model(&models.Consultation{})
	countQuery = services.PaginateQuery(countQuery, params, []string{"name", "email", "phone"})
	if err := countQuery.Count(&total).Error; err != nil {
		c.JSON(500, gin.H{"error": err.Error()})
		return
	}

	// Query cho data
	dataQuery := config.DB.Model(&models.Consultation{})
	dataQuery = services.PaginateQuery(dataQuery, params, []string{"name", "email", "phone"})
	if err := dataQuery.
		Limit(params.Limit).
		Offset(params.Offset).
		Find(&consultation).Error; err != nil {
		c.JSON(500, gin.H{"error": err.Error()})
		return
	}

	response := services.CreatePaginationResponse(consultation, params, total)
	c.JSON(200, response)
}

func CreateConsultation(c *gin.Context) {
	var req models.Consultation

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(400, gin.H{"error": err.Error()})
		return
	}

	if err := config.DB.Create(&req).Error; err != nil {
		c.JSON(500, gin.H{"error": err.Error()})
		return
	}

	c.JSON(200, req)
}

func UpdateConsultation(c *gin.Context) {
	var news models.News
	id := c.Param("id")

	if err := config.DB.First(&news, id).Error; err != nil {
		c.JSON(404, gin.H{"error": "News not found"})
		return
	}

	var input map[string]interface{}
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(400, gin.H{"error": err.Error()})
		return
	}

	// Cập nhật các field khác
	if err := config.DB.Model(&news).Updates(input).Error; err != nil {
		c.JSON(500, gin.H{"error": err.Error()})
		return
	}

	c.JSON(200, news)
}
