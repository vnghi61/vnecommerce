package handlers

import (
	"fmt"

	"github.com/gin-gonic/gin"
	"github.com/vnghi61/ecommerce/config"
	"github.com/vnghi61/ecommerce/models"
	"github.com/vnghi61/ecommerce/services"
	"github.com/vnghi61/ecommerce/utils"
)

func GetNews(c *gin.Context) {
	var news []models.News
	var total int64

	params := services.GetPaginationParams(c)
	
	// Query cho count
	countQuery := config.DB.Model(&models.News{})
	countQuery = services.PaginateQuery(countQuery, params, []string{"name", "content"})
	if err := countQuery.Count(&total).Error; err != nil {
		c.JSON(500, gin.H{"error": err.Error()})
		return
	}

	// Query cho data
	dataQuery := config.DB.Model(&models.News{})
	dataQuery = services.PaginateQuery(dataQuery, params, []string{"name", "content"})
	if err := dataQuery.
		Preload("Category").
		Preload("User").
		Limit(params.Limit).
		Offset(params.Offset).
		Find(&news).Error; err != nil {
		c.JSON(500, gin.H{"error": err.Error()})
		return
	}

	response := services.CreatePaginationResponse(news, params, total)
	c.JSON(200, response)
}

func GetNewsById(c *gin.Context){
	var news models.News

	// Lấy id từ URL
	id := c.Param("id")

	if err := config.DB.
		Preload("Category").
		Preload("User").
		First(&news, id).Error; err != nil{
		c.JSON(404, gin.H{"error": "News not found"})
		return
	}

	c.JSON(200, gin.H{
		"data": news,
	})
}

func CreateNews(c *gin.Context) {
	var input map[string]interface{}
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(400, gin.H{"error": err.Error()})
		return
	}

	var req models.News
	
	// Nếu có image trong input (mảng), convert thành string
	if images, ok := input["image"].([]interface{}); ok {
		req.Image = utils.ConvertImagesToString(images)
		delete(input, "image")
	}

	// Bind các field khác từ input
	if name, ok := input["name"].(string); ok {
		req.Name = name
	}
	if content, ok := input["content"].(string); ok {
		req.Content = content
	}
	if categoryID, ok := input["category_id"].(float64); ok {
		id := uint(categoryID)
		req.CategoryId = &id
	}

	// Lấy user_id từ context
	if userID, exists := c.Get("user_id"); exists {
		if uid, ok := userID.(uint); ok {
			req.UserId = &uid
		}
	}

	if err := config.DB.Create(&req).Error; err != nil {
		c.JSON(500, gin.H{"error": err.Error()})
		return
	}

	c.JSON(200, req)
}

func UpdateNews(c *gin.Context) {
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

	// Nếu có image trong input (mảng) → convert sang chuỗi
	if images, ok := input["image"].([]interface{}); ok {
		news.Image = utils.ConvertImagesToString(images)
		delete(input, "image")
	}

	// Cập nhật image trước
	if err := config.DB.Model(&news).Update("image", news.Image).Error; err != nil {
		c.JSON(500, gin.H{"error": err.Error()})
		return
	}

	fmt.Printf("Input data: %+v\n", news)

	// Cập nhật các field khác
	if err := config.DB.Model(&news).Updates(input).Error; err != nil {
		c.JSON(500, gin.H{"error": err.Error()})
		return
	}

	c.JSON(200, news)
}

func DeleteNews(c *gin.Context) {
	if err := config.DB.Delete(&models.News{}, c.Param("id")).Error; err != nil {
		c.JSON(500, gin.H{"error": err.Error()})
		return
	}
	c.JSON(200, gin.H{"message": "News deleted"})
}
