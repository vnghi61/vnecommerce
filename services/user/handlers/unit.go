package handlers

import (
	"github.com/gin-gonic/gin"
	"github.com/vnghi61/ecommerce/config"
	"github.com/vnghi61/ecommerce/models"
	"github.com/vnghi61/ecommerce/services"
)

func GetUnits(c *gin.Context) {
    var units []models.Unit
    var total int64

    params := services.GetPaginationParams(c)
    query := config.DB.Model(&models.Unit{})
    query = services.PaginateQuery(query, params, []string{"name", "slug"})

    if err := query.Count(&total).Error; err != nil {
        c.JSON(500, gin.H{"error": err.Error()})
        return
    }

    if err := query.Limit(params.Limit).Offset(params.Offset).Find(&units).Error; err != nil {
        c.JSON(500, gin.H{"error": err.Error()})
        return
    }

    response := services.CreatePaginationResponse(units, params, total)
    c.JSON(200, response)
}

func CreateUnits(c *gin.Context) {
	var req models.Unit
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

func UpdateUnits(c *gin.Context) {
    var Unit models.Unit
    id := c.Param("id")

    if err := config.DB.First(&Unit, id).Error; err != nil {
        c.JSON(404, gin.H{"error": "Unit not found"})
        return
    }

    var input map[string]interface{}
    if err := c.ShouldBindJSON(&input); err != nil {
        c.JSON(400, gin.H{"error": err.Error()})
        return
    }

    if err := config.DB.Model(&Unit).Updates(input).Error; err != nil {
        c.JSON(500, gin.H{"error": err.Error()})
        return
    }

    c.JSON(200, Unit)
}

func DeleteUnits(c *gin.Context) {
	if err := config.DB.Delete(&models.Unit{}, c.Param("id")).Error; err != nil {
		c.JSON(500, gin.H{"error": err.Error()})
		return
	}
	c.JSON(200, gin.H{"message": "Unit deleted"})
}