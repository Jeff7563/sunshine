package authservice

import (
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"os"
	"time"
)

// IntranetService จัดการการเรียก Intranet API
type IntranetService struct {
	IntranetURL string
	Token       string
	HTTPClient  *http.Client
}

// NewIntranetService สร้าง IntranetService ใหม่
func NewIntranetService() *IntranetService {
	token := os.Getenv("INTRANET_ACC_TOKEN")
	if token == "" {
		token = os.Getenv("INTRANET_TOKEN")
	}
	if token == "" {
		token = os.Getenv("intranet_token")
	}

	return &IntranetService{
		IntranetURL: "https://intra.ungkuiheng.com/intranet/api_intranet/api_acc.php",
		Token:       token,
		HTTPClient:  &http.Client{Timeout: 6 * time.Second},
	}
}

// IntranetAccountResponse แทนข้อมูล account จาก Intranet
type IntranetAccountResponse struct {
	Success bool   `json:"success"`
	Message string `json:"message"`
	Data    struct {
		AccID          int    `json:"acc_id"`
		AccUser        string `json:"acc_user"`
		AccFname       string `json:"acc_fname"`
		AccLname       string `json:"acc_lname"`
		AccStatus      string `json:"acc_status"`
		AccDuty        string `json:"acc_duty"`
		AccTel         string `json:"acc_tel"`
		Email          string `json:"email"`
		GroupComID_acc int    `json:"group_com_id_acc"`
		BranchID       int    `json:"branch_id"`
		PositionID     int    `json:"position_id"`
		DepID          int    `json:"dep_id"`
		UkhID          int    `json:"ukh_id"`
		IDCard         string `json:"id_card"`
		AccSex         string `json:"acc_sex"`
		PreName_acc    int    `json:"pre_name_acc"`
		NickName_acc   string `json:"nick_name_acc"`
		AccLine        string `json:"acc_line"`
		AccFacebook    string `json:"acc_facebook"`
		AccPicShowName string `json:"acc_pic_show_name"`
		AccPicPath     string `json:"acc_pic_path"`
		AccAddress     string `json:"acc_address"`
		AccAddressNow  string `json:"acc_address_now"`
		OnOff          string `json:"on_off"`
		OffStatus      string `json:"off_status"`
		Pdpa_acc       int    `json:"pdpa_acc"`
		Signature_acc  string `json:"signature_acc"`
		BankID         string `json:"bank_id"`
		BankName       string `json:"bank_name"`
		Role           string `json:"role"`
	} `json:"data"`
}

// VerifyToken ตรวจสอบ token กับ Intranet API
func (s *IntranetService) VerifyToken() (*IntranetAccountResponse, error) {
	if s.Token == "" {
		return nil, fmt.Errorf("intranet token not configured")
	}

	// สร้าง request ไปยัง Intranet API
	url := fmt.Sprintf("%s?token=%s", s.IntranetURL, s.Token)
	resp, err := s.HTTPClient.Get(url)
	if err != nil {
		return nil, fmt.Errorf("failed to call intranet API: %s", sanitizedHTTPError(err))
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		body, _ := io.ReadAll(resp.Body)
		return nil, fmt.Errorf("intranet API returned status %d: %s", resp.StatusCode, string(body))
	}

	var result IntranetAccountResponse
	if err := json.NewDecoder(resp.Body).Decode(&result); err != nil {
		return nil, fmt.Errorf("failed to decode intranet response: %v", err)
	}

	if !result.Success {
		return nil, fmt.Errorf("intranet verification failed: %s", result.Message)
	}

	return &result, nil
}

// VerifyTokenWithCustomToken ตรวจสอบ token ที่ส่งมา
func (s *IntranetService) VerifyTokenWithCustomToken(token string) (*IntranetAccountResponse, error) {
	if token == "" {
		return nil, fmt.Errorf("token is empty")
	}

	url := fmt.Sprintf("%s?token=%s", s.IntranetURL, token)
	resp, err := s.HTTPClient.Get(url)
	if err != nil {
		return nil, fmt.Errorf("failed to call intranet API: %s", sanitizedHTTPError(err))
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		body, _ := io.ReadAll(resp.Body)
		return nil, fmt.Errorf("intranet API returned status %d: %s", resp.StatusCode, string(body))
	}

	var result IntranetAccountResponse
	if err := json.NewDecoder(resp.Body).Decode(&result); err != nil {
		return nil, fmt.Errorf("failed to decode intranet response: %v", err)
	}

	if !result.Success {
		return nil, fmt.Errorf("intranet verification failed: %s", result.Message)
	}

	return &result, nil
}

// VerifyUserCredentials ตรวจสอบ username/password กับ Intranet API
func (s *IntranetService) VerifyUserCredentials(username, password string) (*IntranetAccountResponse, error) {
	if username == "" || password == "" {
		return nil, fmt.Errorf("username or password is empty")
	}

	// รองรับทั้ง key แบบเก่าและแบบใหม่ของ Intranet API
	paramSets := []struct {
		userKey string
		passKey string
	}{
		{userKey: "accuser", passKey: "accpass"},
		{userKey: "acc_user", passKey: "acc_pass"},
	}

	var lastErr error
	for _, p := range paramSets {
		result, err := s.verifyWithCredentialKeys(p.userKey, p.passKey, username, password)
		if err == nil {
			return result, nil
		}
		lastErr = fmt.Errorf("%s/%s: %w", p.userKey, p.passKey, err)
	}

	if lastErr != nil {
		return nil, lastErr
	}

	return nil, fmt.Errorf("intranet verification failed")
}

func (s *IntranetService) verifyWithCredentialKeys(userKey, passKey, username, password string) (*IntranetAccountResponse, error) {
	values := url.Values{}
	values.Set(userKey, username)
	values.Set(passKey, password)
	if s.Token != "" {
		values.Set("token", s.Token)
	}

	requestURL := fmt.Sprintf("%s?%s", s.IntranetURL, values.Encode())
	resp, err := s.HTTPClient.Get(requestURL)
	if err != nil {
		return nil, fmt.Errorf("failed to call intranet API: %s", sanitizedHTTPError(err))
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		body, _ := io.ReadAll(resp.Body)
		return nil, fmt.Errorf("intranet API returned status %d: %s", resp.StatusCode, string(body))
	}

	var result IntranetAccountResponse
	if err := json.NewDecoder(resp.Body).Decode(&result); err != nil {
		return nil, fmt.Errorf("failed to decode intranet response: %v", err)
	}

	if !result.Success {
		return nil, fmt.Errorf("intranet verification failed: %s", result.Message)
	}

	return &result, nil
}

func sanitizedHTTPError(err error) string {
	var urlErr *url.Error
	if errors.As(err, &urlErr) && urlErr != nil && urlErr.Err != nil {
		return urlErr.Err.Error()
	}
	return err.Error()
}
