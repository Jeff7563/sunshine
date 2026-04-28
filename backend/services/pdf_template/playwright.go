package pdftem

import (
	"bytes"
	"fmt"
	"html/template"
	"path/filepath"

	"github.com/playwright-community/playwright-go"
)

// GeneratePDF สร้าง PDF จาก HTML template ผ่าน Playwright (รองรับหลาย template)
func GeneratePDF(templatePath string, data interface{}, outputPath string) error {
	// สร้าง template พร้อม custom functions
	tmpl, err := template.New("").Funcs(template.FuncMap{
		"add": func(a, b int) int {
			return a + b
		},
	}).ParseFiles(templatePath)

	if err != nil {
		return fmt.Errorf("error parsing template: %w", err)
	}

	// สร้าง HTML จากข้อมูล
	var htmlBuffer bytes.Buffer
	err = tmpl.ExecuteTemplate(&htmlBuffer, filepath.Base(templatePath), data)
	if err != nil {
		return fmt.Errorf("error executing template: %w", err)
	}

	return generatePDFFromHTML(htmlBuffer.String(), outputPath)
}

// generatePDFFromHTML ฟังก์ชันภายในสำหรับสร้าง PDF จาก HTML string
func generatePDFFromHTML(htmlContent string, outputPath string) error {
	// เริ่ม Playwright
	pw, err := playwright.Run()
	if err != nil {
		return fmt.Errorf("could not start playwright: %w\n\nหมายเหตุ: กรุณารันคำสั่งนี้ก่อนครั้งแรก:\ngo run github.com/playwright-community/playwright-go/cmd/playwright@latest install --with-deps chromium", err)
	}
	defer pw.Stop()

	// เปิด browser
	browser, err := pw.Chromium.Launch(playwright.BrowserTypeLaunchOptions{
		Headless: playwright.Bool(true),
	})
	if err != nil {
		return fmt.Errorf("could not launch browser: %w", err)
	}
	defer browser.Close()

	// สร้างหน้าเว็บใหม่
	page, err := browser.NewPage()
	if err != nil {
		return fmt.Errorf("could not create page: %w", err)
	}

	// โหลด HTML content
	err = page.SetContent(htmlContent, playwright.PageSetContentOptions{
		WaitUntil: playwright.WaitUntilStateNetworkidle,
	})
	if err != nil {
		return fmt.Errorf("could not set HTML content: %w", err)
	}

	// รอให้ fonts โหลดเสร็จ
	page.WaitForTimeout(2000)

	// สร้าง PDF
	_, err = page.PDF(playwright.PagePdfOptions{
		Path:            playwright.String(outputPath),
		Format:          playwright.String("A4"),
		Landscape:       playwright.Bool(true),
		PrintBackground: playwright.Bool(true),
		Margin: &playwright.Margin{
			Top:    playwright.String("0"),
			Right:  playwright.String("0"),
			Bottom: playwright.String("0"),
			Left:   playwright.String("0"),
		},
	})
	if err != nil {
		return fmt.Errorf("could not create PDF: %w", err)
	}

	return nil
}
