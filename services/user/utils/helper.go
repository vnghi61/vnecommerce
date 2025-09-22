package utils

import (
	"strings"
	"fmt"
	"math/rand"
	"time"
)

// ConvertImagesToString nhận vào []interface{} (JSON array)
// và trả về string "a1.jpg,a2.jpg,..."
func ConvertImagesToString(images []interface{}) string {
	var imgList []string
	for _, img := range images {
		if str, ok := img.(string); ok {
			imgList = append(imgList, str)
		}
	}
	return strings.Join(imgList, ",")
}

// Hàm sinh invoice number từ order ID
func GetInvoiceNumber(orderID uint) string {
	// Seed random theo thời gian hiện tại
	rand.Seed(time.Now().UnixNano())

	// Tạo chuỗi random 4 số
	randomNumber := rand.Intn(9000) + 1000

	return fmt.Sprintf("INV-%d-%d", orderID, randomNumber)
}
